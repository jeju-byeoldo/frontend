// 백엔드가 생기기 전에 쓰는 가짜 서버. 올린 사진을 읽지 않는다.
// 주소 뒤에 ?fake=02 처럼 적으면 그 번호의 답이 온다. 실패는 ?fake=실패3
import { parseAnswer } from '../lib/answer'
import type { Answer } from '../types'

const files = import.meta.glob('./*.json', { eager: true, import: 'default' }) as Record<string, unknown>
const WAIT_MS = 2500

export async function fakeRead(photoCount: number, cancel: AbortSignal): Promise<Answer | null> {
  await new Promise<void>((done) => {
    const timer = setTimeout(done, WAIT_MS)
    cancel.addEventListener('abort', () => { clearTimeout(timer); done() })
  })
  if (cancel.aborted) return null

  const wanted = (new URLSearchParams(location.search).get('fake') ?? '01').normalize('NFC')
  const key = Object.keys(files).find((path) => path.normalize('NFC').startsWith(`./${wanted}`))
  const answer = key ? parseAnswer(structuredClone(files[key])) : null
  if (!answer) throw new Error(`가짜 답을 찾지 못했어요: ${wanted}`)

  // 서버처럼 올린 장수보다 큰 사진 번호는 null로 바꾼다.
  if (answer.ok) {
    const { jeju_extra, base_fee, pay_method, install_fee } = answer.result
    for (const part of [jeju_extra, base_fee, pay_method, install_fee]) {
      if (part.image_no !== null && part.image_no > photoCount) part.image_no = null
    }
  }
  return answer
}
