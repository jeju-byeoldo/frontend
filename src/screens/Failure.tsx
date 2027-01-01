import Button from '../components/Button'
import Header, { CloseButton } from '../components/Header'
import { PhotoLarge } from '../components/PhotoView'
import type { FailAnswer, FailCode, Photo } from '../types'

interface Props {
  onHome: () => void
  failure: FailAnswer
  photos: Photo[]
  onPhotos: () => void
  onRetry: () => void
  onExamples: () => void
}

const TITLES: Record<FailCode, [string, string]> = {
  UNREADABLE: ['사진을 읽기', '어려워요'],
  TOO_LARGE: ['사진이', '너무 커요'],
  BAD_REQUEST: ['올린 내용을', '확인해 주세요'],
  TIMEOUT: ['시간이 너무', '오래 걸렸어요'],
  LIMIT: ['지금은 더', '읽을 수 없어요'],
  AI_FAILED: ['AI가 답을', '주지 못했어요'],
  NETWORK: ['연결이', '안 돼요'],
}

export default function Failure({ onHome, failure, photos, onPhotos, onRetry, onExamples }: Props) {
  const { code, message } = failure
  const [line1, line2] = TITLES[code]

  const main = {
    UNREADABLE: <Button icon="upload" onClick={onPhotos}>사진 바꾸기</Button>,
    TOO_LARGE: <Button icon="upload" onClick={onPhotos}>사진 바꾸기</Button>,
    BAD_REQUEST: <Button icon="upload" onClick={onPhotos}>다시 올리기</Button>,
    TIMEOUT: <Button onClick={onRetry}>다시 하기</Button>,
    AI_FAILED: <Button onClick={onRetry}>다시 하기</Button>,
    NETWORK: <Button onClick={onRetry}>다시 하기</Button>,
    LIMIT: <Button onClick={onExamples}>예시 보기</Button>,
  }[code]

  return (
    <main className="flex min-h-dvh flex-col px-(--gutter) pt-6 pb-6 lg:pt-14">
      <Header onHome={onHome}><CloseButton onClick={onPhotos} /></Header>
      <div className="flex flex-1 flex-col lg:mt-[76px] lg:flex-none lg:flex-row lg:justify-between lg:gap-16">
        <div className="flex flex-1 flex-col lg:mt-[84px] lg:max-w-[640px] lg:flex-initial">
          <h1 tabIndex={-1} className="title mt-[92px] text-[38px] leading-[1.28] lg:mt-0 lg:text-[clamp(48px,5vw,72px)]">
            {line1}<br />{line2}
          </h1>
          <p className="mt-4 lg:mt-6 lg:text-[20px]">{message}</p>
          <div className="mt-auto flex flex-col gap-[10px] pt-6 lg:mt-0 lg:flex-row-reverse lg:gap-3">
            {main}
            {code === 'LIMIT'
              ? <Button look="line" onClick={onHome}>처음으로</Button>
              : <Button look="line" onClick={onExamples}>예시 보기</Button>}
          </div>
        </div>
        {photos[0] && (
          <div className="hidden h-[560px] w-[440px] shrink-0 overflow-hidden rounded-[4px] bg-white lg:block">
            <div className={`size-full ${code === 'UNREADABLE' ? 'blur-[4px]' : ''}`}><PhotoLarge photo={photos[0]} no={1} /></div>
          </div>
        )}
      </div>
    </main>
  )
}
