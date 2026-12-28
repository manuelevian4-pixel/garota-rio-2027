-- =====================================================================
--  ADICIONAR OU REMOVER UMA PESSOA DO PAINEL ADMINISTRATIVO
--
--  Antes: crie a conta da pessoa no Supabase
--    Authentication → Users → Add user → Create new user
--    (e-mail + senha, marque "Auto Confirm User")
--
--  Depois: troque o e-mail e o nome abaixo e rode no SQL Editor.
-- =====================================================================

-- ADICIONAR
insert into public.administradores (user_id, email, nome)
select u.id, u.email, 'NOME DA PESSOA'
  from auth.users u
 where lower(u.email) = lower('email-da-pessoa@exemplo.com')
on conflict (user_id) do update set nome = excluded.nome, email = excluded.email;

-- Conferir quem tem acesso
select nome, email, criado_em from public.administradores order by criado_em;

-- REMOVER (tire os dois traços do começo da linha para usar)
-- delete from public.administradores where lower(email) = lower('email-da-pessoa@exemplo.com');
