import type { Photo } from '../types'

/** 작은 사진. 아래에 번호를 적는다. */
export function PhotoThumb({ photo, no, className = '' }: { photo: Photo; no: number; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[2px] bg-white text-left text-[13px] leading-tight text-leaf ${className}`}>
      {photo.kind === 'file' ? (
        <>
          <img src={photo.url} alt={`올린 사진 ${no}번`} className="size-full object-cover object-top" />
          <span className="absolute bottom-0 left-0 bg-white px-2 py-1">{no}번</span>
        </>
      ) : (
        <div className="flex h-full flex-col justify-between p-[10px]">
          <div>
            <p className="font-bold">{photo.title}</p>
            <div className="mt-2 h-[5px] w-4/5 bg-cream" />
            <div className="mt-2 h-[5px] w-3/5 bg-cream" />
          </div>
          <p>{no}번</p>
        </div>
      )}
    </div>
  )
}

/** 글자를 읽을 수 있는 큰 사진 */
export function PhotoLarge({ photo, no }: { photo: Photo; no: number }) {
  if (photo.kind === 'file') {
    return <img src={photo.url} alt={`올린 사진 ${no}번`} className="size-full object-contain object-top" />
  }
  return (
    <div className="p-6 text-left text-leaf lg:p-10">
      <p className="text-[22px] font-bold lg:text-[26px]">{photo.title}</p>
      <div className="mt-5 space-y-5">
        {photo.lines.map((line, i) =>
          typeof line === 'number' ? (
            <div key={i} className="h-[10px] bg-cream" style={{ width: `${line}%` }} />
          ) : (
            <p key={i} className="text-[18px] font-semibold lg:text-[21px]">{line}</p>
          ),
        )}
      </div>
    </div>
  )
}
