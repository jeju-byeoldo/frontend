// 계산 규칙. AI나 서버가 아니라 이 파일이 계산한다. 시험은 calc.test.ts에 있다.
import { SUBSIDY } from '../config'
import type { BaseFee, Confirmed, Field, PayMethod, ReadResult } from '../types'
import { manwon, won } from './format'

export const NOT_WRITTEN = '안 적혀 있음'

/** 지원받았을 때 남는 부담. 0원보다 작아지지 않는다. */
export function leftover(jejuAmount: number): number {
  return Math.max(0, jejuAmount - SUBSIDY)
}

/** 기본 배송비 글. 물건값을 넘기면 무료 조건을 넘었는지 보고 0원으로 바꾼다. */
export function baseFeeText(fee: BaseFee, itemPrice: number | null = null): string {
  if (fee.status === 'free') return '무료'
  if (fee.status === 'not_written' || fee.amount === null) return NOT_WRITTEN
  const unit = fee.unit === '개당' || fee.unit === '상자당' ? `${fee.unit} ` : ''
  if (fee.free_over === null) return unit + won(fee.amount)
  const isFree = itemPrice !== null && itemPrice >= fee.free_over
  return `${isFree ? won(0) : unit + won(fee.amount)} (${manwon(fee.free_over)} 이상 무료)`
}

export function payMethodText(pay: PayMethod): string {
  switch (pay.status) {
    case 'auto': return '함께 결제'
    case 'separate': return '따로 결제'
    case 'depends': return '경우마다 다름'
    case 'not_written': return NOT_WRITTEN
  }
}

/** 판매자에게 물어볼 문장. 물어볼 것이 없으면 null */
export function question({ jeju_extra: jeju, pay_method: pay }: ReadResult): string | null {
  switch (jeju.status) {
    case 'not_written':
      return '제주시로 받으려고 합니다. 제주 추가금은 얼마이고, 따로 입금해야 하나요?'
    case 'rate':
      return '제주 추가금이 정확히 얼마이고, 언제 어떻게 내나요?'
    case 'amount':
      return pay.status === 'not_written' && jeju.amount !== null
        ? `제주 추가금 ${won(jeju.amount)}은 함께 결제되나요, 따로 입금해야 하나요?`
        : null
    case 'zero':
      return null
  }
}

/** 고치기 화면의 칸들 */
export interface EditForm {
  jejuStatus: ReadResult['jeju_extra']['status']
  jejuAmount: number | null
  rateText: string
  itemPrice: number | null
  baseAmount: number | null
  freeOver: number | null
  payStatus: PayMethod['status']
  installAmount: number | null
}

export function toForm(r: ReadResult): EditForm {
  return {
    jejuStatus: r.jeju_extra.status,
    jejuAmount: r.jeju_extra.status === 'amount' ? r.jeju_extra.amount : null,
    rateText: r.jeju_extra.rate_text ?? '',
    itemPrice: r.item_price,
    baseAmount: r.base_fee.amount,
    freeOver: r.base_fee.free_over,
    payStatus: r.pay_method.status,
    installAmount: r.install_fee.amount,
  }
}

export function canSubmit(f: EditForm): boolean {
  if (f.jejuStatus === 'amount') return f.jejuAmount !== null && f.jejuAmount >= 1
  if (f.jejuStatus === 'rate') return f.rateText.trim() !== ''
  return true
}

/** 고친 칸만 바꾸고, AI가 처음 준 답(original)과 다른 칸을 edited에 적는다. */
export function applyForm(original: ReadResult, f: EditForm): Confirmed {
  const edited: Field[] = []
  const result: ReadResult = { ...original, item_price: f.itemPrice }

  const jeju = original.jeju_extra
  const amount = f.jejuStatus === 'amount' ? f.jejuAmount : f.jejuStatus === 'zero' ? 0 : null
  const rateText = f.jejuStatus === 'rate' ? f.rateText.trim() : null
  if (f.jejuStatus !== jeju.status || amount !== jeju.amount || rateText !== jeju.rate_text) {
    edited.push('jeju_extra')
    // 고친 금액은 AI가 찾은 문구나 계산식과 맞지 않으므로 근거를 비운다.
    result.jeju_extra = {
      ...jeju, status: f.jejuStatus, amount, rate_text: rateText, unit: '안 적힘',
      calculated: false, formula: null, quote: null, image_no: null, reason: null,
    }
  }

  const base = original.base_fee
  const baseStatus = f.baseAmount === null ? 'not_written' : f.baseAmount === 0 ? 'free' : 'amount'
  const freeOver = baseStatus === 'amount' ? f.freeOver : null
  if (f.baseAmount !== base.amount || freeOver !== base.free_over) {
    edited.push('base_fee')
    result.base_fee = {
      ...base, status: baseStatus, amount: f.baseAmount, free_over: freeOver,
      quote: null, image_no: null, reason: null,
    }
  }

  if (f.payStatus !== original.pay_method.status) {
    edited.push('pay_method')
    result.pay_method = {
      ...original.pay_method, status: f.payStatus, detail: null, quote: null, image_no: null, reason: null,
    }
  }

  const install = f.installAmount === 0 ? null : f.installAmount
  if (install !== original.install_fee.amount) {
    edited.push('install_fee')
    result.install_fee = { amount: install, quote: null, image_no: null }
  }

  return { result, edited }
}
