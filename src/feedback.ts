export function visualFeedback(search: string, width: number, height: number) {
  if (!new URLSearchParams(search).has('qa')) return null

  // Only prefill viewport dimensions. Never forward the page URL or bill contents.
  const viewport = `${width} × ${height} px`
  const issue = new URL('https://github.com/h0me-sweet-home/spring-onion/issues/new')
  issue.searchParams.set('template', 'visual-feedback.yml')
  issue.searchParams.set('viewport', viewport)
  return { viewport, href: issue.href }
}
