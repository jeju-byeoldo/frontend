import { useState } from 'react'
import { copyText } from '../lib/copy'
import Button from './Button'

export default function CopyButton({ text, look }: { text: string; look: 'main' | 'line' }) {
  const [state, setState] = useState<'ready' | 'done' | 'failed'>('ready')
  const label = { ready: '물어볼 문장 복사', done: '복사했어요', failed: '문장을 길게 눌러 복사해 주세요' }[state]
  return (
    <Button look={look} icon="copy" onClick={async () => setState((await copyText(text)) ? 'done' : 'failed')}>
      <span aria-live="polite">{label}</span>
    </Button>
  )
}
