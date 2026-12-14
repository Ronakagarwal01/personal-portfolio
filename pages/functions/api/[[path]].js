import portfolio from '../../../worker.js'

// Serve the same contact and visit endpoints on both portfolio origins.
export function onRequest(context) {
  return portfolio.fetch(context.request, context.env, context)
}
