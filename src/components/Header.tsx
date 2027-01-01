import type { ReactNode } from 'react'
import { SERVICE_NAME } from '../config'

interface Props {
  onHome: () => void
  /** 휴대폰에서만 작품명 대신 보여 줄 글(물건 이름) */
  mobileTitle?: string
  children?: ReactNode
}

/** 위쪽 줄. 왼쪽은 작품명(누르면 처음으로), 오른쪽은 children */
export default function Header({ onHome, mobileTitle, children }: Props) {
  return (
    <header className="flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={onHome}
        className={`-my-2 py-2 text-[17px] font-bold whitespace-nowrap lg:text-[20px] ${mobileTitle ? 'hidden lg:block' : ''}`}
      >
        {SERVICE_NAME}
      </button>
      {mobileTitle && <p className="truncate text-[17px] font-bold lg:hidden">{mobileTitle}</p>}
      <div className="shrink-0 text-[15px] lg:text-[17px]">{children}</div>
    </header>
  )
}

export function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="-m-3 p-3 hover:underline">
      닫기
    </button>
  )
}
