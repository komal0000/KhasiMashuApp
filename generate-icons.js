// Generates simple PNG icons for the PWA using only Node.js built-ins
import { createWriteStream } from 'fs'
import { deflateSync } from 'zlib'
import { mkdirSync } from 'fs'

function crc32(buf) {
  const table = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1)
    table[i] = c
  }
  let crc = 0xFFFFFFFF
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8)
  return (crc ^ 0xFFFFFFFF) >>> 0
}

function makeChunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii')
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const crcData = Buffer.concat([typeBytes, data])
  const crcVal = Buffer.alloc(4)
  crcVal.writeUInt32BE(crc32(crcData))
  return Buffer.concat([len, typeBytes, data, crcVal])
}

function makePNG(size, r, g, b) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

  // IHDR
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8   // bit depth
  ihdr[9] = 2   // color type RGB
  ihdr[10] = 0  // compression
  ihdr[11] = 0  // filter
  ihdr[12] = 0  // interlace

  // Raw image data: filter byte (0) + RGB per pixel
  const scanline = size * 3 + 1
  const raw = Buffer.alloc(size * scanline)
  for (let y = 0; y < size; y++) {
    const off = y * scanline
    raw[off] = 0 // filter none
    // Draw a circle with gradient
    for (let x = 0; x < size; x++) {
      const px = off + 1 + x * 3
      const cx = x - size / 2
      const cy = y - size / 2
      const dist = Math.sqrt(cx * cx + cy * cy)
      const radius = size * 0.48

      if (dist <= radius) {
        // Inner lighter area
        const factor = 1 - dist / radius * 0.3
        raw[px] = Math.min(255, Math.round(r * factor))
        raw[px + 1] = Math.min(255, Math.round(g * factor))
        raw[px + 2] = Math.min(255, Math.round(b * factor))
      } else {
        // Outside circle - cream background
        raw[px] = 255
        raw[px + 1] = 248
        raw[px + 2] = 240
      }
    }
  }

  const idat = makeChunk('IDAT', deflateSync(raw))
  const iend = makeChunk('IEND', Buffer.alloc(0))

  return Buffer.concat([signature, makeChunk('IHDR', ihdr), idat, iend])
}

mkdirSync('public/icons', { recursive: true })

// Dark red color: #c0392b = rgb(192, 57, 43)
const png192 = makePNG(192, 192, 57, 43)
const png512 = makePNG(512, 192, 57, 43)

import { writeFileSync } from 'fs'
writeFileSync('public/icons/icon-192.png', png192)
writeFileSync('public/icons/icon-512.png', png512)

console.log('✅ Icons generated: public/icons/icon-192.png and icon-512.png')
