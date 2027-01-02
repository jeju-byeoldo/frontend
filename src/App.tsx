import { useCallback, useEffect, useRef, useState } from 'react'
import { RESULT_NAME, SERVICE_NAME } from './config'
import type { Example } from './examples'
import { readPhotos } from './lib/api'
import { applyForm, type EditForm } from './lib/calc'
import { releasePhoto } from './lib/photo'
import Confirm from './screens/Confirm'
import Edit from './screens/Edit'
import Examples from './screens/Examples'
import Failure from './screens/Failure'
import Home from './screens/Home'
import Missing from './screens/Missing'
import Reading from './screens/Reading'
import Result from './screens/Result'
import Upload from './screens/Upload'
import type { Confirmed, FailAnswer, OkAnswer, Photo } from './types'

type Screen = 'home' | 'examples' | 'upload' | 'reading' | 'confirm' | 'edit' | 'result' | 'missing' | 'failure'

const TITLES: Record<Screen, string | null> = {
  home: null, examples: '예시 고르기', upload: '올리기', reading: '읽는 중', confirm: '확인',
  edit: '고치기', result: RESULT_NAME, missing: '금액 없음', failure: '실패',
}

/** 지금 보고 있는 물건 하나 */
interface Case {
  itemName: string
  photos: Photo[]
  isExample: boolean
  answer: OkAnswer
  confirmed: Confirmed | null
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  // 올리기 화면에 적은 것. 취소하거나 실패해도 남긴다.
  const [itemName, setItemName] = useState('')
  const [photos, setPhotos] = useState<Photo[]>([])
  const [current, setCurrent] = useState<Case | null>(null)
  const [failure, setFailure] = useState<FailAnswer | null>(null)
  /** 마지막 답이 사진을 읽지 않은 연습용 답인지 */
  const [isPractice, setIsPractice] = useState(false)
  const request = useRef<AbortController | null>(null)

  /** 화면을 옮긴다. 휴대폰의 뒤로 가기가 앞 화면으로 가도록 기록도 남긴다. */
  const go = useCallback((next: Screen, replace = false) => {
    if (replace) history.replaceState({ screen: next }, '')
    else history.pushState({ screen: next }, '')
    setScreen(next)
  }, [])

  useEffect(() => {
    history.replaceState({ screen: 'home' }, '') // 새로 고치면 첫 화면부터
    const onBack = (e: PopStateEvent) => {
      request.current?.abort()
      const to = (e.state as { screen?: Screen } | null)?.screen ?? 'home'
      setScreen(to === 'reading' ? 'upload' : to)
    }
    addEventListener('popstate', onBack)
    return () => removeEventListener('popstate', onBack)
  }, [])

  // 값이 없는 화면으로 돌아오면 첫 화면을 보여 준다.
  const shown: Screen =
    (['confirm', 'edit', 'missing'].includes(screen) && !current) ||
    (screen === 'result' && !current?.confirmed) ||
    (screen === 'failure' && !failure)
      ? 'home'
      : screen

  // 화면이 바뀔 때만 제목으로 초점을 옮긴다. 화면을 읽어 주는 기능이 새 제목부터 읽는다.
  const last = useRef(shown)
  useEffect(() => {
    document.title = TITLES[shown] ? `${TITLES[shown]} - ${SERVICE_NAME}` : SERVICE_NAME
    if (last.current === shown) return
    last.current = shown
    scrollTo(0, 0)
    document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }, [shown])

  /** 처음으로. 다음 물건을 위해 올린 것과 결과를 지운다. */
  function goHome() {
    request.current?.abort()
    photos.forEach(releasePhoto)
    setPhotos([])
    setItemName('')
    setCurrent(null)
    setFailure(null)
    go('home')
  }

  function showAnswer(next: Omit<Case, 'confirmed'>, replace: boolean) {
    setCurrent({ ...next, confirmed: null })
    go(next.answer.result.jeju_extra.status === 'not_written' ? 'missing' : 'confirm', replace)
  }

  async function read(replace = false) {
    const controller = new AbortController()
    request.current = controller
    go('reading', replace)
    const blobs = photos.flatMap((p) => (p.kind === 'file' ? [p.blob] : []))
    const reply = await readPhotos(itemName, blobs, controller.signal)
    if (!reply || controller.signal.aborted) return
    const { answer } = reply
    setIsPractice(reply.isPractice)
    if (answer.ok) {
      showAnswer({ itemName: itemName.trim(), photos, isExample: false, answer }, true)
    } else {
      setFailure(answer)
      go('failure', true)
    }
  }

  function cancelRead() {
    request.current?.abort()
    go('upload', true)
  }

  function pickExample(example: Example) {
    showAnswer({ itemName: example.name, photos: example.photos, isExample: true, answer: example.answer }, false)
  }

  function confirmAsIs() {
    if (!current) return
    setCurrent({ ...current, confirmed: { result: current.answer.result, edited: [] } })
    go('result')
  }

  function finishEdit(form: EditForm) {
    if (!current) return
    const confirmed = applyForm(current.answer.result, form)
    setCurrent({ ...current, confirmed })
    go(confirmed.result.jeju_extra.status === 'not_written' ? 'missing' : 'result', true)
  }

  const values = current?.confirmed?.result ?? current?.answer.result
  const editStart = values && {
    ...values,
    // 사진은 AI가 찾은 번호의 것을 계속 보여 준다.
    jeju_extra: { ...values.jeju_extra, image_no: current!.answer.result.jeju_extra.image_no },
    pay_method: { ...values.pay_method, detail: current!.answer.result.pay_method.detail },
  }

  const practiceShown = isPractice && (shown === 'failure' || (!current?.isExample && ['confirm', 'edit', 'result', 'missing'].includes(shown)))

  return (
    <>
      {practiceShown && (
        <p role="status" className="sticky top-0 z-10 border-b border-cream bg-leaf px-3 py-1 text-center text-note font-semibold text-cream">
          연습용 답이에요. 올린 사진을 읽지 않았어요.
        </p>
      )}
      {shown === 'home' && <Home onHome={goHome} onUpload={() => go('upload')} onExamples={() => go('examples')} />}
      {shown === 'examples' && <Examples onHome={goHome} onPick={pickExample} />}
      {shown === 'upload' && (
        <Upload
          onHome={goHome}
          itemName={itemName} onItemName={setItemName}
          photos={photos}
          onAdd={(added) => setPhotos((old) => [...old, ...added])}
          onRemove={(photo) => { releasePhoto(photo); setPhotos((old) => old.filter((p) => p.id !== photo.id)) }}
          onSubmit={() => read()}
        />
      )}
      {shown === 'reading' && <Reading photos={photos} onCancel={cancelRead} />}
      {shown === 'confirm' && current && (
        <Confirm onHome={goHome} {...current} onEdit={() => go('edit')} onConfirm={confirmAsIs} />
      )}
      {shown === 'edit' && current && editStart && (
        <Edit
          onHome={goHome} onClose={() => history.back()}
          photos={current.photos} start={editStart}
          startWithAmount={editStart.jeju_extra.status === 'not_written' || current.confirmed?.result.jeju_extra.status === 'rate'}
          onDone={finishEdit}
        />
      )}
      {shown === 'result' && current?.confirmed && (
        <Result
          onHome={goHome} itemName={current.itemName} confirmed={current.confirmed}
          isExample={current.isExample} onEdit={() => go('edit')}
        />
      )}
      {shown === 'missing' && current && values && (
        <Missing
          onHome={goHome} result={values} photos={current.photos} isExample={current.isExample}
          onMorePhotos={() => go('upload')} onOtherExample={() => go('examples')} onEdit={() => go('edit')}
        />
      )}
      {shown === 'failure' && failure && (
        <Failure
          onHome={goHome} failure={failure} photos={photos}
          onPhotos={() => go('upload', true)} onRetry={() => read(true)} onExamples={() => go('examples')}
        />
      )}
    </>
  )
}
