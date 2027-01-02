// 답형식.md에서 옮긴 형식. 백엔드와의 약속이므로 바꾸려면 팀원과 먼저 맞춘다.

export type Unit = '주문당' | '개당' | '상자당' | '안 적힘'
type Confidence = 'high' | 'low'

export interface JejuExtra {
  status: 'amount' | 'zero' | 'rate' | 'not_written'
  amount: number | null
  rate_text: string | null
  unit: Unit
  calculated: boolean
  formula: string | null
  quote: string | null
  image_no: number | null
  confidence: Confidence
  reason: string | null
}

export interface BaseFee {
  status: 'amount' | 'free' | 'not_written'
  amount: number | null
  free_over: number | null
  unit: Unit
  quote: string | null
  image_no: number | null
  confidence: Confidence
  reason: string | null
}

export interface PayMethod {
  status: 'auto' | 'separate' | 'depends' | 'not_written'
  detail: string | null
  quote: string | null
  image_no: number | null
  confidence: Confidence
  reason: string | null
}

export interface ReadResult {
  readable: boolean
  item_price: number | null
  jeju_extra: JejuExtra
  base_fee: BaseFee
  pay_method: PayMethod
  install_fee: { amount: number | null; quote: string | null; image_no: number | null }
  notes: string[]
  need_more: string[]
}

export type Field = 'jeju_extra' | 'base_fee' | 'pay_method' | 'install_fee'

export interface Check {
  field: Field
  code: 'NO_QUOTE' | 'AMOUNT_NOT_IN_QUOTE'
}

export interface OkAnswer {
  ok: true
  result: ReadResult
  checks: Check[]
}

/** NETWORK는 서버 답이 아예 안 왔을 때 프론트가 붙이는 값이다. */
export type FailCode =
  | 'BAD_REQUEST' | 'TOO_LARGE' | 'UNREADABLE' | 'LIMIT' | 'TIMEOUT' | 'AI_FAILED' | 'NETWORK'

export interface FailAnswer {
  ok: false
  code: FailCode
  message: string
}

export type Answer = OkAnswer | FailAnswer

/** isPractice가 true면 사진을 읽지 않고 준비해 둔 답을 준 것이다. 화면에 꼭 알린다. */
export interface Reply {
  answer: Answer
  isPractice: boolean
}

/** 사람이 확인하거나 고친 값. edited에는 사람이 바꾼 칸이 들어간다. */
export interface Confirmed {
  result: ReadResult
  edited: Field[]
}

/** 올린 사진(file) 또는 예시로 다시 그린 화면(drawn) */
export type Photo =
  | { kind: 'file'; id: string; url: string; blob: Blob; isLong: boolean }
  | { kind: 'drawn'; id: string; title: string; lines: DrawnLine[] }

/** 글이면 그 글을, 숫자면 그만큼 긴(%) 막대를 그린다. */
export type DrawnLine = string | number
