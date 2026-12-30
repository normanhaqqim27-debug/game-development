/* POST /api/hantar {b,k,n,p,s,id} : hantar skor. {id,padam:1,k} : pemain padam skornya sendiri. */
import { stor, tanda, baca, papan, hariSah, kunci, awalan, namaSah, json, HAD, SEKAT } from '../lib/papan.mjs'

export default async req => {
  if (!/^application\/json/.test(req.headers.get('content-type') || '')) return json({ ralat: 'bentuk' }, 415)
  let d
  try {
    const t = await req.text()
    if (t.length > 400) throw 0
    d = JSON.parse(t)
  } catch { return json({ ralat: 'bentuk' }, 400) }
  if (!d || typeof d.id !== 'string' || !/^[0-9a-f]{32}$/.test(d.id)) return json({ ralat: 'bentuk' }, 400)
  const t = tanda(d.id), S = stor()
  const buang = L => Promise.all(L.map(e => S.delete(e.key)))
  try {
    if (d.padam) {
      const L = await baca('m')
      if (hariSah(d.k)) L.push(...await baca('h', d.k))
      await buang(L.filter(e => e.t === t))
      return json({ ok: 1 })
    }
    const { b, n, p } = d, k = b === 'h' ? d.k : 0, s = b === 'h' ? d.s : 0
    if ((b !== 'h' && b !== 'm') || (b === 'h' && !hariSah(k)) || !Number.isInteger(p) || p < 1 || p > HAD[b] || ![0, 1, 2, 3].includes(s)) return json({ ralat: 'skor' }, 400)
    if (!namaSah(n)) return json({ ralat: 'nama' }, 400)
    const semua = await baca(b, k), lama = semua.filter(e => e.t === t)
    const e = lama[0] && lama[0].p > p ? { p: lama[0].p, s: lama[0].s, n, t } : { p, s, n, t }
    const key = kunci(b, k, e)
    if (!lama.some(x => x.key === key)) await S.set(key, '1')
    await buang(semua.filter(x => SEKAT.has(x.t) || (x.t === t && x.key !== key)))
    if (b === 'h' && !semua.length) { // skor pertama hari ini: kemas papan hari-hari lama
      const { blobs } = await S.list({ prefix: 'h/' })
      await buang(blobs.filter(x => x.key < awalan('h', k - 2)).slice(0, 200))
    }
    const L = [...semua.filter(x => x.t !== t), { ...e, key }].sort((a, c) => c.p - a.p || (a.t < c.t ? -1 : 1))
    return json({ t, p: e.p, papan: papan(L) })
  } catch (err) {
    console.error('hantar gagal', err)
    return json({ ralat: 'simpanan' }, 503)
  }
}

export const config = {
  path: '/api/hantar',
  method: 'POST',
  rateLimit: { action: 'rate_limit', aggregateBy: ['ip', 'domain'], windowSize: 60, windowLimit: 30 }
}
