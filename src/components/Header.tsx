import type { ReactNode } from 'react'
import logo from '../assets/logo.svg'
import logoOnCoral from '../assets/logo-on-coral.svg'
import logoOnGreen from '../assets/logo-on-green.svg'
import { SERVICE_NAME } from '../config'

// 로고 파일을 고르는 곳. [휴대폰, 컴퓨터] 순서이고, 바탕색에 맞춘다.
const LOGOS = {
  cream: [logo, logo],
  green: [logoOnGreen, logoOnGreen],
  /** 예시 고르기: 컴퓨터에서만 왼쪽이 코랄 바탕이다. */
  coral: [logo, logoOnCoral],
}

interface Props {
  onHome: () => void
  /** 로고가 놓이는 바탕색 */
  on?: keyof typeof LOGOS
  /** 휴대폰에서만 로고 대신 보여 줄 글(물건 이름) */
  mobileTitle?: string
  children?: ReactNode
}

/** 위쪽 줄. 왼쪽은 로고(누르면 처음으로), 오른쪽은 children */
export default function Header({ onHome, on = 'cream', mobileTitle, children }: Props) {
  const [mobile, desktop] = LOGOS[on]
  return (
    <header className="flex min-h-7 items-center justify-between gap-4">
      <button type="button" onClick={onHome} className={`-my-2 shrink-0 py-2 ${mobileTitle ? 'hidden lg:block' : ''}`}>
        <picture>
          <source media="(width >= 64rem)" srcSet={desktop} />
          {/* 높이 28px이 글자 24px 크기다. 휴대폰은 글자 20px에 맞춘다. */}
          <img src={mobile} alt={SERVICE_NAME} width={169} height={28} className="h-[23.3px] w-auto lg:h-7" />
        </picture>
      </button>
      {mobileTitle && <p className="truncate font-bold lg:hidden">{mobileTitle}</p>}
      <div className="shrink-0 text-note">{children}</div>
    </header>
  )
}

export function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="-m-3 p-3 text-note hover:underline">
      닫기
    </button>
  )
}
