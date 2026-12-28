-- =====================================================================
--  GAROTA RIO 2027 — ACESSO SEGURO AO PAINEL ADMINISTRATIVO
--  Rode este arquivo inteiro UMA vez no Supabase:
--    Painel do Supabase → SQL Editor → New query → cole tudo → Run
--
--  O que ele faz (sem apagar votos e sem mexer em registrar_voto_seguro):
--   1. Cria a lista de administradores (quem pode entrar no painel).
--   2. Cria a função eh_admin(): diz se quem está logado está na lista.
--   3. Cria painel_admin(): devolve o ranking SÓ para quem está na lista.
--   4. Tira o acesso direto à antiga obter_resultados_admin()
--      (antes, qualquer conta logada podia chamar).
--   5. Só administradores podem abrir/encerrar a votação e revelar o resultado.
--   6. No fim, mostra um diagnóstico. Mande um print dele para conferência.
--
--  Pode rodar de novo sem problema: ele não duplica nada.
-- =====================================================================

-- 1. Lista de administradores ------------------------------------------
create table if not exists public.administradores (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  email     text not null,
  nome      text,
  criado_em timestamptz not null default now()
);

-- Ninguém lê nem altera esta tabela pelo site. Só pelo painel do Supabase.
alter table public.administradores enable row level security;
revoke all on public.administradores from anon, authenticated;

-- 2. Quem está logado é administrador? ---------------------------------
create or replace function public.eh_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.administradores a where a.user_id = auth.uid());
$$;

revoke all on function public.eh_admin() from public, anon;
grant execute on function public.eh_admin() to authenticated;

-- 3. Painel: ranking + estado da votação, só para administradores -------
create or replace function public.painel_admin()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  resultado  jsonb;
  conf       jsonb;
  retorna_conjunto boolean;
begin
  if auth.uid() is null or not public.eh_admin() then
    raise exception 'Acesso negado: esta conta não é administradora do Garota Rio 2027.'
      using errcode = '42501';
  end if;

  -- Usa a função de resultados que já existe no projeto (seja qual for o formato dela)
  select p.proretset into retorna_conjunto
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'obter_resultados_admin' and p.pronargs = 0
   limit 1;

  if retorna_conjunto is null then
    raise exception 'A função obter_resultados_admin() não foi encontrada.';
  elsif retorna_conjunto then
    execute 'select coalesce(jsonb_agg(to_jsonb(t)), ''[]''::jsonb) from public.obter_resultados_admin() t'
      into resultado;
  else
    execute 'select to_jsonb(public.obter_resultados_admin())' into resultado;
  end if;

  -- Junta o estado da votação, se a função antiga devolver só a lista
  select to_jsonb(c) into conf from public.configuracao c order by 1 limit 1;
  if jsonb_typeof(resultado) = 'array' then
    resultado := jsonb_build_object('ranking', resultado);
  end if;
  if not (resultado ? 'votacao_aberta' or resultado ? 'votacaoAberta') then
    resultado := resultado || jsonb_build_object('votacao_aberta', conf -> 'votacao_aberta');
  end if;
  if not (resultado ? 'resultado_revelado' or resultado ? 'resultadoRevelado') then
    resultado := resultado || jsonb_build_object('resultado_revelado', conf -> 'resultado_revelado');
  end if;

  -- Quem está logado (aparece no topo do painel)
  return resultado || jsonb_build_object(
    'admin', (select jsonb_build_object('email', a.email, 'nome', a.nome)
                from public.administradores a where a.user_id = auth.uid())
  );
end;
$$;

revoke all on function public.painel_admin() from public, anon;
grant execute on function public.painel_admin() to authenticated;

-- 4. A função antiga não pode mais ser chamada direto pelo site ---------
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as assinatura
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = 'obter_resultados_admin'
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.assinatura);
  end loop;
end $$;

-- 5. Abrir/encerrar votação e revelar resultado: só administradores ------
alter table public.configuracao enable row level security;

-- Remove regras antigas de ALTERAR/INSERIR/APAGAR (as de leitura ficam)
do $$
declare pol record;
begin
  for pol in
    select policyname from pg_policies
     where schemaname = 'public' and tablename = 'configuracao'
       and cmd in ('UPDATE', 'INSERT', 'DELETE', 'ALL')
  loop
    execute format('drop policy %I on public.configuracao', pol.policyname);
  end loop;
end $$;

drop policy if exists "admin altera configuracao" on public.configuracao;
create policy "admin altera configuracao" on public.configuracao
  for update to authenticated
  using (public.eh_admin()) with check (public.eh_admin());

-- Ler a configuração continua liberado (só tem "aberta/revelada", nada secreto),
-- para não atrapalhar o registro de votos do site.
drop policy if exists "admin le configuracao" on public.configuracao;
drop policy if exists "todos leem configuracao" on public.configuracao;
create policy "todos leem configuracao" on public.configuracao
  for select to anon, authenticated
  using (true);

-- 6. DIAGNÓSTICO (só leitura) — mande um print desta tabela ----------------
select 'RLS ligado em ' || c.relname as item,
       case when c.relrowsecurity then 'sim' else 'NÃO' end as situacao
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public' and c.relname in ('votos', 'configuracao', 'administradores')
union all
select 'regra em ' || tablename || ': ' || policyname,
       cmd || ' para ' || array_to_string(roles, ',')
  from pg_policies
 where schemaname = 'public' and tablename in ('votos', 'configuracao')
union all
select 'função ' || p.proname,
       case when p.prosecdef then 'security definer' else 'security invoker' end
       || ' · anon pode chamar: ' || case when has_function_privilege('anon', p.oid, 'execute') then 'sim' else 'não' end
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public'
   and p.proname in ('registrar_voto_seguro', 'obter_resultados_admin', 'painel_admin', 'eh_admin')
union all
select 'administradores cadastrados', count(*)::text from public.administradores
order by 1;
