// 서버에서 온 값이 약속한 형식인지 확인한다.
// 금액이 빠진 답을 0원처럼 보여 주지 않으려고 status와 amount의 짝도 본다.
import type { Answer, FailAnswer, FailCode } from '../types'

const CODES = ['BAD_REQUEST', 'TOO_LARGE', 'UNREADABLE', 'LIMIT', 'TIMEOUT', 'AI_FAILED']

export const FAIL_MESSAGES: Record<Exclude<FailCode, 'LIMIT' | 'BAD_REQUEST'>, string> = {
  TOO_LARGE: '사진이 너무 커요. 필요한 부분만 잘라서 다시 올려 주세요.',
  UNREADABLE: '사진 속 글자를 읽기 어려워요. 배송 안내가 크게 보이게 다시 찍어 주세요.',
  TIMEOUT: '읽는 데 시간이 너무 오래 걸려 멈췄어요. 다시 해 주세요.',
  AI_FAILED: '지금은 AI가 답을 주지 못했어요. 잠시 뒤에 다시 하거나 예시를 먼저 봐 주세요.',
  NETWORK: '인터넷 연결을 확인하고 다시 해 주세요.',
}

export function fail(code: keyof typeof FAIL_MESSAGES): FailAnswer {
  return { ok: false, code, message: FAIL_MESSAGES[code] }
}

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const isWon = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0
const isWonOrNull = (v: unknown) => v === null || isWon(v)
const isTextOrNull = (v: unknown) => v === null || typeof v === 'string'
const isTexts = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === 'string')

function isJeju(v: unknown): boolean {
  if (!isObj(v) || !isTextOrNull(v.quote)) return false
  switch (v.status) {
    case 'amount': return isWon(v.amount) && v.amount >= 1
    case 'zero': return v.amount === 0
    case 'rate': return v.amount === null && typeof v.rate_text === 'string' && v.rate_text !== ''
    case 'not_written': return v.amount === null
    default: return false
  }
}

function isBase(v: unknown): boolean {
  if (!isObj(v) || !isWonOrNull(v.free_over)) return false
  switch (v.status) {
    case 'amount': return isWon(v.amount)
    case 'free': return v.amount === 0
    case 'not_written': return v.amount === null
    default: return false
  }
}

function isPay(v: unknown): boolean {
  return isObj(v) && isTextOrNull(v.detail)
    && ['auto', 'separate', 'depends', 'not_written'].includes(v.status as string)
}

function isResult(v: unknown): boolean {
  return isObj(v) && isWonOrNull(v.item_price) && isJeju(v.jeju_extra) && isBase(v.base_fee)
    && isPay(v.pay_method) && isObj(v.install_fee) && isWonOrNull(v.install_fee.amount)
    && isTexts(v.notes) && isTexts(v.need_more)
}

/** 약속한 형식이면 그대로, 아니면 null */
export function parseAnswer(v: unknown): Answer | null {
  if (!isObj(v)) return null
  if (v.ok === true && isResult(v.result) && Array.isArray(v.checks) && v.checks.every(isObj)) {
    return v as unknown as Answer
  }
  if (v.ok === false && CODES.includes(v.code as string) && typeof v.message === 'string') {
    return v as unknown as Answer
  }
  return null
}
