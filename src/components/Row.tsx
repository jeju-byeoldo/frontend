import type { ReactNode } from 'react'

interface Props {
  label: string
  value: string
  /** 아래에 작게 붙는 설명 */
  children?: ReactNode
  className?: string
}

/** 이름과 값을 양쪽에 둔 한 줄 */
export default function Row({ label, value, children, className = '' }: Props) {
  return (
    <div className={`border-t border-leaf py-3 ${className}`}>
      <div className="flex items-center justify-between gap-4 text-[17px] lg:text-[18px]">
        <span className="shrink-0">{label}</span>
        <span className="text-right font-semibold">{value}</span>
      </div>
      {children && <div className="text-[15px]">{children}</div>}
    </div>
  )
}
