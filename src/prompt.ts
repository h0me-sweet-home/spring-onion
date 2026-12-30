// The score advances by code point, but keep each Thai base and its marks together visually.
export function createPrompt(container: HTMLElement, paragraphs: string[]) {
  const segmenter = new Intl.Segmenter('th', { granularity: 'grapheme' })
  const cells: HTMLElement[] = []
  paragraphs.forEach((text, i) => {
    const line = document.createElement('p')
    const separator = i < paragraphs.length - 1 ? ' ' : ''
    for (const { segment } of segmenter.segment(text + separator)) {
      const cell = document.createElement('span')
      cell.textContent = segment
      line.append(cell)
      for (const _ of segment) cells.push(cell)
    }
    container.append(line)
  })

  let cursor = 0
  function follow() {
    const active = cells[Math.min(cursor, cells.length - 1)]
    const lineHeight = parseFloat(getComputedStyle(container).lineHeight)
    const keepPrevious = container.clientHeight >= lineHeight * 3 ? lineHeight : 0
    container.scrollTop = Math.max(0, active.offsetTop - cells[0].offsetTop - keepPrevious)
  }

  function highlight(position: number, error: boolean) {
    cells[cursor]?.classList.remove('current')
    for (let i = Math.min(position, cursor); i < Math.max(position, cursor); i++) {
      cells[i].classList.toggle('matched', i < position)
    }
    cursor = position
    cells[cursor]?.classList.add('current')
    container.classList.toggle('mistake', error)
    follow()
  }
  return { highlight, follow }
}

export function keyLabel(char: string | undefined) {
  if (char === undefined) return 'จบบิล'
  if (char === ' ') return 'เว้นวรรค'
  return /\p{M}/u.test(char) ? `◌${char}` : char
}
