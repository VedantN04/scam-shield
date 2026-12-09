// Browser-only: turn an uploaded image (File / Blob) into text via the engine's decodeQr().
// Shared by the TrustLens front end (window.TLB.qr) and the React Check page.
import { decodeQr } from '../checker/index.js'

const MAX_SIDE = 1200 // phone photos are huge; jsQR is faster and just as accurate on a downscaled copy

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('image-load-failed'))
    }
    img.src = url
  })
}

/** @returns {Promise<string|null>} decoded QR text, or null if no QR found. Rejects if the image can't load. */
export async function readQrFromFile(file) {
  const img = await loadImage(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight))
  const w = Math.max(1, Math.round(img.naturalWidth * scale))
  const h = Math.max(1, Math.round(img.naturalHeight * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.fillStyle = '#fff' // transparent PNGs decode as black otherwise
  ctx.fillRect(0, 0, w, h)
  ctx.drawImage(img, 0, 0, w, h)
  return decodeQr(ctx.getImageData(0, 0, w, h))
}
