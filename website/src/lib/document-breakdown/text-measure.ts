export type Measure = (text: string, size?: number, weight?: number) => number

export const LABEL_SIZE = 14
export const SEPARATOR = '  ·  '

export function wrapText(
  text: string,
  width: number,
  measure: Measure,
  size = LABEL_SIZE
): string[] {
  const lines = ['']
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1]
    const longer = last ? `${last} ${word}` : word
    if (!last || measure(longer, size) <= width)
      lines[lines.length - 1] = longer
    else lines.push(word)
  }
  return lines
}
