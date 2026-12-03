/**
 * Sites de demonstração publicados de graça no GitHub Pages.
 * Cada lead vira uma pasta no repositório: https://usuario.github.io/previas/<nome-do-negocio>/
 */

function canPublishSites_() {
  const cfg = getConfig_();
  return !!(cfg.GITHUB_REPO && cfg.SITE_URL_BASE && getSecret_('GITHUB_TOKEN'));
}

function demoSiteUrl_(lead) {
  return siteUrl(getConfig_().SITE_URL_BASE, siteSlug(lead));
}

function publishDemoSite_(lead, copy) {
  const cfg = getConfig_();
  const token = getSecret_('GITHUB_TOKEN');
  const slug = siteSlug(lead);
  const path = [cfg.GITHUB_PASTA, slug, 'index.html'].filter(Boolean).join('/');
  const html = renderDemoSite(lead, copy, {
    empresa: cfg.SUA_EMPRESA,
    seuNome: cfg.SEU_NOME,
    seuContato: cfg.SEU_CONTATO
  });
  const api = 'https://api.github.com/repos/' + cfg.GITHUB_REPO + '/contents/' +
    path.split('/').map(encodeURIComponent).join('/');
  const headers = {
    Authorization: 'Bearer ' + token,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28'
  };
  const branch = cfg.GITHUB_BRANCH || 'main';

  // Se a página já existe, o GitHub exige o "sha" atual para substituir.
  let sha = null;
  const get = UrlFetchApp.fetch(api + '?ref=' + encodeURIComponent(branch), { headers, muteHttpExceptions: true });
  if (get.getResponseCode() === 200) sha = JSON.parse(get.getContentText()).sha;

  const body = {
    message: 'Prévia: ' + lead.nome,
    content: Utilities.base64Encode(html, Utilities.Charset.UTF_8),
    branch: branch
  };
  if (sha) body.sha = sha;
  const put = UrlFetchApp.fetch(api, {
    method: 'put',
    contentType: 'application/json',
    headers,
    payload: JSON.stringify(body),
    muteHttpExceptions: true
  });
  if (put.getResponseCode() >= 300) {
    let msg = 'HTTP ' + put.getResponseCode();
    try { msg += ': ' + JSON.parse(put.getContentText()).message; } catch (e) { /* sem corpo */ }
    throw new Error('GitHub ' + msg);
  }
  return siteUrl(cfg.SITE_URL_BASE, slug);
}
