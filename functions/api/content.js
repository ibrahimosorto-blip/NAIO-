const API_ROOT = "https://api.github.com";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

function githubHeaders(token) {
  return {
    "Authorization": `Bearer ${token}`,
    "Accept": "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "NAIO-Photography-Admin"
  };
}

export async function onRequestGet({ env }) {
  if (!env.GITHUB_TOKEN || !env.GITHUB_REPO || !env.GITHUB_BRANCH) {
    return json({ error: "Falta configurar GITHUB_TOKEN, GITHUB_REPO y GITHUB_BRANCH en Cloudflare." }, 503);
  }
  const url = `${API_ROOT}/repos/${env.GITHUB_REPO}/contents/content/site.json?ref=${encodeURIComponent(env.GITHUB_BRANCH)}`;
  const response = await fetch(url, { headers: githubHeaders(env.GITHUB_TOKEN) });
  if (!response.ok) return json({ error: "No se pudo leer el contenido desde GitHub.", detail: await response.text() }, response.status);
  const file = await response.json();
  const bytes = Uint8Array.from(atob(file.content.replace(/\\s/g, "")), c => c.charCodeAt(0));
  const content = new TextDecoder().decode(bytes);
  return json(JSON.parse(content));
}

export async function onRequestPut({ request, env }) {
  if (!env.GITHUB_TOKEN || !env.GITHUB_REPO || !env.GITHUB_BRANCH) {
    return json({ error: "Falta configurar GITHUB_TOKEN, GITHUB_REPO y GITHUB_BRANCH en Cloudflare." }, 503);
  }

  let content;
  try {
    content = await request.json();
    if (!content || typeof content !== "object" || Array.isArray(content)) throw new Error("Formato inválido.");
    if (JSON.stringify(content).length > 100000) throw new Error("El contenido supera el límite permitido.");
  } catch (error) {
    return json({ error: error.message || "JSON inválido." }, 400);
  }

  const path = "content/site.json";
  const fileUrl = `${API_ROOT}/repos/${env.GITHUB_REPO}/contents/${path}?ref=${encodeURIComponent(env.GITHUB_BRANCH)}`;
  const headers = githubHeaders(env.GITHUB_TOKEN);
  const current = await fetch(fileUrl, { headers });
  if (!current.ok) return json({ error: "No se pudo comprobar la versión actual del archivo en GitHub." }, current.status);
  const currentFile = await current.json();
  const raw = JSON.stringify(content, null, 2) + "\\n";
  const encoded = btoa(unescape(encodeURIComponent(raw)));

  const saved = await fetch(`${API_ROOT}/repos/${env.GITHUB_REPO}/contents/${path}`, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "Update website content from NAIO Admin",
      content: encoded,
      sha: currentFile.sha,
      branch: env.GITHUB_BRANCH
    })
  });
  if (!saved.ok) return json({ error: "GitHub no pudo guardar los cambios.", detail: await saved.text() }, saved.status);
  return json({ success: true, message: "Cambios guardados. Cloudflare Pages iniciará una nueva publicación automáticamente." });
}
