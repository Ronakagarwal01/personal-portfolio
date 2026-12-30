// Only the published portfolio aliases should move. Keep preview hosts and API
// requests on their own origins, including older contact forms still open in a tab.
const primary = 'ronakagarwal.tech'
const aliases = new Set([
  'www.ronakagarwal.tech',
  'ronakagarwal.pages.dev',
  'ronak-agarwal-ai.ronakagarwaloffical.workers.dev',
])

export function portfolioRedirect(request) {
  const url = new URL(request.url)
  if (url.hostname === primary && url.protocol === 'http:') {
    url.protocol = 'https:'
    url.port = ''
    return Response.redirect(url.href, 301)
  }
  if (!aliases.has(url.hostname) || !['GET', 'HEAD'].includes(request.method)) return
  if (/^\/(api|\.well-known|cdn-cgi)(\/|$)/.test(url.pathname)) return
  // Change only the origin, even for paths starting with two slashes.
  url.protocol = 'https:'
  url.hostname = primary
  url.port = ''
  return Response.redirect(url.href, 301)
}
