import { createPrompt, keyLabel } from './prompt'
import { lines, receipt, storyAt } from './receipt'
import { minute, Round, type Mode } from './round'

const byId = (id: string) => document.getElementById(id)!
const characters = Array.from(receipt)
const input = document.querySelector<HTMLInputElement>('#typing')!
const prompt = createPrompt(byId('prompt'), lines)
const modes = document.querySelectorAll<HTMLButtonElement>('.modes button')

function clock(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
}

let game: Round
let interval: number | undefined
let composing = false
let committed = ''

function reset(mode: Mode) {
  window.clearInterval(interval)
  interval = undefined
  game = new Round(mode, receipt)
  input.value = committed = ''
  composing = false
  byId('play').hidden = false
  byId('result').hidden = true
  byId('stamp').textContent = 'พิมพ์ตามบิล'
  byId('timer-label').textContent = mode === 'minute' ? 'เหลือเวลา' : 'เวลาที่ใช้'
  byId('total').textContent = mode === 'whole' ? ` / ${characters.length}` : ''
  for (const button of modes) {
    button.disabled = false
    button.setAttribute('aria-pressed', String(button.id === mode))
  }
  update('')
}

function finish(score: ReturnType<Round['update']>) {
  window.clearInterval(interval)
  byId('play').hidden = true
  input.value = committed = ''
  byId('stamp').textContent = 'รับออเดอร์แล้ว'
  byId('round-end').textContent = score.elapsed === minute && game.mode === 'minute'
    ? 'ครบ 60 วินาที · ร้านรู้แล้วว่า…' : 'พิมพ์ครบทั้งใบแล้ว!'
  byId('story').textContent = storyAt(score.correct)
  byId('speed').textContent = String(score.speed)
  byId('final-accuracy').textContent = `${score.accuracy}%`
  byId('final-correct').textContent = String(score.correct)
  byId('elapsed').textContent = clock(Math.ceil(score.elapsed / 1000))
  byId('switch').textContent = game.mode === 'minute' ? 'ลองทั้งใบ' : 'ลอง 60 วินาที'
  byId('result').hidden = false
  byId('result').focus()
}

function update(value?: string) {
  if (byId('play').hidden) return
  const state = game.update(performance.now(), value)
  if (state.finished) return finish(state)

  const countdown = game.mode === 'minute'
  const seconds = countdown ? Math.ceil((minute - state.elapsed) / 1000) : Math.floor(state.elapsed / 1000)
  const timer = byId('timer')
  const time = clock(seconds)
  if (timer.textContent !== time) timer.textContent = time
  timer.classList.toggle('urgent', countdown && seconds <= 10)
  if (value === undefined) return

  if (state.started && interval === undefined) {
    for (const button of modes) button.disabled = true
    interval = window.setInterval(update, 100)
  }
  committed = value
  const wrong = state.toFix > 0
  input.setAttribute('aria-invalid', String(wrong))
  byId('direction').textContent = wrong ? 'แก้เป็น' : 'ตัวถัดไป'
  byId('key').textContent = keyLabel(characters[state.correct])
  byId('message').textContent = wrong ? `พิมพ์ผิด ลบออก ${state.toFix} ตัว` : ''
  byId('correct').textContent = String(state.correct)
  byId('accuracy').textContent = state.accuracy === null ? '—' : `${state.accuracy}%`
  prompt.highlight(state.correct, wrong)
}

function play(mode: Mode) {
  reset(mode)
  input.focus({ preventScroll: true })
}

byId('minute').onclick = () => play('minute')
byId('whole').onclick = () => play('whole')
byId('reset').onclick = byId('again').onclick = () => play(game.mode)
byId('switch').onclick = () => play(game.mode === 'minute' ? 'whole' : 'minute')
byId('prompt').onclick = () => input.focus()

function rejectPaste(event: Event) {
  event.preventDefault()
  input.value = committed
  byId('message').textContent = 'วางไม่ได้ ลองพิมพ์เองนะ'
}

input.addEventListener('paste', rejectPaste)
input.addEventListener('drop', rejectPaste)
input.addEventListener('compositionstart', () => { composing = true })
input.addEventListener('compositionend', () => {
  composing = false
  update(input.value)
})
input.addEventListener('input', event => {
  if (event instanceof InputEvent) {
    if (event.isComposing) return
    if (/^insertFrom(Paste|Drop|Yank)/.test(event.inputType)) return rejectPaste(event)
  }
  if (!composing) update(input.value)
})

// Mobile browsers can shrink the visual viewport without resizing the layout viewport.
function resize() {
  const height = window.visualViewport?.height ?? window.innerHeight
  document.body.classList.toggle('compact', height < 490)
  document.body.classList.toggle('short', height < 320)
  if (!byId('play').hidden) prompt.follow()
}

reset('minute')
resize()
window.addEventListener('resize', resize)
window.visualViewport?.addEventListener('resize', resize)
document.addEventListener('visibilitychange', () => update())
if (matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true })
