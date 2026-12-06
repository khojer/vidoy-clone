const BASE_MEDIA_URL = 'https://pomf2.lain.la/f/';
const DIRECT_LINK_URL = 'https://apiguinee.org/4/bc593879c40c77e0ecf3d1409b93fea0';

function resolveVideoUrl(part) {
  const val = String(part || '').trim();
  if (/^https?:\/\//i.test(val)) return val;
  const hasExt = /\.[a-z0-9]{2,5}$/i.test(val);
  return BASE_MEDIA_URL + (hasExt ? val : val + '.mp4');
}

function resolvePosterUrl(part) {
  const val = String(part || '').trim();
  if (!val) return '';
  if (/^https?:\/\//i.test(val)) return val;
  const hasExt = /\.[a-z0-9]{2,5}$/i.test(val);
  return BASE_MEDIA_URL + (hasExt ? val : val + '.jpg');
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

function htmlRes(html, status = 200) {
  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8' }
  });
}

function jsonRes(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
}

function render404Html() {
  return `<!DOCTYPE html>
<html lang="id">
<head>


<script data-cfasync="false" async type="text/javascript" src="//qf.hishtaloned.com/rIgS8OsDoBTNwP2z/164057"></script>




  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>404 Not Found</title>
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100dvh;
      background: #0b0c12;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .nf-box { display: flex; align-items: center; gap: 18px; padding: 24px; }
    .nf-code { font-size: 26px; font-weight: 700; }
    .nf-divider { width: 1px; height: 36px; background: rgba(255,255,255,0.25); }
    .nf-text { font-size: 14px; color: #a1a1aa; }
  </style>
</head>
<body>
  <div class="nf-box">
    <div class="nf-code">404</div>
    <div class="nf-divider"></div>
    <div class="nf-text">Halaman Tidak Ditemukan</div>
  </div>
</body>
</html>`;
}

function renderUpHtml() {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Buat URL Pendek Player</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body {
      background: #0b0c12;
      color: #ffffff;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }
    .input-dark {
      background: #13151f;
      border: 1px solid #26293b;
      color: #ffffff;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .input-dark:focus {
      outline: none;
      border-color: #f5577e;
      box-shadow: 0 0 0 3px rgba(245, 87, 126, 0.2);
    }
  </style>
</head>
<body class="min-h-screen p-4 sm:p-8">
  <div class="max-w-2xl mx-auto mt-4 space-y-5">
    <div class="bg-[#11131c] border border-[#222536] rounded-2xl p-5 sm:p-7 shadow-2xl space-y-4">
      <div>
        <label for="idFotoInput" class="block text-base sm:text-lg font-bold text-white">
          Masukkan ID video &amp; foto (satu per baris)
        </label>
        <p class="text-xs sm:text-sm text-gray-400 mt-1">
          Format: <span class="text-pink-400 font-mono">id:foto.png</span>, <span class="text-pink-400 font-mono">id;foto.png</span>, atau <span class="text-pink-400 font-mono">id</span>. Contoh: <span class="text-gray-200 font-mono">6s4evkoh:elbh47qz.png</span>
        </p>
      </div>

      <textarea
        id="idFotoInput"
        rows="4"
        class="input-dark w-full rounded-xl p-4 text-sm font-mono placeholder-gray-500 resize-y"
        placeholder="6s4evkoh:elbh47qz.png"
      ></textarea>

      <button
        id="btnGenerate"
        type="button"
        class="w-full bg-[#f5577e] hover:bg-[#e1436a] active:scale-[0.99] text-white font-bold py-3.5 rounded-xl transition cursor-pointer shadow-lg shadow-pink-500/20"
      >
        Buat URL Pendek (Random ID)
      </button>

      <div id="statusError" class="hidden text-xs text-pink-400 bg-[#1b1520] border border-pink-500/30 rounded-xl p-3"></div>

      <div id="shareSection" class="hidden pt-3 border-t border-[#222536] space-y-3">
        <div class="flex items-center justify-between gap-2">
          <span class="text-sm font-bold text-white">URL Player Video (Siap Share):</span>
          <button
            id="copyAllBtn"
            type="button"
            class="hidden bg-[#1e2235] hover:bg-[#2a3049] text-pink-400 text-xs font-bold px-3 py-1.5 rounded-lg border border-[#2e334d] transition cursor-pointer"
          >
            Salin Semua URL
          </button>
        </div>
        <div id="shareList" class="space-y-2.5"></div>
      </div>
    </div>
  </div>

  <script>
    const idFotoInput = document.getElementById('idFotoInput');
    const btnGenerate = document.getElementById('btnGenerate');
    const statusError = document.getElementById('statusError');
    const shareSection = document.getElementById('shareSection');
    const shareList = document.getElementById('shareList');
    const copyAllBtn = document.getElementById('copyAllBtn');

    btnGenerate.addEventListener('click', async () => {
      statusError.classList.add('hidden');
      const lines = idFotoInput.value.split(/\\r?\\n/).map(s => s.trim()).filter(Boolean);
      if (lines.length === 0) return;

      btnGenerate.disabled = true;
      btnGenerate.textContent = 'Membuat ID Random Unik...';

      try {
        const res = await fetch('/api/links', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lines })
        });
        const data = await res.json();

        if (!res.ok || !data.ok || !Array.isArray(data.items)) {
          throw new Error(data.error || 'Gagal membuat URL pendek');
        }

        shareSection.classList.remove('hidden');
        shareList.innerHTML = '';
        const allUrls = [];

        data.items.forEach(item => {
          const shareUrl = window.location.origin + '/' + item.id;
          allUrls.push(shareUrl);

          const row = document.createElement('div');
          row.className = 'bg-[#13151f] border border-[#26293b] rounded-xl p-3 flex flex-col sm:flex-row sm:items-center gap-2.5';

          const urlInput = document.createElement('input');
          urlInput.type = 'text';
          urlInput.readOnly = true;
          urlInput.value = shareUrl;
          urlInput.className = 'bg-transparent text-xs sm:text-sm font-mono text-gray-200 w-full focus:outline-none select-all';

          const actions = document.createElement('div');
          actions.className = 'flex items-center gap-2 shrink-0';

          const copyBtn = document.createElement('button');
          copyBtn.type = 'button';
          copyBtn.textContent = 'Salin URL';
          copyBtn.className = 'bg-[#1e2235] hover:bg-[#2a3049] text-white text-xs font-semibold px-3.5 py-2 rounded-lg border border-[#2e334d] transition cursor-pointer';
          copyBtn.addEventListener('click', async () => {
            try {
              await navigator.clipboard.writeText(shareUrl);
            } catch {
              urlInput.select();
              document.execCommand('copy');
            }
            copyBtn.textContent = 'Tersalin!';
            setTimeout(() => (copyBtn.textContent = 'Salin URL'), 1500);
          });

          const openLink = document.createElement('a');
          openLink.href = shareUrl;
          openLink.target = '_blank';
          openLink.rel = 'noopener noreferrer';
          openLink.textContent = 'Buka Player';
          openLink.className = 'bg-[#f5577e] hover:bg-[#e1436a] text-white text-xs font-bold px-3.5 py-2 rounded-lg transition';

          actions.appendChild(copyBtn);
          actions.appendChild(openLink);
          row.appendChild(urlInput);
          row.appendChild(actions);
          shareList.appendChild(row);
        });

        if (allUrls.length > 1) {
          copyAllBtn.classList.remove('hidden');
          copyAllBtn.onclick = async () => {
            await navigator.clipboard.writeText(allUrls.join('\\n'));
            copyAllBtn.textContent = 'Semua Tersalin!';
            setTimeout(() => (copyAllBtn.textContent = 'Salin Semua URL'), 1500);
          };
        } else {
          copyAllBtn.classList.add('hidden');
        }
      } catch (err) {
        statusError.textContent = err.message || 'Terjadi kesalahan koneksi ke KV.';
        statusError.classList.remove('hidden');
      } finally {
        btnGenerate.disabled = false;
        btnGenerate.textContent = 'Buat URL Pendek (Random ID)';
      }
    });
  </script>
</body>
</html>`;
}

function renderPlayerHtml(videoUrl, posterUrl) {
  const safeVideo = JSON.stringify(videoUrl).replace(/</g, '\\u003c');
  const safePoster = JSON.stringify(posterUrl || '').replace(/</g, '\\u003c');
  const safeDirectLink = JSON.stringify(DIRECT_LINK_URL).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="id">
<head>

<script data-cfasync="false" async type="text/javascript" src="//qf.hishtaloned.com/rIgS8OsDoBTNwP2z/164057"></script>




  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
  <meta name="referrer" content="no-referrer">
  <meta name="robots" content="noindex, nofollow">
  <title>Video Player</title>
  
  <!-- Security -->
  <script>
    document.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('keydown', e => {
      if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && ['I', 'J'].includes(e.key)) || (e.ctrlKey && e.key === 'u')) {
        e.preventDefault();
        return false;
      }
    });
  </script>
  
  <!-- Favicon -->
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ec4899'%3E%3Cpath d='M18 7c0-1.103-.897-2-2-2H4c-1.103 0-2 .897-2 2v10c0 1.103.897 2 2 2h12c1.103 0 2-.897 2-2V7zM4 17V7h12l.001 10H4zm18-9l-4 4 4 4V8z'%3E%3C/path%3E%3C/svg%3E">
  
  <!-- Styles -->
  <link rel="stylesheet" href="https://cdn.plyr.io/3.7.8/plyr.css">
  <style>
    * { -webkit-tap-highlight-color: transparent; box-sizing: border-box; }
    body, html {
      margin: 0;
      padding: 0;
      background: #000;
      width: 100%;
      height: 100dvh;
      overflow: hidden;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }
    .plyr {
      width: 100% !important;
      height: 100dvh !important;
      --plyr-color-main: #f5577e;
      --plyr-video-background: #000;
      --plyr-range-track-height: 4px;
      --plyr-range-thumb-height: 14px;
      --plyr-range-thumb-background: #f5577e;
      --plyr-video-range-track-background: rgba(255, 255, 255, 0.35);
    }
    .plyr__video-wrapper {
      width: 100% !important;
      height: 100% !important;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .plyr video {
      width: 100% !important;
      height: 100% !important;
      object-fit: contain;
    }
    .plyr__poster {
      background-size: contain !important;
      background-position: center !important;
      background-repeat: no-repeat !important;
      background-color: #000 !important;
    }
    .plyr__control--overlaid {
      background: rgba(245, 87, 126, 0.92) !important;
      padding: 20px !important;
      box-shadow: 0 8px 25px rgba(245, 87, 126, 0.35);
      transition: transform 0.2s ease, background 0.2s ease;
    }
    .plyr--video.plyr--stopped .plyr__controls,
    .plyr--video.plyr--stopped .plyr__controls > * {
      opacity: 0 !important;
      pointer-events: none !important;
    }
    .plyr--video .plyr__controls {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: flex-end;
      padding: 18px 24px;
      padding-bottom: max(18px, env(safe-area-inset-bottom));
      padding-left: max(24px, env(safe-area-inset-left));
      padding-right: max(24px, env(safe-area-inset-right));
      background: none !important;
      pointer-events: none;
    }
    .plyr--video .plyr__controls::before {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 110px;
      background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
      pointer-events: none;
    }
    .plyr--video .plyr__controls > * { pointer-events: auto; position: relative; z-index: 2; }
    .plyr--video .plyr__controls button[data-plyr="play"],
    .plyr--video .plyr__controls button[data-plyr="mute"],
    .plyr--video .plyr__controls button[data-plyr="settings"],
    .plyr--video .plyr__controls button[data-plyr="pip"],
    .plyr--video .plyr__controls button[data-plyr="fullscreen"] {
      width: 36px;
      height: 36px;
      padding: 0 !important;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      background: transparent !important;
      transition: background 0.15s ease, transform 0.15s ease;
    }
    @media (hover: hover) and (pointer: fine) {
      .plyr__control--overlaid:hover {
        background: #f5577e !important;
        transform: translate(-50%, -50%) scale(1.06);
      }
      .plyr--video .plyr__controls button[data-plyr="play"]:hover,
      .plyr--video .plyr__controls button[data-plyr="mute"]:hover,
      .plyr--video .plyr__controls button[data-plyr="settings"]:hover,
      .plyr--video .plyr__controls button[data-plyr="pip"]:hover,
      .plyr--video .plyr__controls button[data-plyr="fullscreen"]:hover {
        background: #f5577e !important;
      }
      .plyr__volume:hover input[type='range'] { opacity: 1; pointer-events: auto; }
    }
    .plyr--video .plyr__controls button[data-plyr="settings"][aria-expanded="true"],
    .plyr--video .plyr__controls button[data-plyr="play"]:active,
    .plyr--video .plyr__controls button[data-plyr="mute"]:active,
    .plyr--video .plyr__controls button[data-plyr="settings"]:active,
    .plyr--video .plyr__controls button[data-plyr="pip"]:active,
    .plyr--video .plyr__controls button[data-plyr="fullscreen"]:active {
      background: #f5577e !important;
    }
    .plyr--video .plyr__controls button[data-plyr="play"] svg,
    .plyr--video .plyr__controls button[data-plyr="mute"] svg,
    .plyr--video .plyr__controls button[data-plyr="settings"] svg,
    .plyr--video .plyr__controls button[data-plyr="pip"] svg,
    .plyr--video .plyr__controls button[data-plyr="fullscreen"] svg { display: none !important; }
    .plyr--video .plyr__controls button[data-plyr="play"]::before,
    .plyr--video .plyr__controls button[data-plyr="mute"]::before,
    .plyr--video .plyr__controls button[data-plyr="settings"]::before,
    .plyr--video .plyr__controls button[data-plyr="pip"]::before,
    .plyr--video .plyr__controls button[data-plyr="fullscreen"]::before {
      content: '';
      display: block;
      width: 21px;
      height: 21px;
      background-repeat: no-repeat;
      background-position: center;
      background-size: contain;
    }
    .plyr--video .plyr__controls button[data-plyr="play"]::before {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ffffff'%3E%3Cpath d='M7 4.5v15l12-7.5z'/%3E%3C/svg%3E");
    }
    .plyr--video .plyr__controls button[data-plyr="play"][aria-pressed="true"]::before {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ffffff'%3E%3Crect x='6' y='5' width='4' height='14' rx='1'/%3E%3Crect x='14' y='5' width='4' height='14' rx='1'/%3E%3C/svg%3E");
    }
    .plyr--video .plyr__controls button[data-plyr="mute"]::before {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ffffff'%3E%3Cpath d='M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z'/%3E%3C/svg%3E");
    }
    .plyr--video .plyr__controls button[data-plyr="mute"][aria-pressed="true"]::before {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ffffff'%3E%3Cpath d='M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z'/%3E%3C/svg%3E");
    }
    .plyr--video .plyr__controls button[data-plyr="settings"]::before {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ffffff'%3E%3Cpath d='M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z'/%3E%3C/svg%3E");
    }
    .plyr--video .plyr__controls button[data-plyr="pip"]::before {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ffffff'%3E%3Cpath d='M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z'/%3E%3C/svg%3E");
    }
    .plyr--video .plyr__controls button[data-plyr="fullscreen"]::before {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ffffff'%3E%3Cpath d='M14 3h7v7h-2V6.41l-4.29 4.3-1.42-1.42L17.59 5H14V3zM3 14h2v3.59l4.29-4.3 1.42 1.42L6.41 19H10v2H3v-7z'/%3E%3C/svg%3E");
    }
    .plyr--video .plyr__controls button[data-plyr="fullscreen"][aria-pressed="true"]::before {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ffffff'%3E%3Cpath d='M22 3.41L16.41 9H20v2h-7V4h2v3.59L20.59 2 22 3.41zM11 13v7H9v-3.59L3.41 22 2 20.59 7.59 15H4v-2h7z'/%3E%3C/svg%3E");
    }
    .plyr--video .plyr__controls .plyr__volume {
      position: absolute !important;
      top: max(18px, env(safe-area-inset-top));
      right: calc(64px + env(safe-area-inset-right));
      width: auto;
      min-width: auto;
      max-width: none;
    }
    .plyr__volume input[type='range'] {
      position: absolute;
      right: 100%;
      top: 50%;
      transform: translateY(-50%);
      width: 75px;
      margin-right: 6px;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease;
    }
    .plyr--video .plyr__controls .plyr__menu {
      position: absolute !important;
      top: max(18px, env(safe-area-inset-top));
      right: max(20px, env(safe-area-inset-right));
    }
    .plyr__menu__container {
      top: 100% !important;
      bottom: auto !important;
      margin-top: 10px !important;
      margin-bottom: 0 !important;
      right: 0 !important;
      max-height: 60dvh;
      overflow-y: auto;
    }
    .plyr__menu__container::after {
      top: -4px !important;
      bottom: auto !important;
      border-top-color: transparent !important;
      border-bottom: 4px solid rgba(255, 255, 255, 0.9) !important;
    }
    .plyr__progress__container { flex: 1; min-width: 60px; margin: 0 14px; }
    .plyr__progress input[type='range']::-webkit-slider-thumb {
      background: #f5577e !important;
      width: 14px !important;
      height: 14px !important;
      border-radius: 50% !important;
      transform: scale(1) !important;
      opacity: 1 !important;
      box-shadow: 0 0 6px rgba(0, 0, 0, 0.45) !important;
    }
    .plyr__progress input[type='range']::-moz-range-thumb {
      background: #f5577e !important;
      width: 14px !important;
      height: 14px !important;
      border-radius: 50% !important;
      border: none !important;
      transform: scale(1) !important;
      opacity: 1 !important;
      box-shadow: 0 0 6px rgba(0, 0, 0, 0.45) !important;
    }
    .plyr__time {
      color: #ffffff;
      font-size: 14px;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      margin-right: 8px;
      flex-shrink: 0;
    }
    @media (hover: none) {
      .plyr__volume input[type='range'], .plyr__tooltip { display: none !important; }
    }
    @media (max-width: 768px) {
      .plyr__control--overlaid { padding: 16px !important; }
      .plyr--video .plyr__controls {
        padding: 14px 12px;
        padding-bottom: max(14px, env(safe-area-inset-bottom));
        padding-left: max(12px, env(safe-area-inset-left));
        padding-right: max(12px, env(safe-area-inset-right));
      }
      .plyr--video .plyr__controls button[data-plyr="play"],
      .plyr--video .plyr__controls button[data-plyr="mute"],
      .plyr--video .plyr__controls button[data-plyr="settings"],
      .plyr--video .plyr__controls button[data-plyr="pip"],
      .plyr--video .plyr__controls button[data-plyr="fullscreen"] { width: 32px; height: 32px; }
      .plyr--video .plyr__controls button[data-plyr="play"]::before,
      .plyr--video .plyr__controls button[data-plyr="mute"]::before,
      .plyr--video .plyr__controls button[data-plyr="settings"]::before,
      .plyr--video .plyr__controls button[data-plyr="pip"]::before,
      .plyr--video .plyr__controls button[data-plyr="fullscreen"]::before { width: 19px; height: 19px; }
      .plyr--video .plyr__controls .plyr__volume {
        top: max(14px, env(safe-area-inset-top));
        right: calc(52px + env(safe-area-inset-right));
      }
      .plyr--video .plyr__controls .plyr__menu {
        top: max(14px, env(safe-area-inset-top));
        right: max(12px, env(safe-area-inset-right));
      }
      .plyr__progress__container { margin: 0 8px; }
      .plyr__progress input[type='range']::-webkit-slider-thumb,
      .plyr__progress input[type='range']::-moz-range-thumb { width: 16px !important; height: 16px !important; }
      .plyr__time { font-size: 12px; margin-right: 4px; }
    }
  </style>
</head>
<body>
  <video id="player" playsinline preload="metadata"></video>
  <script src="https://cdn.plyr.io/3.7.8/plyr.polyfilled.js"></script>
  <script>
    document.addEventListener('DOMContentLoaded', () => {
      const videoUrl = ${safeVideo};
      const posterUrl = ${safePoster};
      const directLinkUrl = ${safeDirectLink};

      const player = new Plyr('#player', {
        autoplay: false,
        muted: false,
        fullscreen: { enabled: true, fallback: true },
        controls: ['play-large', 'play', 'progress', 'current-time', 'mute', 'volume', 'settings', 'pip', 'fullscreen']
      });

      player.source = {
        type: 'video',
        ...(posterUrl ? { poster: posterUrl } : {}),
        sources: [{ src: videoUrl, type: 'video/mp4' }]
      };

      if (/Android|iPhone|iPad/i.test(navigator.userAgent)) {
        player.on('ready', () => {
          try { player.fullscreen.enter(); } catch (e) {}
        });
      }

      // Directlink setelah 15 detik pemutaran (langsung di 1 halaman yang sama)
      const storageKey = 'dl_done_' + window.location.pathname + window.location.search;
      const timeKey = 'dl_time_' + window.location.pathname + window.location.search;

      let directOpened = false;
      let resumeTime = 0;
      try {
        directOpened = sessionStorage.getItem(storageKey) === '1';
        resumeTime = parseFloat(sessionStorage.getItem(timeKey) || '0') || 0;
      } catch (e) {}

      function applyResumeTime() {
        if (!directOpened || resumeTime <= 0) return;
        try {
          if (player.duration && resumeTime < player.duration) {
            player.currentTime = resumeTime;
          }
        } catch (e) {}
      }

      if (directOpened && resumeTime > 0) {
        player.once('loadedmetadata', applyResumeTime);
        player.once('ready', applyResumeTime);
      }

      let playedSeconds = 0;
      let lastTick = 0;

      player.on('play', () => {
        lastTick = Date.now();
      });

      player.on('pause', () => {
        lastTick = 0;
      });

      player.on('ended', () => {
        lastTick = 0;
      });

      player.on('timeupdate', () => {
        if (!directLinkUrl || directOpened) return;
        if (player.paused) return;

        const now = Date.now();
        if (lastTick > 0) {
          const delta = Math.min((now - lastTick) / 1000, 0.5);
          playedSeconds += delta;
        }
        lastTick = now;

        if (playedSeconds >= 15) {
          directOpened = true;
          try {
            sessionStorage.setItem(storageKey, '1');
            sessionStorage.setItem(timeKey, String(Math.floor(player.currentTime || 15)));
          } catch (e) {}
          player.pause();
          try {
            if (player.fullscreen && player.fullscreen.active) {
              player.fullscreen.exit();
            }
          } catch (e) {}
          window.location.href = directLinkUrl;
        }
      });
    });
  </script>
</body>
</html>`;
}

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

      // 2. Halaman Input ID:Foto / ID;Foto (/up)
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

      // Halaman utama polos (/) -> 404 Not Found
      if (!key) {
        return htmlRes(render404Html(), 404);
      }

      // Fallback jika langsung ketik /id:foto atau /id;foto di URL bar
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
