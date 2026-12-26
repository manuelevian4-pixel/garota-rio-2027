/* =====================================================================
   VALIDAÇÃO DO ENDEREÇO DO QR CODE
   Recebe o texto digitado/configurado e devolve:
     { ok: true,  url: "https://.../", avisos: [...] }   ou
     { ok: false, erro: "motivo em português" }
   O QR Code só é gerado quando ok === true.
   ===================================================================== */

const HOSTS_LOCAIS = ["localhost", "0.0.0.0", "127.0.0.1", "::1", "[::1]"];
const PAGINAS_ACEITAS = ["/", "/index.html"];

export function validarEndereco(texto) {
  let bruto = String(texto ?? "").trim();
  if (!bruto) return { ok: false, vazio: true, erro: "Nenhum endereço configurado ainda." };

  if (/\s/.test(bruto)) return { ok: false, erro: "O endereço não pode ter espaços." };

  // Sem protocolo? Exige https explícito para evitar engano.
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(bruto)) {
    return { ok: false, erro: "Comece o endereço com https:// (ex.: https://nome-do-projeto.vercel.app)." };
  }

  let u;
  try { u = new URL(bruto); } catch { return { ok: false, erro: "Isso não parece um endereço de site válido." }; }

  if (u.username || u.password) return { ok: false, erro: "O endereço não pode conter usuário ou senha." };

  const host = u.hostname.toLowerCase();
  if (HOSTS_LOCAIS.includes(host) || host.endsWith(".localhost") || host.endsWith(".local")) {
    return { ok: false, erro: "Esse é um endereço local (só funciona no seu computador). Use o endereço publicado na Vercel." };
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(":") || host.startsWith("[")) {
    return { ok: false, erro: "Endereços por número de IP não funcionam fora da sua rede. Use o endereço publicado na Vercel." };
  }
  if (!host.includes(".")) return { ok: false, erro: "Endereço incompleto: falta o domínio (ex.: .vercel.app ou .com.br)." };
  if (u.port) return { ok: false, erro: `O endereço tem uma porta (:${u.port}), típica do Live Server. Use o endereço publicado na Vercel.` };
  if (u.protocol !== "https:") return { ok: false, erro: "Use https://. Endereços http:// são bloqueados por muitos celulares." };

  if (host.endsWith(".vercel.app") && host.includes("-git-")) {
    return { ok: false, erro: "Esse é um endereço de pré-visualização da Vercel (temporário). Use o domínio de produção do projeto." };
  }

  const caminho = u.pathname.replace(/\/{2,}/g, "/");
  if (/admin|qrcode/i.test(caminho)) {
    return { ok: false, erro: "O QR Code deve abrir a página pública de votação, nunca o painel administrativo ou esta página." };
  }
  if (!PAGINAS_ACEITAS.includes(caminho)) {
    return { ok: false, erro: "Use o endereço da página principal (terminando no domínio ou em /), sem outras páginas." };
  }
  if (u.search) {
    return { ok: false, erro: "Retire a parte depois do “?”. O QR Code leva só o endereço do site, sem dados extras." };
  }

  const avisos = [];
  if (u.hash) avisos.push("A parte depois do “#” foi retirada: o código leva para o início da página de votação.");
  // Pré-visualização da Vercel com código aleatório: ex. projeto-a1b2c3d4e-conta.vercel.app
  if (host.endsWith(".vercel.app") && host.split(".")[0].split("-").some((p) => p.length === 9 && /\d/.test(p) && /[a-z]/.test(p))) {
    avisos.push("Esse endereço parece de uma implantação específica da Vercel. Confira se é o domínio de produção (o que aparece em Domains no painel da Vercel).");
  }

  return { ok: true, url: `https://${host}/`, host, avisos };
}
