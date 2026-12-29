import './play'
import { visualFeedback } from './feedback'

const panel = document.querySelector<HTMLElement>('#feedback')!
const viewport = document.querySelector<HTMLElement>('#viewport')!
const link = document.querySelector<HTMLAnchorElement>('#report')!

function updateFeedback() {
  const feedback = visualFeedback(location.search, window.innerWidth, window.innerHeight)
  if (!feedback) return

  viewport.textContent = feedback.viewport
  link.href = feedback.href
  panel.hidden = false
}

updateFeedback()
window.addEventListener('resize', updateFeedback)
