import type { ButtonHTMLAttributes } from 'react'

// 아이콘은 Iconify의 Carbon만, 이 세 단추에만 쓴다.
const ICONS = {
  upload: 'icon-[carbon--upload]',
  edit: 'icon-[carbon--edit]',
  copy: 'icon-[carbon--copy]',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** main 초록 단추, line 테두리 단추, lineOnDark 초록 바탕 위의 테두리 단추 */
  look?: 'main' | 'line' | 'lineOnDark'
  icon?: keyof typeof ICONS
}

const LOOKS = {
  main: 'border-leaf bg-leaf text-cream enabled:hover:bg-leaf/90',
  line: 'border-leaf bg-cream text-leaf enabled:hover:bg-leaf/10',
  lineOnDark: 'border-cream bg-leaf text-cream enabled:hover:bg-cream/10',
}

export default function Button({ look = 'main', icon, className = '', children, ...rest }: Props) {
  return (
    <button
      type="button"
      className={`flex h-[58px] w-full items-center justify-center gap-2 rounded-[4px] border-[1.5px] px-3 text-[18px] leading-tight font-bold transition-colors disabled:opacity-45 ${LOOKS[look]} ${className}`}
      {...rest}
    >
      {icon && <span aria-hidden className={`${ICONS[icon]} size-5 shrink-0`} />}
      {children}
    </button>
  )
}
