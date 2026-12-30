/* Papan Juara: setiap skor ialah satu rekod sendiri, dan semua datanya ada dalam nama rekod.
   Jadi satu senarai sahaja sudah cukup untuk seluruh papan, dan dua hantaran serentak tak saling memadam.
   Kunci: h/<hari>/<markah>~<nama>~<bintang>~<tanda>  atau  m/<markah>~<nama>~0~<tanda> */
import { createHash } from 'node:crypto'
import { getStore } from '@netlify/blobs'

export const ATAS = 50
export const HAD = { h: 8000, m: 6500 } // lebih tinggi daripada yang mungkin dicapai dalam satu syif
// 'strong': tanpa ini senarai boleh ketinggalan hingga seminit, dan padam terlepas skor yang baru dihantar
export const stor = () => getStore({ name: 'papan-juara', consistency: 'strong' })
export const tanda = id => createHash('sha256').update('isi-penuh:' + id).digest('hex').slice(0, 12)
// sama seperti dayNum() dalam game; pemain di zon masa lain boleh beza sehari
export const hariSah = k => Number.isInteger(k) && Math.abs(k - (Math.floor(Date.now() / 864e5) - 20454)) <= 1
export const awalan = (b, k) => (b === 'h' ? `h/${String(k).padStart(4, '0')}/` : 'm/')
export const kunci = (b, k, e) => `${awalan(b, k)}${String(e.p).padStart(5, '0')}~${e.n.replace(/ /g, '_')}~${e.s}~${e.t}`

/* Untuk buang skor yang tak sesuai: masukkan tandanya (medan "t" dalam /api/papan) dan muat naik semula.
   Skor itu terus tersembunyi, dan dipadam bila ada hantaran berikutnya. Dua yang ini skor ujian. */
export const SEKAT = new Set(['1a9c339f9465', 'f13c5f29de3a'])

export async function baca(b, k) {
  const { blobs } = await stor().list({ prefix: awalan(b, k) })
  const semua = blobs.map(({ key }) => {
    const m = /(\d{5})~([A-Z0-9_]{2,10})~([0-3])~([0-9a-f]{12})$/.exec(key)
    return m && { key, p: +m[1], n: m[2].replace(/_/g, ' '), s: +m[3], t: m[4] }
  }).filter(Boolean)
  return semua.sort((a, c) => c.p - a.p || (a.t < c.t ? -1 : 1))
}

/* Satu tempat untuk setiap pemain, walaupun rekod lamanya belum habis dipadam */
export function papan(semua) {
  const ada = new Set()
  const L = semua.filter(e => !SEKAT.has(e.t) && !ada.has(e.t) && ada.add(e.t))
  return { atas: L.slice(0, ATAS).map(({ p, n, s, t }) => ({ p, n, s, t })), jumlah: L.length, markah: L.slice(ATAS, 1000).map(e => e.p) }
}

const DALAM = ['PUKIMAK', 'PUKIMA', 'PUKI', 'PANTAT', 'BUTOH', 'BABI', 'SUNDAL', 'JUBUR', 'KONTOL', 'KONEK', 'MEMEK', 'NGENTOT', 'BANGSAT', 'HARAMJADAH', 'LANCAU', 'LANJIAO', 'CIBAI', 'CHIBAI', 'FUCK', 'SHIT', 'BITCH', 'CUNT', 'NIGGER', 'NIGGA', 'FAGGOT', 'PENIS', 'VAGINA', 'PUSSY', 'PORN', 'WHORE', 'NAZI', 'HITLER', 'KELING', 'PARIAH']
const TEPAT = ['SIAL', 'BODOH', 'KOTE', 'TETEK', 'PELIR', 'LUCAH', 'SEX', 'SEKS', 'DICK', 'COCK', 'SLUT', 'RAPE', 'ROGOL', 'ANJING', 'PELACUR', 'BURIT', 'AMOI', 'FAG']
export function namaSah(n) {
  if (typeof n !== 'string' || !/^[A-Z0-9][A-Z0-9 ]{0,8}[A-Z0-9]$/.test(n) || / {2}/.test(n)) return false
  if (/\d{7}/.test(n.replace(/ /g, ''))) return false // nampak macam nombor telefon atau IC
  const huruf = n.replace(/[013457]/g, a => ({ 0: 'O', 1: 'I', 3: 'E', 4: 'A', 5: 'S', 7: 'T' })[a])
  const rapat = huruf.replace(/ /g, '')
  return !DALAM.some(w => rapat.includes(w)) && !TEPAT.some(w => rapat === w || huruf.split(' ').includes(w))
}
export const json = (d, status = 200, h = {}) => Response.json(d, { status, headers: { 'Cache-Control': 'no-store', ...h } })
