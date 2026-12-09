import jsQR from 'jsqr';

/**
 * Decode a QR code from ImageData-like pixels ({ data: Uint8ClampedArray RGBA, width, height }).
 * In the UI: draw the uploaded image to a canvas, ctx.getImageData(...), pass it here,
 * then feed the returned string to checkInput() (upi:// -> UPI rules, http(s) -> URL rules).
 * @returns {string|null}
 */
export function decodeQr({ data, width, height }) {
  const res = jsQR(data, width, height, { inversionAttempts: 'attemptBoth' });
  return res ? res.data : null;
}
