/* GET /api/papan?b=h&k=<hari> atau ?b=m : baca papan. Disimpan 20 saat di CDN supaya jimat. */
import { baca, papan, hariSah, json } from '../lib/papan.mjs'

export default async req => {
  const q = new URL(req.url).searchParams
  const b = q.get('b')
  const k = b === 'h' ? Number(q.get('k')) : 0
  if (b !== 'm' && !(b === 'h' && hariSah(k))) return json({ ralat: 'papan' }, 400)
  try {
    return json(papan(await baca(b, k)), 200, {
      'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=20, stale-while-revalidate=60',
      'Netlify-Vary': 'query=b|k'
    })
  } catch (e) {
    console.error('baca gagal', e)
    return json({ ralat: 'simpanan' }, 503)
  }
}

export const config = { path: '/api/papan', method: 'GET' }
