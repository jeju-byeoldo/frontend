import Button from '../components/Button'
import CopyButton from '../components/CopyButton'
import Header from '../components/Header'
import { EXAMPLE_NOTE } from '../config'
import { question } from '../lib/calc'
import { won } from '../lib/format'
import type { Photo, ReadResult } from '../types'

interface Props {
  onHome: () => void
  result: ReadResult
  photos: Photo[]
  isExample: boolean
  onMorePhotos: () => void
  onOtherExample: () => void
  onEdit: () => void
}

const DEFAULT_PLACES = ['배송 안내', '자주 묻는 질문', '가게가 따로 파는 ‘추가 배송료’ 상품']

/** 금액이 없을 때. 이 화면에는 '0원'이 나오면 안 되고 결과로 가는 단추도 두지 않는다. */
export default function Missing({ onHome, result, photos, isExample, onMorePhotos, onOtherExample, onEdit }: Props) {
  const ask = question(result)!
  const places = result.need_more.length > 0 ? result.need_more : DEFAULT_PLACES
  const install = result.install_fee.amount
  // 기본 배송비 문구를 그대로 되풀이한 말(예: 0원 (조건부배송))은 제주 추가금이 0원인 것처럼 보여서 뺀다.
  const notes = result.notes.filter((note) => !result.base_fee.quote?.includes(note))

  return (
    <main className="flex min-h-dvh flex-col px-(--gutter) pt-6 pb-6 lg:pt-14">
      <Header onHome={onHome}>{isExample ? '예시' : `올린 사진 ${photos.length}장`}</Header>

      <div className="mt-8 flex flex-1 flex-col lg:mt-[120px] lg:grid lg:flex-none lg:grid-cols-[560fr_608fr] lg:gap-20 max-xl:lg:gap-10">
        <div>
          <h1 tabIndex={-1} className="title text-title-2">
            화면에 제주 추가금이<br />안 적혀 있어요
          </h1>
          <p className="mt-4">추가금이 없다는 뜻은 아니에요. 주문하기 전에 더 확인해 주세요.</p>
          {install !== null && (
            <p className="mt-3 font-semibold">시공비 {won(install)}이 적혀 있어요. 제주 추가금과 다른 돈이에요.</p>
          )}
          {notes.map((note) => <p key={note} className="mt-3">{note}</p>)}
        </div>

        <div className="mt-6 flex flex-1 flex-col lg:mt-0">
          <h2 className="font-bold">여기를 더 봐 주세요</h2>
          <ul className="mt-2 border-b border-leaf">
            {places.map((place) => <li key={place} className="border-t border-leaf py-[11px]">{place}</li>)}
          </ul>
          <h2 className="mt-7 font-bold">판매자에게 물어보세요</h2>
          <p className="mt-1">“{ask}”</p>

          <div className="mt-auto pt-6">
            {isExample && <p className="mb-[10px] text-note lg:mb-5">{EXAMPLE_NOTE}</p>}
            <div className="flex flex-col gap-[10px] lg:flex-row-reverse lg:gap-3">
              {isExample
                ? <Button onClick={onOtherExample}>다른 예시 보기</Button>
                : <Button icon="upload" onClick={onMorePhotos}>사진 더 올리기</Button>}
              <CopyButton text={ask} look="line" />
            </div>
            <Button look="line" onClick={onEdit} className="mt-[10px] lg:mt-4">금액을 알아요, 직접 적기</Button>
          </div>
        </div>
      </div>
    </main>
  )
}
