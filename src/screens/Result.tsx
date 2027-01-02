import Button from '../components/Button'
import CopyButton from '../components/CopyButton'
import Header from '../components/Header'
import Row from '../components/Row'
import { EXAMPLE_NOTE, SUBSIDY, SUBSIDY_FLAT_NOTE, SUBSIDY_NOTE } from '../config'
import { baseFeeText, leftover, payMethodText, question } from '../lib/calc'
import { won } from '../lib/format'
import type { Confirmed, Field } from '../types'

interface Props {
  onHome: () => void
  itemName: string
  confirmed: Confirmed
  isExample: boolean
  onEdit: () => void
}

export default function Result({ onHome, itemName, confirmed, isExample, onEdit }: Props) {
  const { result, edited } = confirmed
  const { jeju_extra: jeju, base_fee: base, pay_method: pay, install_fee: install, notes } = result
  const isAmount = jeju.status === 'amount'
  const ask = question(result)
  const editedNote = (field: Field) => edited.includes(field) && <p>직접 고친 금액</p>

  const big = jeju.status === 'rate' ? jeju.rate_text! : won(isAmount ? leftover(jeju.amount!) : 0)

  return (
    <main className="flex min-h-dvh flex-col lg:grid lg:grid-cols-[calc(50vw-64px)_1fr]">
      <div className="bg-leaf px-(--gutter) pt-6 pb-[26px] text-cream lg:pt-14 lg:pr-6 xl:pr-[60px]">
        <Header onHome={onHome} on="green" mobileTitle={jeju.status === 'rate' ? undefined : itemName}>
          <span className="lg:hidden">주문 전 확인용</span>
        </Header>
        <div className="mt-7 lg:mt-[160px]">
          <p className={`font-semibold ${jeju.status === 'rate' ? 'text-label lg:text-body' : 'hidden lg:block'}`}>{itemName}</p>
          <h1 tabIndex={-1} className="title">
            <span className="block text-title-4 lg:mt-[10px]">
              {isAmount ? '지원금을 받으면 남는 부담' : '제주 추가금'}
            </span>
            {/* 백만 원이 넘으면 숫자가 두 줄로 갈라지지 않게 한 단계 작게 쓴다. */}
            <span className={`mt-1 block text-coral lg:mt-[10px] ${jeju.status !== 'rate' && big.length > 8 ? 'text-title-2' : 'text-amount'}`}>{big}</span>
          </h1>
          {isAmount && (
            <p className="mt-[14px] flex items-center justify-between gap-3 lg:mt-7">
              못 받으면 <span className="title text-amount-sm">{won(jeju.amount!)}</span>
            </p>
          )}
          {jeju.status === 'rate' && (
            <p className="mt-2">정확한 금액이 안 적혀 있어 원으로 바꾸지 않았어요.</p>
          )}
          {!isAmount && edited.includes('jeju_extra') && <p className="mt-2">직접 고친 내용</p>}
        </div>
      </div>

      <div className="flex flex-1 flex-col px-(--gutter) pt-[10px] pb-6 lg:pt-14 lg:pl-20">
        <p className="hidden text-right text-note lg:block">주문 전 확인용</p>

        <div className="lg:mt-[76px] lg:border-b lg:border-leaf [&>*:first-child]:max-lg:border-t-0">
          {jeju.status !== 'rate' && (
            <Row label="제주 추가금" value={won(jeju.amount!)}>
              {editedNote('jeju_extra')}
              {(jeju.unit === '개당' || jeju.unit === '상자당') && <p>{jeju.unit} 금액이에요</p>}
              {jeju.calculated && <p>계산한 금액{jeju.formula && `: ${jeju.formula}`}</p>}
              {(jeju.calculated || jeju.status === 'zero') && jeju.quote && <p>“{jeju.quote}”</p>}
            </Row>
          )}
          {isAmount && (
            <Row label="추가배송비 지원금" value={`−${won(SUBSIDY)}`}>
              <p>{SUBSIDY_NOTE}</p>
              {jeju.amount! < SUBSIDY && <p>{SUBSIDY_FLAT_NOTE}</p>}
            </Row>
          )}
          <Row label="기본 배송비" value={baseFeeText(base, result.item_price)}>{editedNote('base_fee')}</Row>
          {install.amount !== null && (
            <Row label="시공비" value={won(install.amount)}>
              <p>제주 추가금과 다른 돈이에요</p>
              {editedNote('install_fee')}
            </Row>
          )}
          {/* 휴대폰에서는 안 적혀 있을 때 아래 제목이 같은 말을 하므로 줄을 숨긴다. */}
          <Row label="내는 방법" value={payMethodText(pay)} className={isAmount && ask ? 'max-lg:hidden' : ''}>
            {pay.detail}
          </Row>
        </div>

        <div className="space-y-4 border-t border-leaf pt-[18px] lg:space-y-[22px] lg:border-t-0 lg:pt-[22px]">
          {jeju.status !== 'zero' && pay.status === 'separate' && (
            <p className="font-semibold">결제 화면에 안 나올 수 있어요. 가게 안내대로 따로 내야 합니다.</p>
          )}
          {jeju.status !== 'zero' && pay.status === 'auto' && (
            <p className="font-semibold">{edited.includes('pay_method') ? '물건값과 함께 결제해요.' : '함께 결제된다고 적혀 있어요.'}</p>
          )}
          {notes.map((note) => <p key={note}>{note}</p>)}
          {ask && (
            <div>
              <p className="font-bold">
                {isAmount ? (
                  <><span className="lg:hidden">내는 방법이 안 적혀 있어요</span><span className="hidden lg:inline">판매자에게 물어보세요</span></>
                ) : '판매자에게 물어보세요'}
              </p>
              <p className="mt-1">“{ask}”</p>
            </div>
          )}
        </div>

        <div className="mt-auto pt-6 lg:mt-0">
          <p className="text-note">
            모든 금액은 1개 기준이에요. {isExample && <><br className="lg:hidden" />{EXAMPLE_NOTE}</>}
          </p>
          <div className="mt-[10px] flex flex-col gap-[10px] lg:mt-[22px] lg:flex-row-reverse lg:gap-3">
            {jeju.status === 'rate' && <Button icon="edit" onClick={onEdit}>금액 직접 적기</Button>}
            {ask && <CopyButton text={ask} look={isAmount ? 'main' : 'line'} />}
            {jeju.status !== 'rate' && (
              <Button look={ask ? 'line' : 'main'} onClick={onHome}>다른 물건 확인하기</Button>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
