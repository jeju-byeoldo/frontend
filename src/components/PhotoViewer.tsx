import { useEffect, useRef, useState } from 'react'
import type { Photo } from '../types'
import Button from './Button'
import { PhotoLarge } from './PhotoView'

/** 사진을 눌렀을 때 화면 가득 보여 준다. */
export default function PhotoViewer({ photos, start, onClose }: { photos: Photo[]; start: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(start)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-label="올린 사진 크게 보기"
      className="m-0 h-dvh max-h-none w-full max-w-none bg-leaf p-4 text-cream lg:p-8"
    >
      <div className="mx-auto flex h-full max-w-[900px] flex-col gap-3">
        <p className="text-[17px] font-bold">올린 사진 {index + 1}번</p>
        {/* 긴 화면도 읽을 수 있게 폭에 맞추고 위아래로 움직인다. */}
        <div className="min-h-0 flex-1 overflow-auto rounded-[4px] bg-white">
          <div className="[&>img]:h-auto"><PhotoLarge photo={photos[index]} no={index + 1} /></div>
        </div>
        <div className="flex gap-[10px]">
          {photos.length > 1 && (
            <Button look="lineOnDark" onClick={() => setIndex((index + 1) % photos.length)}>다음 사진</Button>
          )}
          <Button look="lineOnDark" onClick={() => dialog.current?.close()}>닫기</Button>
        </div>
      </div>
    </dialog>
  )
}
