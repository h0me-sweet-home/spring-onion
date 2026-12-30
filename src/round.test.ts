import { expect, it } from 'vitest'
import { Round } from './round'

it('starts at the first character and rejects input at the 60-second deadline, even after a delayed tick', () => {
  const game = new Round('minute', 'ข้าวผัด')
  expect(game.update(90_000, '').elapsed).toBe(0)
  expect(game.update(100_000, 'ข').elapsed).toBe(0)
  expect(game.update(159_999, 'ข้า').finished).toBe(false)
  expect(game.update(160_000, 'ข้าว')).toMatchObject({
    finished: true, elapsed: 60_000, correct: 3, speed: 3, accuracy: 100,
  })
  expect(game.update(190_000, 'ข้าวผัด').correct).toBe(3)
})

it('counts committed vowels, tones and spaces once, even after an IME echo or correction', () => {
  const game = new Round('minute', 'ข้าว ดีมาก')
  game.update(0, 'ข')
  game.update(500, 'ข้')
  game.update(600, 'ข้')
  expect(game.update(1000, 'ข้าวห')).toMatchObject({ correct: 4, toFix: 1, accuracy: 80 })
  expect(game.update(1200, 'ข้าว')).toMatchObject({ correct: 4, toFix: 0, accuracy: 80 })
  expect(game.update(1500, 'ข้าว ดี')).toMatchObject({ correct: 7, accuracy: 88 })
  expect(game.update(2000, '')).toMatchObject({ correct: 0, elapsed: 2000 })
})

it('counts a wrong first letter as the start even if the player clears it and gets zero points', () => {
  const game = new Round('minute', 'ข้าว')
  game.update(250, 'ก')
  game.update(400, '')
  expect(game.update(60_250)).toMatchObject({ finished: true, correct: 0, speed: 0, accuracy: 0 })
})

it('lets the whole bill run past a minute and freezes only at an exact match', () => {
  const game = new Round('whole', 'ไข่')
  game.update(0, 'ไ')
  expect(game.update(65_000, 'ไข่ไ').finished).toBe(false)
  expect(game.update(90_000, 'ไข่')).toMatchObject({
    finished: true, elapsed: 90_000, correct: 3, speed: 2, accuracy: 75,
  })
  expect(game.update(95_000).elapsed).toBe(90_000)
})
