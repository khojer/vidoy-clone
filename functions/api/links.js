const BASE_MEDIA_URL = 'https://pomf2.lain.la/f/';

function jsonRes(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
}

function resolveVideoUrl(part) {
  const val = String(part || '').trim();
  if (/^https?:\/\//i.test(val)) return val;
  const hasExt = /\.[a-z0-9]{2,5}$/i.test(val);
  return BASE_MEDIA_URL + (hasExt ? val : `${val}.mp4`);
}

function resolvePosterUrl(part) {
  const val = String(part || '').trim();
  if (!val) return '';
  if (/^https?:\/\//i.test(val)) return val;
  const hasExt = /\.[a-z0-9]{2,5}$/i.test(val);
  return BASE_MEDIA_URL + (hasExt ? val : `${val}.jpg`);
}

function randomId(length = 6) {
  const chars = '0123456789abcdefghijklmnopqrstuvwxyz';
  const arr = new Uint32Array(length);
  crypto.getRandomValues(arr);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += chars[arr[i] % chars.length];
  }
  return out;
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env.VIDEO_KV) {
    return jsonRes({ ok: false, error: 'KV binding VIDEO_KV belum dipasang' }, 500);
  }

  const url = new URL(request.url);
  const id = (url.searchParams.get('id') || '').trim();
  if (!id) {
    return jsonRes({ ok: false, error: 'ID kosong' }, 400);
  }

  const data = await env.VIDEO_KV.get(id, 'json');
  if (!data || !data.v) {
    return jsonRes({ ok: false, error: 'Not found' }, 404);
  }

  return jsonRes({ ok: true, v: data.v, p: data.p || '' });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env.VIDEO_KV) {
    return jsonRes({ ok: false, error: 'KV binding VIDEO_KV belum dipasang di Settings Cloudflare Pages' }, 500);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonRes({ ok: false, error: 'Format JSON tidak valid' }, 400);
  }

  const lines = Array.isArray(body && body.lines) ? body.lines : [];
  if (lines.length === 0) {
    return jsonRes({ ok: false, error: 'Input kosong' }, 400);
  }

  const items = [];
  for (const rawLine of lines) {
    const line = String(rawLine || '').trim();
    if (!line) continue;

    const parts = line.split(/[:;](?!\/\/)/);
    const rawVideo = (parts[0] || '').trim();
    const rawPoster = (parts[1] || '').trim();
    if (!rawVideo) continue;

    const videoUrl = resolveVideoUrl(rawVideo);
    const posterUrl = resolvePosterUrl(rawPoster);

    let shortId = '';
    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = randomId(6);
      const exists = await env.VIDEO_KV.get(candidate);
      if (exists === null) {
        shortId = candidate;
        break;
      }
    }

    if (!shortId) {
      return jsonRes({ ok: false, error: 'Gagal membuat ID unik, coba lagi' }, 500);
    }

    await env.VIDEO_KV.put(shortId, JSON.stringify({
      v: videoUrl,
      p: posterUrl,
      created: Date.now()
    }));

    items.push({
      id: shortId,
      videoUrl,
      posterUrl
    });
  }

  return jsonRes({ ok: true, items });
}
