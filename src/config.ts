// 자주 바꿀 글과 숫자를 모아 둔 곳.

export const SERVICE_NAME = '제주도는 별도'

/** 마지막 화면의 이름. '섬세한 영수증'으로 되돌리려면 여기만 바꾼다. */
export const RESULT_NAME = '결과'

/** 추가배송비 지원금(원). 2026년 기준이며 다른 곳에 숫자를 또 적지 않는다. */
export const SUBSIDY = 3000
export const SUBSIDY_NOTE = '2026년 기준, 지원 대상 택배, 예산이 남았을 때'

export const EXAMPLE_NOTE = '다시 그린 예시이고, AI의 답은 미리 저장한 것이에요.'

/** 백엔드 주소. 비어 있으면 웹과 같은 주소의 /api/read를 부른다. */
export const API_BASE: string = import.meta.env.VITE_API_BASE ?? ''
/** 개발할 때만 true. 배포용 빌드에서는 늘 꺼진다. */
export const USE_FAKE_API = import.meta.env.DEV && import.meta.env.VITE_FAKE_API === 'true'

/** 서버는 60초에 멈추고 프론트는 75초까지 기다린다. */
export const READ_TIMEOUT_MS = 75_000

export const MAX_NAME_LENGTH = 60
export const MAX_PHOTOS = 3
export const MAX_PHOTO_BYTES = 7 * 1024 * 1024
export const MAX_PHOTO_SIDE = 2576
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
