import { describe, expect, it } from 'vitest'
import type { Answer, OkAnswer, ReadResult } from '../types'
import { fail, parseAnswer } from './answer'
import { applyForm, baseFeeText, canSubmit, leftover, question, toForm } from './calc'
import { manwon, parseWon } from './format'

const files = import.meta.glob('../fake/*.json', { eager: true, import: 'default' }) as Record<string, unknown>
const load = (no: string): ReadResult => {
  const key = Object.keys(files).find((k) => k.normalize('NFC').includes(`/${no}`))!
  return (files[key] as OkAnswer).result
}

describe('답 형식', () => {
  it('가짜 답 17개를 모두 읽는다', () => {
    expect(Object.keys(files)).toHaveLength(17)
    for (const [name, v] of Object.entries(files)) expect(parseAnswer(v), name).toEqual(v)
  })
  it('금액이 빠진 답은 받지 않는다', () => {
    const broken = (patch: object) => {
      const a = structuredClone({ ok: true, result: load('01'), checks: [] }) as OkAnswer
      Object.assign(a.result.jeju_extra, patch)
      return parseAnswer(a)
    }
    expect(broken({})).not.toBeNull()
    expect(broken({ amount: null })).toBeNull()
    expect(broken({ amount: 0 })).toBeNull()
    expect(broken({ amount: -1 })).toBeNull()
    expect(broken({ status: 'not_written', amount: 0 })).toBeNull()
    expect(broken({ status: 'zero', amount: null })).toBeNull()
    expect(broken({ status: 'rate', amount: null, rate_text: null })).toBeNull()
    expect(parseAnswer('<html>')).toBeNull()
    expect(parseAnswer(fail('NETWORK') as Answer)).toBeNull()
  })
})

describe('계산', () => {
  it('남는 부담은 3,000원을 빼고 0보다 작아지지 않는다', () => {
    expect(leftover(20000)).toBe(17000)
    expect(leftover(3000)).toBe(0)
    expect(leftover(2500)).toBe(0)
  })
  it('기본 배송비는 물건값과 무료 조건을 다 알 때만 0원이 된다', () => {
    const chair = load('01')
    expect(baseFeeText(chair.base_fee)).toBe('6,000원 (10만 원 이상 무료)')
    expect(baseFeeText(chair.base_fee, 110000)).toBe('0원 (10만 원 이상 무료)')
    expect(baseFeeText(chair.base_fee, 100000)).toBe('0원 (10만 원 이상 무료)')
    expect(baseFeeText(chair.base_fee, 99999)).toBe('6,000원 (10만 원 이상 무료)')
    expect(baseFeeText(load('10').base_fee, null)).toBe('3,000원 (5만 원 이상 무료)')
    expect(baseFeeText(load('08').base_fee)).toBe('개당 132,000원')
    expect(baseFeeText(load('02').base_fee)).toBe('무료')
    expect(baseFeeText(load('05').base_fee)).toBe('안 적혀 있음')
  })
  it('경우에 맞는 물어볼 문장을 고른다', () => {
    expect(question(load('01'))).toContain('20,000원은 함께 결제되나요')
    expect(question(load('02'))).toContain('정확히 얼마')
    expect(question(load('03'))).toContain('제주시로 받으려고')
    for (const no of ['04', '06', '07', '10']) expect(question(load(no))).toBeNull()
  })
})

describe('고치기', () => {
  it('안 고치면 그대로이고 표시도 없다', () => {
    for (const no of ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10']) {
      const r = load(no)
      expect(applyForm(r, toForm(r)), no).toEqual({ result: r, edited: [] })
    }
  })
  it('고친 금액은 근거를 비우고 표시한다', () => {
    const r = load('06')
    const c = applyForm(r, { ...toForm(r), jejuAmount: 7000 })
    expect(c.edited).toEqual(['jeju_extra'])
    expect(c.result.jeju_extra).toMatchObject({ amount: 7000, calculated: false, formula: null, quote: null })
  })
  it('안 적힘으로 바꾸면 금액이 0이 아니라 null이다', () => {
    const r = load('01')
    expect(applyForm(r, { ...toForm(r), jejuStatus: 'not_written' }).result.jeju_extra.amount).toBeNull()
  })
  it('기본 배송비를 비우면 안 적힘이다', () => {
    const r = load('01')
    expect(applyForm(r, { ...toForm(r), baseAmount: null }).result.base_fee)
      .toMatchObject({ status: 'not_written', amount: null, free_over: null })
  })
  it('금액은 1원 이상, 비율은 글이 있어야 끝낼 수 있다', () => {
    const f = toForm(load('01'))
    expect(canSubmit(f)).toBe(true)
    expect(canSubmit({ ...f, jejuAmount: null })).toBe(false)
    expect(canSubmit({ ...f, jejuAmount: 0 })).toBe(false)
    expect(canSubmit({ ...f, jejuStatus: 'rate', rateText: ' ' })).toBe(false)
    expect(canSubmit({ ...f, jejuStatus: 'zero', jejuAmount: null })).toBe(true)
  })
  it('빈칸과 0을 구분한다', () => {
    expect(parseWon('')).toBeNull()
    expect(parseWon('0')).toBe(0)
    expect(parseWon('20,000원')).toBe(20000)
    expect(manwon(35000)).toBe('35,000원')
  })
})
