import { portfolioRedirect } from '../portfolio-url.js'

export function onRequest(context) {
  return portfolioRedirect(context.request) ?? context.next()
}
