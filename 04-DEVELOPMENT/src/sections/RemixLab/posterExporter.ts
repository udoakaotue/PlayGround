import { ASSETS } from '@/config/assets';

/**
 * Lazy-loaded pure flat-SVG -> 2x full-viewport PNG exporter (capped at 2560px longest side).
 * Zero html-to-image, zero external network calls. Dynamically imported on first SAVE click.
 */

const SYNE_WOFF2_URL = '/assets/typography/syne/syne-var-400-800-latin.woff2';
const JAKARTA_WOFF2_URL =
  '/assets/typography/plus-jakarta-sans/plus-jakarta-sans-var-400-800-latin.woff2';

let cachedFontCssPromise: Promise<string> | null = null;
const cachedEmblemDataUri = new Map<string, Promise<string>>();

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function fetchLocalAsDataUri(url: string, mime: string): Promise<string> {
  const res = await fetch(url, { credentials: 'same-origin' });
  if (!res.ok) throw new Error(`Asset fetch failed: ${url}`);
  return `data:${mime};base64,${arrayBufferToBase64(await res.arrayBuffer())}`;
}

function getEmbeddedFontCss(): Promise<string> {
  if (!cachedFontCssPromise) {
    cachedFontCssPromise = Promise.all([
      fetchLocalAsDataUri(SYNE_WOFF2_URL, 'font/woff2'),
      fetchLocalAsDataUri(JAKARTA_WOFF2_URL, 'font/woff2'),
    ]).then(([syneUri, jakartaUri]) =>
      `
@font-face {
  font-family: 'Syne';
  src: url('${syneUri}') format('woff2');
  font-weight: 400 800;
  font-style: normal;
}
@font-face {
  font-family: 'Plus Jakarta Sans';
  src: url('${jakartaUri}') format('woff2');
  font-weight: 400 800;
  font-style: normal;
}`.trim(),
    );
  }
  return cachedFontCssPromise;
}

function getEmbeddedEmblemUri(tone: 'dark' | 'light'): Promise<string> {
  const url =
    tone === 'dark' ? ASSETS.creatorAttribution.emblemBlack : ASSETS.creatorAttribution.emblemWhite;
  let p = cachedEmblemDataUri.get(url);
  if (!p) {
    p = fetchLocalAsDataUri(url, 'image/svg+xml');
    cachedEmblemDataUri.set(url, p);
  }
  return p;
}

export async function exportMergedPosterPng(opts: {
  readonly svgEl: SVGSVGElement;
  readonly filename: string;
  readonly viewW: number;
  readonly viewH: number;
  readonly attributionTone: 'dark' | 'light';
}): Promise<{ method: 'share' | 'download'; filename: string; width: number; height: number; bytes: number }> {
  const [fontCss, emblemUri] = await Promise.all([
    getEmbeddedFontCss(),
    getEmbeddedEmblemUri(opts.attributionTone),
  ]);

  const maxSide = Math.max(opts.viewW, opts.viewH);
  const scale = Math.min(2, 2560 / Math.max(1, maxSide));
  const outW = Math.round(opts.viewW * scale);
  const outH = Math.round(opts.viewH * scale);

  const clone = opts.svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clone.setAttribute('viewBox', `0 0 ${opts.viewW} ${opts.viewH}`);
  clone.setAttribute('width', String(outW));
  clone.setAttribute('height', String(outH));
  clone.querySelectorAll('[data-export-exclude="true"]').forEach((el) => el.remove());

  let defs = clone.querySelector('defs');
  if (!defs) {
    defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    clone.insertBefore(defs, clone.firstChild);
  }
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = fontCss;
  defs.appendChild(style);

  clone.querySelectorAll<SVGImageElement>('[data-attribution-emblem="true"]').forEach((img) => {
    img.setAttribute('href', emblemUri);
    img.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', emblemUri);
  });

  const svgBlob = new Blob([new XMLSerializer().serializeToString(clone)], {
    type: 'image/svg+xml;charset=utf-8',
  });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => reject(new Error('SVG rasterize failed'));
      im.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img, 0, 0, outW, outH);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG encode failed'))), 'image/png');
    });

    const file = new File([blob], opts.filename, { type: 'image/png' });
    const isTouch =
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0);

    if (
      isTouch &&
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      typeof navigator.share === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({ files: [file], title: 'PLAY//GROUND Poster' });
        return { method: 'share', filename: opts.filename, width: outW, height: outH, bytes: blob.size };
      } catch (e) {
        if (e instanceof Error && e.name === 'AbortError') {
          return { method: 'share', filename: opts.filename, width: outW, height: outH, bytes: blob.size };
        }
      }
    }

    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = opts.filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(dlUrl), 4000);
    return { method: 'download', filename: opts.filename, width: outW, height: outH, bytes: blob.size };
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
