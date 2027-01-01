import { API_BASE, READ_TIMEOUT_MS, USE_FAKE_API } from '../config'
import type { Answer } from '../types'
import { fail, parseAnswer } from './answer'

/**
 * 사진을 보내고 답을 받는다. 저절로 다시 보내지 않는다(요금이 또 나올 수 있다).
 * 사람이 취소하면 null을 돌려준다.
 */
export async function readPhotos(itemName: string, images: Blob[], cancel: AbortSignal): Promise<Answer | null> {
  // DEV를 여기에도 적어야 배포용 빌드에서 가짜 답 파일이 빠진다.
  if (import.meta.env.DEV && USE_FAKE_API) {
    const { fakeRead } = await import('../fake/fakeRead')
    return fakeRead(images.length, cancel)
  }

  const body = new FormData()
  body.append('itemName', itemName.trim())
  images.forEach((image, i) => body.append('images', image, `${i + 1}.jpg`))

  const timeout = AbortSignal.timeout(READ_TIMEOUT_MS)
  try {
    const res = await fetch(`${API_BASE}/api/read`, {
      method: 'POST',
      body,
      signal: AbortSignal.any([cancel, timeout]),
    })
    const text = await res.text()
    const answer = parseAnswer(toJson(text))
    if (answer) return answer
    // 서버 앞의 다른 프로그램이 막으면 우리 형식이 아닌 답이 온다.
    if (res.status === 413) return fail('TOO_LARGE')
    if (res.status === 504) return fail('TIMEOUT')
    return fail('AI_FAILED')
  } catch {
    if (cancel.aborted) return null
    return fail(timeout.aborted ? 'TIMEOUT' : 'NETWORK')
  }
}

function toJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}
