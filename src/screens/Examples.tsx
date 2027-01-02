import Header, { CloseButton } from '../components/Header'
import { EXAMPLE_NOTE } from '../config'
import { EXAMPLES, type Example } from '../examples'

interface Props {
  onHome: () => void
  onPick: (example: Example) => void
}

export default function Examples({ onHome, onPick }: Props) {
  return (
    <main className="min-h-dvh lg:grid lg:grid-cols-[calc(50vw-64px)_1fr]">
      <div className="px-(--gutter) pt-6 lg:bg-coral lg:pt-14 lg:pr-10">
        <Header onHome={onHome} on="coral">
          <span className="lg:hidden"><CloseButton onClick={onHome} /></span>
        </Header>
        <h1 tabIndex={-1} className="title mt-12 text-title-2 lg:mt-[190px]">
          어떤 예시를<br />볼까요?
        </h1>
      </div>

      <div className="px-(--gutter) pt-7 pb-6 lg:pt-14 lg:pl-20">
        <div className="hidden text-right lg:block"><CloseButton onClick={onHome} /></div>
        <ul className="border-b border-leaf lg:mt-[130px]">
          {EXAMPLES.map((example) => (
            <li key={example.name} className="border-t border-leaf">
              <button
                type="button"
                onClick={() => onPick(example)}
                className="group flex w-full items-center justify-between gap-4 py-4 text-left lg:py-7"
              >
                <span>
                  <span className="block text-item font-bold">{example.name}</span>
                  <span className="mt-1 block text-note lg:text-body">{example.summary}</span>
                </span>
                <span className="shrink-0 font-semibold underline underline-offset-4 group-hover:decoration-2">보기</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-7 text-note">{EXAMPLE_NOTE}</p>
      </div>
    </main>
  )
}
