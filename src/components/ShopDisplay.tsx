import { useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useLang } from '@/lib/i18n';
import type { MerchItem } from '@/data/merch';
import { ProductCutout } from '@/components/ProductCutout';

export type ShopItem = MerchItem & { id: string; hanging: boolean };

function Hanger() {
  return <svg className="shop-hanger" viewBox="0 0 320 100" aria-hidden="true" fill="none"><path d="M160 32V21c0-19 25-19 25-5 0 11-25 10-25 25L38 87c-8 3-5 9 3 9h238c8 0 11-6 3-9L160 41" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function ShopDisplay({ items, hanging }: { items: ShopItem[]; hanging: boolean }) {
  const { lang } = useLang();
  const [viewport, api] = useEmblaCarousel({ align: 'start', dragFree: true, containScroll: 'trimSnaps' });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [selected, setSelected] = useState<ShopItem | null>(null);
  const [imageIndex, setImageIndex] = useState(0);
  useEffect(() => {
    if (!api) return;
    const sync = () => { setCanPrev(api.canScrollPrev()); setCanNext(api.canScrollNext()); };
    sync(); api.on('select', sync); api.on('reInit', sync); api.on('scroll', sync);
    return () => { api.off('select', sync); api.off('reInit', sync); api.off('scroll', sync); };
  }, [api]);
  const previous = lang === 'ID' ? 'Produk sebelumnya' : 'Previous products';
  const next = lang === 'ID' ? 'Produk berikutnya' : 'Next products';
  return <section className={`shop-display ${hanging ? 'shop-clothing' : 'shop-objects'}`} aria-label={hanging ? 'Clothing' : 'Accessories'}>
    <div className="shop-section-heading">
      <div><span className="shop-kicker">{hanging ? '01 /' : '02 /'}</span><h2>{hanging ? (lang === 'ID' ? 'PAKAI.' : 'WEAR IT.') : (lang === 'ID' ? 'KOLEKSI.' : 'KEEP IT.')}</h2></div>
      <div className="flex gap-2">
        <Button variant="ghost" size="icon" className="shop-arrow" aria-label={previous} title={previous} disabled={!canPrev} onClick={() => api?.scrollPrev()}><ArrowLeft /></Button>
        <Button variant="ghost" size="icon" className="shop-arrow" aria-label={next} title={next} disabled={!canNext} onClick={() => api?.scrollNext()}><ArrowRight /></Button>
      </div>
    </div>
    <div ref={viewport} className="shop-viewport" data-lenis-prevent>
      <div className="shop-track">
        {items.map((item, index) => <article className="shop-slide" key={item.id}>
          <Button variant="ghost" className="shop-product-button" aria-label={`${lang === 'ID' ? 'Lihat' : 'View'} ${item.name[lang]}`} onClick={() => { setSelected(item); setImageIndex(0); }}>
            <div className="shop-product-stage">
              <div className="shop-product-assembly">
                {hanging && <Hanger />}
                {item.images[0] && <ProductCutout src={item.images[0]} alt={item.name[lang]} />}
              </div>
            </div>
          </Button>
          <div className="shop-product-meta"><span className="shop-kicker">{String(index + 1).padStart(2, '0')} / {item.badge === 'new' ? (lang === 'ID' ? 'BARU' : 'NEW') : item.badge === 'pre_order' ? 'PRE-ORDER' : '510'}</span><div className="shop-product-name"><h3>{item.name[lang]}</h3><span>{item.price}</span></div><span className="shop-stock">{!item.in_stock ? (lang === 'ID' ? 'Habis' : 'Out of stock') : '\u00a0'}</span></div>
        </article>)}
      </div>
    </div>
    <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null); }}>
      <DialogContent className="shop-detail max-w-3xl">
        <DialogTitle>{selected?.name[lang]}</DialogTitle>
        <DialogDescription>{selected?.price}{selected && !selected.in_stock ? ` · ${lang === 'ID' ? 'Habis' : 'Out of stock'}` : ''}</DialogDescription>
        {selected && <>
          <img className="shop-detail-image" src={selected.images[imageIndex]} alt={selected.name[lang]} />
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" disabled={selected.images.length < 2} aria-label={lang === 'ID' ? 'Foto sebelumnya' : 'Previous image'} onClick={() => setImageIndex((i) => (i - 1 + selected.images.length) % selected.images.length)}><ArrowLeft /></Button>
              <span className="text-xs tabular-nums">{imageIndex + 1} / {selected.images.length}</span>
              <Button variant="ghost" size="icon" disabled={selected.images.length < 2} aria-label={lang === 'ID' ? 'Foto berikutnya' : 'Next image'} onClick={() => setImageIndex((i) => (i + 1) % selected.images.length)}><ArrowRight /></Button>
            </div>
            {selected.in_stock && /^https?:\/\//i.test(selected.url) && <Button asChild><a href={selected.url} target="_blank" rel="noopener noreferrer">{lang === 'ID' ? 'Beli' : 'Shop'}<ArrowUpRight /></a></Button>}
          </div>
        </>}
      </DialogContent>
    </Dialog>
  </section>;
}
