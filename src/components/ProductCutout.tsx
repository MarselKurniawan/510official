import { useEffect, useState } from 'react';
import { cutoutWhiteBackdrop } from '@/lib/product-cutout';
const cache = new Map<string, Promise<string>>();
function resolveCutout(src: string): Promise<string> {
  const existing = cache.get(src);
  if (existing) return existing;
  const job = (async () => {
    const image = new Image(); image.crossOrigin = 'anonymous'; image.src = src;
    await image.decode();
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1000 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.round(image.naturalWidth * scale); canvas.height = Math.round(image.naturalHeight * scale);
    const ctx = canvas.getContext('2d'); if (!ctx) return src;
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const bounds = cutoutWhiteBackdrop(data.data, canvas.width, canvas.height);
    if (!bounds) return src;
    ctx.putImageData(data, 0, 0);
    const cropped = document.createElement('canvas'); cropped.width = bounds.width; cropped.height = bounds.height;
    const target = cropped.getContext('2d'); if (!target) return src;
    target.drawImage(canvas, bounds.left, bounds.top, bounds.width, bounds.height, 0, 0, bounds.width, bounds.height);
    return cropped.toDataURL('image/png');
  })().catch(() => src);
  cache.set(src, job); return job;
}
export function ProductCutout({ src, alt }: { src: string; alt: string }) {
  const [result, setResult] = useState<{ source: string; url: string } | null>(null);
  useEffect(() => { let active = true; resolveCutout(src).then((url) => { if (active) setResult({ source: src, url }); }); return () => { active = false; }; }, [src]);
  return <img src={result?.source === src ? result.url : src} alt={alt} draggable={false} className="shop-product-image" />;
}
