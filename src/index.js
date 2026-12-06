export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const path = url.pathname.replace(/\/+$/, '') || '/';

      // 1. API Buat Short ID (POST /api/links)
      if (path === '/api/links' && request.method === 'POST') {
        if (!env.VIDEO_KV) {
          return jsonRes({ ok: false, error: 'KV VIDEO_KV belum terpasang di wrangler.jsonc' }, 500);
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

          items.push({ id: shortId, videoUrl, posterUrl });
        }

        return jsonRes({ ok: true, items });
      }

      // 2. Halaman Input ID:Foto (/up)
      if (path === '/up') {
        return htmlRes(renderUpHtml(), 200);
      }

      // Abaikan favicon.ico
      if (path === '/favicon.ico') {
        return new Response(null, { status: 204 });
      }

      // 3. Ambil key dari ?v=, ?id=, ?kode, atau /kode
      let key = url.searchParams.get('v') || url.searchParams.get('id') || '';
      try {
        if (!key && url.search.length > 1 && !url.search.includes('=')) {
          key = decodeURIComponent(url.search.slice(1)).trim();
        }
        if (!key && path !== '/') {
          key = decodeURIComponent(path.slice(1)).trim();
        }
      } catch {
        return htmlRes(render404Html(), 404);
      }

      // Halaman utama polos -> 404
      if (!key) {
        return htmlRes(render404Html(), 404);
      }

      // Fallback jika langsung ketik /id:foto di URL bar
      if (key.includes(':') || key.includes(';')) {
        const parts = key.split(/[:;](?!\/\/)/);
        return htmlRes(renderPlayerHtml(resolveVideoUrl(parts[0]), resolvePosterUrl(parts[1] || '')), 200);
      }

      // Ambil dari Cloudflare KV
      if (!env.VIDEO_KV) {
        return htmlRes(render404Html(), 404);
      }

      let data = null;
      try {
        data = await env.VIDEO_KV.get(key, 'json');
      } catch {
        return htmlRes(render404Html(), 404);
      }

      if (!data || !data.v) {
        return htmlRes(render404Html(), 404);
      }

      return htmlRes(renderPlayerHtml(data.v, data.p || ''), 200);
    } catch (err) {
      return new Response('Worker Error: ' + (err?.message || err), { status: 500 });
    }
  }
};
