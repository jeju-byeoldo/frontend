// 예시 3개. 서버를 부르지 않고 여기 저장한 답을 쓴다.
//
// 답은 2027-01-02에 아래 화면을 그림으로 그려 백엔드(Gemini)에 보내 받은 그대로다. 손으로 고치지 않는다.
// 화면의 글을 바꾸면 답도 다시 받는다.
import type { OkAnswer, Photo } from '../types'
import bed from './bed.json'
import chair from './chair.json'
import folding from './folding.json'

export interface Example {
  name: string
  summary: string
  photos: Photo[]
  answer: OkAnswer
}

export const EXAMPLES: Example[] = [
  {
    name: '원형 의자',
    summary: '무료배송이어도 제주는 더 내요',
    answer: chair as OkAnswer,
    photos: [
      { kind: 'drawn', id: 'chair-1', title: '가격',
        lines: ['원형 의자', '110,000원', 80, 62, '배송비', '6,000원 (100,000원 이상 구매 시 무료)', 86, 48] },
      { kind: 'drawn', id: 'chair-2', title: '배송 안내',
        lines: [92, 100, 79, '배송 안내 : 제주 추가 배송비 - 20,000원', 98, 88, 100, 54] },
    ],
  },
  {
    name: '침대',
    summary: '안내 두 개가 서로 달라요',
    answer: bed as OkAnswer,
    photos: [
      { kind: 'drawn', id: 'bed-1', title: '가격',
        lines: ['침대', '1,069,000원', 74, '무료배송', '추가 배송비 없음', 90, 58] },
      { kind: 'drawn', id: 'bed-2', title: '배송 정보',
        lines: [94, 82, '제주 지역은 소비자가의 약 4% 추가', 100, '추가 배송비를 2일 안에 결제하지 않으면 주문이 취소됩니다', 88, 46] },
    ],
  },
  {
    name: '접이식 의자',
    summary: '제주 추가금이 안 보여요',
    answer: folding as OkAnswer,
    photos: [
      { kind: 'drawn', id: 'folding-1', title: '배송',
        lines: ['접이식 의자', 84, 60, '무료배송', '지역별 추가배송 (펼쳐 보기)', 92, 50] },
    ],
  },
]
