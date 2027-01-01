import { useEffect, useState } from 'react'
import Button from '../components/Button'
import Header from '../components/Header'
import { PhotoThumb } from '../components/PhotoView'
import type { Photo } from '../types'

export default function Reading({ photos, onCancel }: { photos: Photo[]; onCancel: () => void }) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const started = Date.now()
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 500)
    return () => clearInterval(timer)
  }, [])

  return (
    <main className="flex min-h-dvh flex-col bg-leaf px-(--gutter) pt-6 pb-6 text-cream lg:pt-14">
      <Header onHome={onCancel} />
      <div className="flex flex-1 flex-col lg:my-auto lg:flex-none lg:flex-row lg:items-center lg:justify-between lg:gap-16">
        <div className="mt-[88px] lg:mt-0 lg:w-[760px] lg:shrink">
          <h1 tabIndex={-1} className="title text-[38px] leading-[1.28] lg:text-[clamp(48px,5vw,72px)]">
            사진 {photos.length}장에서<br />제주 추가금을<br />찾고 있어요
          </h1>
          {/* 얼마나 됐는지는 알 수 없어 퍼센트 대신 움직임만 보여 준다. */}
          <div aria-hidden className="relative mt-6 h-[6px] overflow-hidden bg-cream/35">
            <div className="absolute inset-y-0 w-[38%] animate-slide bg-coral" />
          </div>
          <p className="mt-6 lg:text-[20px]">{seconds}초 지났어요. 길면 1분쯤 걸려요.</p>
          <Button look="lineOnDark" onClick={onCancel} className="mt-7 hidden lg:flex lg:w-[190px]">취소</Button>
        </div>
        <div className="mt-6 flex gap-[10px] lg:mt-0 lg:w-[344px] lg:shrink-0 lg:flex-col lg:gap-5">
          {photos.map((photo, i) => (
            <PhotoThumb
              key={photo.id} photo={photo} no={i + 1}
              className={`h-[136px] w-[108px] lg:w-full ${photos.length > 2 ? 'lg:h-[190px]' : 'lg:h-[285px]'}`}
            />
          ))}
        </div>
      </div>
      <Button look="lineOnDark" onClick={onCancel} className="mt-6 lg:hidden">취소</Button>
    </main>
  )
}
