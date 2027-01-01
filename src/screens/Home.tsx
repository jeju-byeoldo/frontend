import Button from '../components/Button'
import Header from '../components/Header'

interface Props {
  onHome: () => void
  onUpload: () => void
  onExamples: () => void
}

export default function Home({ onHome, onUpload, onExamples }: Props) {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden px-(--gutter) pt-6 pb-6 lg:pt-14">
      <div
        aria-hidden
        className="absolute top-[299px] left-[calc(50vw-6px)] size-[300px] rounded-full bg-coral lg:top-[149px] lg:left-[calc(50vw+139px)] lg:size-[760px]"
      />
      <Header onHome={onHome}>
        <span className="relative hidden lg:inline">제주시로 받을 때 기준이에요</span>
      </Header>

      <div className="relative flex flex-1 flex-col lg:my-auto lg:flex-none lg:pb-10">
        <h1 tabIndex={-1} className="title mt-9 text-[46px] leading-[1.2] lg:mt-0 lg:text-[clamp(60px,6.4vw,92px)] lg:leading-[1.18]">
          제주 배송비,<br />얼마 더 내나요?
        </h1>
        <p className="mt-4 lg:mt-6 lg:text-[20px]">
          가게 화면을 올리면 AI가 제주 추가금을 <br className="lg:hidden" />찾아요. <br className="hidden lg:inline" />
          맞는지 확인하고 주문하세요.
        </p>
        <div className="mt-auto flex flex-col gap-[10px] pt-10 lg:mt-0 lg:flex-row lg:gap-3">
          <Button icon="upload" onClick={onUpload} className="lg:w-[240px]">화면 올리기</Button>
          <Button look="line" onClick={onExamples} className="lg:w-[240px]">예시로 해 보기</Button>
          <p className="text-center text-[15px] lg:hidden">제주시로 받을 때 기준이에요</p>
        </div>
      </div>
    </main>
  )
}
