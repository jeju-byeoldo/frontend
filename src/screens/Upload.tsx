import { useRef, useState, type ChangeEvent } from 'react'
import Button from '../components/Button'
import Header, { CloseButton } from '../components/Header'
import { PhotoThumb } from '../components/PhotoView'
import PhotoViewer from '../components/PhotoViewer'
import { MAX_NAME_LENGTH, MAX_PHOTOS, PHOTO_TYPES } from '../config'
import { PhotoError, preparePhoto } from '../lib/photo'
import type { Photo } from '../types'

interface Props {
  onHome: () => void
  itemName: string
  onItemName: (name: string) => void
  photos: Photo[]
  onAdd: (photos: Photo[]) => void
  onRemove: (photo: Photo) => void
  onSubmit: () => void
}

export default function Upload({ onHome, itemName, onItemName, photos, onAdd, onRemove, onSubmit }: Props) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [working, setWorking] = useState(false)
  const [viewing, setViewing] = useState<number | null>(null)

  async function addFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])]
    e.target.value = '' // 같은 사진을 뺐다가 다시 고를 수 있게 비운다.
    if (files.length === 0) return

    const room = MAX_PHOTOS - photos.length
    const problems = new Set<string>()
    if (files.length > room) problems.add(`사진은 ${MAX_PHOTOS}장까지만 올릴 수 있어요.`)

    setWorking(true)
    const added: Photo[] = []
    for (const file of files.slice(0, room)) {
      try {
        added.push(await preparePhoto(file))
      } catch (err) {
        problems.add(err instanceof PhotoError ? err.message : '이 사진을 열 수 없어요. 다른 사진을 올려 주세요.')
      }
    }
    setWorking(false)
    setProblem([...problems].join(' ') || null)
    onAdd(added)
  }

  const hasLong = photos.some((p) => p.kind === 'file' && p.isLong)
  const ready = itemName.trim() !== '' && photos.length > 0 && !working

  return (
    <main className="flex min-h-dvh flex-col px-(--gutter) pt-6 pb-6 lg:pt-14">
      <Header onHome={onHome}><CloseButton onClick={onHome} /></Header>

      <form
        className="mt-8 flex flex-1 flex-col lg:mt-[72px] lg:grid lg:flex-none lg:grid-cols-[500px_1fr] lg:gap-x-[140px] max-xl:lg:grid-cols-[400px_1fr] max-xl:lg:gap-x-16"
        onSubmit={(e) => { e.preventDefault(); if (ready) onSubmit() }}
      >
        <div>
          <h1 tabIndex={-1} className="title text-[34px] leading-[1.25] lg:text-[60px]">가게 화면을<br />올려 주세요</h1>
          <label htmlFor="item-name" className="mt-3 block text-[16px] font-semibold lg:mt-6">살 물건 이름</label>
          <input
            id="item-name"
            value={itemName}
            onChange={(e) => onItemName(e.target.value)}
            maxLength={MAX_NAME_LENGTH}
            required
            autoComplete="off"
            placeholder="예: 원형 의자"
            aria-describedby="item-name-help"
            className="mt-[6px] h-[59px] w-full rounded-[4px] border-[1.5px] border-leaf bg-white px-4 text-[18px] font-semibold placeholder:font-normal placeholder:text-leaf/70"
          />
          <p id="item-name-help" className="mt-3 text-[15px]">색이나 크기마다 배송비가 다르면 함께 적어 주세요.</p>
        </div>

        <div className="mt-3 flex flex-1 flex-col lg:mt-0">
          <h2 className="text-[16px] font-semibold">가게 화면 (1~3장)</h2>
          <input ref={fileInput} type="file" accept={PHOTO_TYPES.join(',')} multiple hidden onChange={addFiles} />
          <ul className="mt-3 grid grid-cols-3 gap-[9px] lg:gap-4">
            {photos.map((photo, i) => (
              <li key={photo.id} className="text-center">
                <button type="button" onClick={() => setViewing(i)} aria-label={`${i + 1}번 사진 크게 보기`} className="block w-full">
                  <PhotoThumb photo={photo} no={i + 1} className="h-[136px] lg:h-[240px]" />
                </button>
                <button
                  type="button"
                  onClick={() => { setProblem(null); onRemove(photo) }}
                  aria-label={`${i + 1}번 사진 빼기`}
                  className="px-4 py-[6px] text-[15px] font-semibold underline underline-offset-4"
                >
                  빼기
                </button>
              </li>
            ))}
            {photos.length < MAX_PHOTOS && (
              <li>
                <button
                  type="button"
                  disabled={working}
                  onClick={() => fileInput.current?.click()}
                  className="h-[136px] w-full rounded-[2px] border-[1.5px] border-dashed border-leaf text-[16px] font-semibold hover:bg-leaf/10 lg:h-[240px]"
                >
                  {working ? '여는 중' : '사진 더하기'}
                </button>
              </li>
            )}
          </ul>

          <div aria-live="polite" className="mt-2 space-y-1 text-[16px]">
            {problem && <p className="font-bold">{problem}</p>}
            {hasLong && <p className="font-semibold">긴 화면은 글자가 작아져요. 배송 안내 부분만 잘라서 올려 주세요.</p>}
            {photos.length === MAX_PHOTOS && <p>3장을 다 올렸어요. 더 올리려면 하나를 빼 주세요.</p>}
          </div>
          <p className="mt-2 text-[16px]">가격과 배송 안내가 함께 보이면 좋아요.</p>

          <div className="mt-auto pt-6">
            <p className="text-[16px] font-bold">이름, 주소, 전화번호는 가리고 올려 주세요.</p>
            <p className="mt-2 text-[14px] lg:text-[15px]">
              올린 화면은 금액을 읽는 데만 쓰고 우리 서버에 저장하지 않습니다. 읽는 일은 Anthropic의 Claude가 하며,
              보낸 내용은 Anthropic이 보통 30일 안에 지웁니다.
            </p>
            <Button type="submit" disabled={!ready} className="mt-[10px] lg:mt-5">제주 추가금 찾기</Button>
          </div>
        </div>
      </form>
      {viewing !== null && photos[viewing] && (
        <PhotoViewer photos={photos} start={viewing} onClose={() => setViewing(null)} />
      )}
    </main>
  )
}
