import { useState } from 'react'
import type { Photo } from '../types'
import { PhotoLarge } from './PhotoView'
import PhotoViewer from './PhotoViewer'

/** 컴퓨터 화면 왼쪽에 두는 큰 사진. 누르면 더 크게 보인다. */
export default function PhotoPanel({ photos, no }: { photos: Photo[]; no: number }) {
  const [open, setOpen] = useState(false)
  const photo = photos[no - 1]
  if (!photo) return null
  return (
    <div className="hidden lg:block">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`올린 사진 ${no}번 크게 보기`}
        className="flex h-[676px] w-full flex-col overflow-hidden rounded-[4px] bg-white"
      >
        <PhotoLarge photo={photo} no={no} />
      </button>
      <p className="mt-3 text-note">올린 사진 {no}번</p>
      {open && <PhotoViewer photos={photos} start={no - 1} onClose={() => setOpen(false)} />}
    </div>
  )
}
