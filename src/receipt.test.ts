import { expect, it } from 'vitest'
import { receipt, storyAt } from './receipt'

it('reveals a story beat only after its last character, not while typing it', () => {
  const order = 'ข้าวผัดหมูไม่ใส่ต้นหอมนะคะ'
  expect(receipt.startsWith(order + ' ')).toBe(true)
  expect(storyAt(order.length - 1)).not.toContain('ต้นหอม')
  expect(storyAt(order.length)).toContain('ไม่ใส่ต้นหอม')
  expect(storyAt(order.length)).not.toContain('ไข่ดาว')
  expect(storyAt(receipt.length)).toContain('ช้อน')
})
