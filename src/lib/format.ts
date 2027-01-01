export const comma = (n: number) => n.toLocaleString('ko-KR')
export const won = (n: number) => `${comma(n)}원`

/** 100000 → 10만 원, 35000 → 35,000원 */
export const manwon = (n: number) => (n > 0 && n % 10000 === 0 ? `${comma(n / 10000)}만 원` : won(n))

/** 적은 글에서 숫자만 남긴다. 비어 있으면 0이 아니라 null이다. */
export function parseWon(text: string): number | null {
  const digits = text.replace(/\D/g, '').slice(0, 9)
  return digits === '' ? null : Number(digits)
}
