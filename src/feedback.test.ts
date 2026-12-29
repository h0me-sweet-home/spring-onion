import { expect, it } from 'vitest'
import { visualFeedback } from './feedback'

it('keeps the feedback link off the regular page', () => {
  expect(visualFeedback('', 390, 844)).toBeNull()
  expect(visualFeedback('?name=qa', 390, 844)).toBeNull()
})

it('opens the UI issue form with only the viewport, not the preview query', () => {
  const feedback = visualFeedback('?qa&note=private&title=unexpected', 390, 844)
  expect(feedback?.viewport).toBe('390 × 844 px')
  const url = new URL(feedback!.href)
  expect(url.origin + url.pathname).toBe('https://github.com/h0me-sweet-home/spring-onion/issues/new')
  expect(Object.fromEntries(url.searchParams)).toEqual({
    template: 'visual-feedback.yml',
    viewport: '390 × 844 px',
  })
})
