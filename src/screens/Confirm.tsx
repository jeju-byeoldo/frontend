import { useState, type ReactNode } from 'react'
import Button from '../components/Button'
import Header from '../components/Header'
import PhotoPanel from '../components/PhotoPanel'
import { PhotoThumb } from '../components/PhotoView'
import PhotoViewer from '../components/PhotoViewer'
import Row from '../components/Row'
import { baseFeeText, NOT_WRITTEN, payMethodText } from '../lib/calc'
import { won } from '../lib/format'
import type { Field, OkAnswer, Photo } from '../types'

interface Props {
  onHome: () => void
  itemName: string
  photos: Photo[]
  answer: OkAnswer
  isExample: boolean
  onEdit: () => void
  onConfirm: () => void
}

export default function Confirm({ onHome, itemName, photos, answer, isExample, onEdit, onConfirm }: Props) {
  const [viewing, setViewing] = useState(false)
  const { jeju_extra: jeju, base_fee: base, pay_method: pay, install_fee: install, notes } = answer.result
  const check = (field: Field) => answer.checks.find((c) => c.field === field)
  const jejuCheck = check('jeju_extra')
  const photoNo = jeju.image_no && photos[jeju.image_no - 1] ? jeju.image_no : 1

  const big = jeju.status === 'rate' ? jeju.rate_text! : won(jeju.amount!)
  let title: ReactNode = <>{itemTitle(itemName)}제주 추가금, <br className="lg:hidden" />가게 화면과 같나요?</>
  if (jeju.status === 'zero') title = <>제주 추가금이 없다고 적혀 있어요. <br className="lg:hidden" />가게 화면과 같나요?</>
  if (jeju.calculated) title = '제주 추가금을'
  if (jejuCheck) title = <>확인이 더 필요해요.<br />{jeju.status === 'amount' ? 'AI가 찾은 금액' : 'AI가 찾은 내용'}</>

  // 칸마다 붙는 작은 설명: 확인 표시와 읽기 어려웠던 까닭
  const remark = (field: 'base_fee' | 'pay_method' | 'install_fee', extra?: string | null) => {
    const part = answer.result[field]
    const reason = 'reason' in part && part.confidence === 'low' ? part.reason : null
    const lines = [extra, reason].filter(Boolean)
    if (!check(field) && lines.length === 0) return null
    return (
      <>
        {check(field) && <p className="font-bold">확인이 더 필요해요</p>}
        {lines.map((line) => <p key={line}>{line}</p>)}
      </>
    )
  }

  return (
    <main className="flex min-h-dvh flex-col px-(--gutter) pt-6 pb-6 lg:pt-14">
      <Header onHome={onHome} mobileTitle={itemName}>{isExample ? '예시' : `올린 사진 ${photos.length}장`}</Header>

      <div className="mt-5 flex flex-1 flex-col lg:mt-10 lg:grid lg:flex-none lg:grid-cols-[560fr_608fr] lg:gap-20 max-xl:lg:gap-10">
        <PhotoPanel photos={photos} no={photoNo} />

        <div className="flex flex-1 flex-col">
          <div className={`rounded-[4px] border-[1.5px] px-[18px] pt-5 pb-[18px] lg:px-[30px] lg:py-6 ${jejuCheck ? 'border-leaf' : 'border-coral bg-coral'}`}>
            <h1 tabIndex={-1} className="title">
              <span className="block text-[24px] leading-[1.35]">{title}</span>
              <span className={`mt-[10px] block leading-[1.2] ${big.length > 8 ? 'text-[40px] lg:text-[56px]' : 'text-[56px] lg:text-[clamp(60px,5.8vw,84px)]'}`}>
                {big}
              </span>
              {jeju.calculated && !jejuCheck && (
                <span className="mt-2 block text-[24px] leading-[1.35]">으로 계산했어요. 맞나요?</span>
              )}
            </h1>
            {jeju.calculated && jeju.formula && <p className="mt-2 text-[18px] font-semibold">{jeju.formula}</p>}
          </div>

          <div className="mt-[22px] flex items-center gap-4">
            <button type="button" onClick={() => setViewing(true)} aria-label={`${photoNo}번 사진 크게 보기`} className="shrink-0 lg:hidden">
              <PhotoThumb photo={photos[photoNo - 1]} no={photoNo} className="h-24 w-[76px]" />
            </button>
            {jeju.quote ? (
              <div>
                <p className="text-[15px] lg:text-[17px]">{jeju.image_no ? `${jeju.image_no}번 사진에 적힌 말` : '사진에 적힌 말'}</p>
                <p className="text-[19px] leading-[1.45] font-semibold lg:text-[21px]">{jeju.quote}</p>
              </div>
            ) : (
              <p className="font-semibold lg:text-[18px]">근거 문구를 찾지 못했어요. 가게 화면에서 이 금액을 꼭 봐 주세요.</p>
            )}
          </div>
          {jejuCheck?.code === 'AMOUNT_NOT_IN_QUOTE' && (
            <p className="mt-3 font-semibold">이 금액이 적힌 말에는 안 보여요. 가게 화면에서 꼭 봐 주세요.</p>
          )}
          {jeju.confidence === 'low' && jeju.reason && <p className="mt-3">{jeju.reason}</p>}

          <div className="mt-[22px]">
            <Row label="기본 배송비" value={baseFeeText(base)}>{remark('base_fee')}</Row>
            <Row label="내는 방법" value={payMethodText(pay)}>{remark('pay_method', pay.detail)}</Row>
            <Row label="시공비" value={install.amount === null ? NOT_WRITTEN : won(install.amount)}>{remark('install_fee')}</Row>
            {notes.length > 0 && (
              <div className="border-t border-leaf py-3">
                <p className="font-semibold">확인할 점</p>
                {notes.map((note) => <p key={note}>{note}</p>)}
              </div>
            )}
          </div>

          <div className="mt-auto pt-6">
            <p className="text-[15px] lg:text-[16px]">
              AI가 틀릴 수 있으니 직접 확인해 주세요.
              {isExample && <><br />다시 그린 예시예요. AI의 답은 미리 저장한 것이에요.</>}
            </p>
            {jejuCheck ? (
              <div className="mt-[10px] flex flex-col gap-[10px] lg:mt-6 lg:flex-row-reverse lg:gap-3">
                <Button onClick={onEdit}>금액 고치기</Button>
                <Button look="line" onClick={onConfirm}>가게 화면에서 봤어요, 맞아요</Button>
              </div>
            ) : (
              <div className="mt-[10px] flex gap-[10px] lg:mt-6 lg:gap-3">
                <Button look="line" icon="edit" onClick={onEdit} className="max-w-[143px] lg:max-w-[190px]">고치기</Button>
                <Button onClick={onConfirm} className="flex-1">맞아요</Button>
              </div>
            )}
          </div>
        </div>
      </div>
      {viewing && <PhotoViewer photos={photos} start={photoNo - 1} onClose={() => setViewing(false)} />}
    </main>
  )
}

/** 휴대폰에서는 물건 이름이 맨 위 줄에 있으므로 컴퓨터에서만 제목에 넣는다. */
const itemTitle = (name: string) => <span className="hidden lg:inline">{name} </span>
