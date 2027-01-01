import { useState, type ReactNode } from 'react'
import Button from '../components/Button'
import Header, { CloseButton } from '../components/Header'
import PhotoPanel from '../components/PhotoPanel'
import { canSubmit, toForm, type EditForm } from '../lib/calc'
import { comma, parseWon } from '../lib/format'
import type { Photo, ReadResult } from '../types'

interface Props {
  onHome: () => void
  onClose: () => void
  photos: Photo[]
  /** 처음에 채워 둘 값 */
  start: ReadResult
  /** 금액을 적으러 왔으면 '금액' 칸을 먼저 연다 */
  startWithAmount: boolean
  onDone: (form: EditForm) => void
}

export default function Edit({ onHome, onClose, photos, start, startWithAmount, onDone }: Props) {
  const [form, setForm] = useState<EditForm>(() => {
    const first = toForm(start)
    return startWithAmount ? { ...first, jejuStatus: 'amount' } : first
  })
  const set = (patch: Partial<EditForm>) => setForm((f) => ({ ...f, ...patch }))
  const photoNo = start.jeju_extra.image_no ?? 1

  return (
    <main className="min-h-dvh px-(--gutter) pt-6 pb-6 lg:pt-14">
      <Header onHome={onHome}><CloseButton onClick={onClose} /></Header>

      <div className="mt-7 lg:mt-10 lg:grid lg:grid-cols-[560fr_608fr] lg:gap-20 max-xl:lg:gap-10">
        <PhotoPanel photos={photos} no={photoNo} />

        <form
          className="flex flex-col gap-[14px] lg:gap-[18px]"
          onSubmit={(e) => { e.preventDefault(); if (canSubmit(form)) onDone(form) }}
        >
          <h1 tabIndex={-1} className="title text-[28px] leading-[1.25] lg:text-[36px]">가게 화면대로 고쳐 주세요</h1>

          <Choices
            legend="제주 추가금"
            value={form.jejuStatus}
            options={[['amount', '금액'], ['zero', '0원'], ['rate', '비율'], ['not_written', '안 적힘']]}
            onPick={(jejuStatus) => set({ jejuStatus })}
          />
          {form.jejuStatus === 'amount' && (
            <WonInput label="제주 추가금 금액" hideLabel value={form.jejuAmount} onChange={(jejuAmount) => set({ jejuAmount })} />
          )}
          {form.jejuStatus === 'rate' && (
            <Box>
              <input
                aria-label="제주 추가금 비율"
                value={form.rateText}
                onChange={(e) => set({ rateText: e.target.value })}
                maxLength={40}
                placeholder="예: 소비자가의 약 4%"
                className="w-full min-w-0 bg-transparent font-semibold outline-none placeholder:font-normal placeholder:text-leaf/70"
              />
            </Box>
          )}

          <div className="grid grid-cols-2 gap-x-[10px] gap-y-[14px] lg:grid-cols-3 lg:gap-x-4">
            <div className="col-span-2 lg:col-span-1">
              <WonInput label="물건값 (1개)" value={form.itemPrice} onChange={(itemPrice) => set({ itemPrice })} />
            </div>
            <WonInput label="기본 배송비" value={form.baseAmount} onChange={(baseAmount) => set({ baseAmount })} />
            <WonInput label="무료 조건" unit="원 이상" value={form.freeOver} onChange={(freeOver) => set({ freeOver })} />
          </div>

          <div>
            <Choices
              legend="내는 방법"
              value={form.payStatus}
              options={[['auto', '함께 결제'], ['separate', '따로 결제'], ['not_written', '안 적힘']]}
              onPick={(payStatus) => set({ payStatus })}
            />
            {form.payStatus === 'depends' && <p className="mt-2 text-[16px]">가게 안내: {start.pay_method.detail ?? '경우마다 다름'}</p>}
          </div>

          <WonInput
            label="시공비, 설치비" placeholder="없으면 비워 두세요"
            value={form.installAmount} onChange={(installAmount) => set({ installAmount })}
          />

          <Button type="submit" disabled={!canSubmit(form)} className="mt-4 lg:mt-0">다 고쳤어요</Button>
        </form>
      </div>
    </main>
  )
}

function Box({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-[58px] items-center gap-2 rounded-[4px] border-[1.5px] border-leaf bg-white px-4 text-[18px] focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-coral">
      {children}
    </div>
  )
}

interface WonInputProps {
  label: string
  hideLabel?: boolean
  unit?: string
  placeholder?: string
  value: number | null
  onChange: (value: number | null) => void
}

function WonInput({ label, hideLabel, unit = '원', placeholder, value, onChange }: WonInputProps) {
  return (
    <label className="block">
      <span className={hideLabel ? 'sr-only' : 'mb-[6px] block text-[16px] font-semibold'}>{label}</span>
      <Box>
        <input
          inputMode="numeric"
          autoComplete="off"
          value={value === null ? '' : comma(value)}
          onChange={(e) => onChange(parseWon(e.target.value))}
          placeholder={placeholder}
          className="w-full min-w-0 bg-transparent font-semibold outline-none placeholder:font-normal placeholder:text-leaf/70"
        />
        {(!placeholder || value !== null) && <span className="shrink-0">{unit}</span>}
      </Box>
    </label>
  )
}

interface ChoicesProps<T extends string> {
  legend: string
  value: string
  options: [T, string][]
  onPick: (value: T) => void
}

function Choices<T extends string>({ legend, value, options, onPick }: ChoicesProps<T>) {
  return (
    <fieldset>
      <legend className="mb-[6px] text-[16px] font-semibold">{legend}</legend>
      <div className="flex gap-2">
        {options.map(([key, text]) => (
          <button
            key={key}
            type="button"
            aria-pressed={value === key}
            onClick={() => onPick(key)}
            className={`h-[54px] flex-1 rounded-[4px] border-[1.5px] border-leaf px-1 text-[16px] font-semibold ${value === key ? 'bg-leaf text-cream' : 'hover:bg-leaf/10'}`}
          >
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
