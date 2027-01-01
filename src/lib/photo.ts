import { MAX_PHOTO_BYTES, MAX_PHOTO_SIDE, PHOTO_TYPES } from '../config'
import type { Photo } from '../types'

export class PhotoError extends Error {}

/** 긴 쪽을 줄이고 JPEG로 바꾼다. 못 쓰는 사진이면 PhotoError를 낸다. */
export async function preparePhoto(file: File): Promise<Photo> {
  if (!PHOTO_TYPES.includes(file.type)) {
    throw new PhotoError('JPG, PNG, WebP 사진만 올릴 수 있어요.')
  }
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) throw new PhotoError('이 사진을 열 수 없어요. 다른 사진을 올려 주세요.')

  const isLong = bitmap.height > bitmap.width * 3
  const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  }
  bitmap.close()

  const blob = ctx && (await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.9)))
  if (!blob) throw new PhotoError('이 사진을 열 수 없어요. 다른 사진을 올려 주세요.')
  if (blob.size > MAX_PHOTO_BYTES) {
    throw new PhotoError('사진이 너무 커요. 필요한 부분만 잘라서 다시 올려 주세요.')
  }
  const url = URL.createObjectURL(blob)
  return { kind: 'file', id: url, url, blob, isLong }
}

export function releasePhoto(photo: Photo) {
  if (photo.kind === 'file') URL.revokeObjectURL(photo.url)
}
