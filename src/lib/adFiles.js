import { AD_FILES_URL } from '../data/freeAds.js'

// Sends job photos and videos to the ad team's file store in Resin Rock Pro. It
// answers with a link, and the link is what travels with the sign-up. A photo is
// made smaller first; a video goes up in pieces that are joined at the other end.
const PIECE = 1_500_000
const MAX_PIECES = 40
export const MAX_VIDEO_BYTES = PIECE * MAX_PIECES
const LONG_SIDE = 1600
const TIMEOUT_MS = 60_000

export const newUploadId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => byte.toString(16).padStart(2, '0')).join('')

export function fileKind(file) {
  if (/^video\//.test(file.type) || /\.(mp4|mov|m4v|webm)$/i.test(file.name)) return 'video'
  if (/^image\//.test(file.type) || /\.(jpe?g|png|webp|heic)$/i.test(file.name)) return 'photo'
  return null
}

async function post(body, signal) {
  const controller = new AbortController()
  const stop = () => controller.abort()
  const timer = setTimeout(stop, TIMEOUT_MS)
  signal.addEventListener('abort', stop)
  try {
    const response = await fetch(AD_FILES_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
    const answer = await response.json().catch(() => null)
    if (response.ok && answer?.ok) return answer
    const error = new Error('refused')
    error.final = response.status >= 400 && response.status < 500 && response.status !== 429
    throw error
  } finally {
    clearTimeout(timer)
    signal.removeEventListener('abort', stop)
  }
}

// A dropped connection should not cost someone a long upload, so each part is tried three times.
async function send(body, signal) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await post(body, signal)
    } catch (error) {
      if (signal.aborted || error.final || attempt === 3) throw error
      await new Promise((resume) => setTimeout(resume, attempt * 800))
    }
  }
}

const base64 = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '')
    reader.onerror = () => reject(new Error('unreadable'))
    reader.readAsDataURL(blob)
  })

async function smaller(file) {
  const address = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = address
    // Such as an iPhone HEIC photo on a Windows computer: trying again would not help.
    await image.decode().catch(() => { throw new Error('unreadable') })
    const scale = Math.min(1, LONG_SIDE / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.naturalWidth * scale)
    canvas.height = Math.round(image.naturalHeight * scale)
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.85).split(',')[1]
  } finally {
    URL.revokeObjectURL(address)
  }
}

// Resolves to { name, url, type, size }. `video` tells two videos' pieces apart.
export async function uploadFile(file, { kind, uploadId, video, signal, onProgress }) {
  const name = file.name
  if (kind === 'photo') {
    onProgress(0.15)
    const data = await smaller(file)
    onProgress(0.4)
    const { url, type, size } = await send({ action: 'photo', upload_id: uploadId, name, data }, signal)
    return { name, url, type, size }
  }
  const count = Math.ceil(file.size / PIECE)
  const tokens = []
  for (let index = 0; index < count; index += 1) {
    const data = await base64(file.slice(index * PIECE, (index + 1) * PIECE))
    const { token } = await send({ action: 'video_chunk', upload_id: uploadId, video, index, data }, signal)
    tokens.push(token)
    onProgress((index + 1) / (count + 1))
  }
  const { url, type, size } = await send({ action: 'video_finish', upload_id: uploadId, video, tokens, name }, signal)
  return { name, url, type, size }
}
