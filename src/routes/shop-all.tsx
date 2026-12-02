import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ArrowUpLeft, RotateCw } from 'lucide-react';
import { LanguageProvider, useLang } from '@/lib/i18n';
import { useMerchItems } from '@/lib/content-hooks';
import { resolveMediaUrl } from '@/lib/admin-upload';
import { LOGO_URL } from '@/lib/media';
import { ShopDisplay, type ShopItem } from '@/components/ShopDisplay';
import { Button } from '@/components/ui/button';
import { isHangingMerch } from '@/lib/merch-display';
import { BAND_ID, pageUrl } from '@/lib/seo';

export const Route = createFileRoute('/shop-all')({
  head: () => ({ meta: [
    { title: 'Merch Resmi 510 Band — Kaos & Aksesori' },
    { name: 'description', content: 'Koleksi merch resmi 510 band, band metal asal Bandung, Indonesia. Lihat kaos dan aksesori 510 yang tersedia.' },
    { property: 'og:title', content: 'Merch Resmi 510 Band — Kaos & Aksesori' },
    { property: 'og:description', content: 'Koleksi kaos dan aksesori resmi 510, band metal Bandung, Indonesia.' },
    { property: 'og:url', content: pageUrl('/shop-all') },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ], links: [{ rel: 'canonical', href: pageUrl('/shop-all') }], scripts: [{
    type: 'application/ld+json',
    children: JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollectionPage', url: pageUrl('/shop-all'), name: 'Merch Resmi 510 Band', about: { '@id': BAND_ID } }),
  }] }),
  component: () => <LanguageProvider><ShopAllPage /></LanguageProvider>,
});

function ShopAllPage() {
  const { lang, setLang } = useLang();
  const { data, isPending, isError, refetch } = useMerchItems();
  const [items, setItems] = useState<ShopItem[]>([]);
  const [resolving, setResolving] = useState(true);
  useEffect(() => {
    if (!data) return;
    let cancelled = false;
    setResolving(true);
    Promise.all(data.map(async (row): Promise<ShopItem> => {
      const images = await Promise.all([...row.merch_images].sort((a, b) => a.sort_order - b.sort_order).map((image) => resolveMediaUrl(image.image_url).catch(() => null)));
      return { id: row.id, name: { EN: row.name_en, ID: row.name_id }, price: row.price, url: row.url ?? '', badge: row.badge === 'new' || row.badge === 'pre_order' ? row.badge : null, in_stock: row.in_stock, images: images.filter((url): url is string => Boolean(url)), hanging: isHangingMerch(row.name_en, row.name_id) };
    })).then((result) => { if (!cancelled) { setItems(result); setResolving(false); } });
    return () => { cancelled = true; };
  }, [data]);
  const clothing = items.filter((item) => item.hanging && item.images.length > 0);
  const objects = items.filter((item) => !item.hanging && item.images.length > 0);
  const loading = isPending || (!isError && resolving);
  return <main className="shop-page">
    <header className="shop-header">
      <Link to="/" aria-label="510 Home" className="flex items-center gap-3"><img src={LOGO_URL} alt="510" className="h-9 w-9 object-contain" /><span className="text-xl font-medium">510</span></Link>
      <div className="flex items-center gap-4"><Button variant="ghost" size="sm" onClick={() => setLang(lang === 'ID' ? 'EN' : 'ID')} aria-label={lang === 'ID' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'}>{lang}</Button><Link to="/" className="shop-home"><ArrowUpLeft size={16} />{lang === 'ID' ? 'Beranda' : 'Home'}</Link></div>
    </header>
    <div className="shop-masthead"><div className="shop-kicker flex justify-between gap-4"><span>510 / OFFICIAL MERCH</span><span>{loading ? '—' : String(items.length).padStart(2, '0')} {lang === 'ID' ? 'PRODUK' : 'PIECES'}</span></div><h1>510 STORE<span className="text-ember">.</span></h1></div>
    {isError ? <div className="shop-empty" role="alert"><p>{lang === 'ID' ? 'Produk belum bisa dimuat.' : 'Unable to load the collection.'}</p><Button variant="outline" onClick={() => refetch()}><RotateCw />{lang === 'ID' ? 'Coba lagi' : 'Try again'}</Button></div> : loading ? <div className="shop-empty" role="status"><span className="shop-kicker">{lang === 'ID' ? 'Memuat koleksi…' : 'Loading collection…'}</span></div> : items.length === 0 ? <div className="shop-empty"><span className="shop-kicker">NEXT DROP / 510</span><h2>{lang === 'ID' ? 'NANTIKAN.' : 'STAY TUNED.'}</h2><p>{lang === 'ID' ? 'Merch baru segera hadir.' : 'Fresh merch on the way.'}</p></div> : <>
      {clothing.length > 0 && <ShopDisplay items={clothing} hanging />}
      {objects.length > 0 && <ShopDisplay items={objects} hanging={false} />}
      {items.filter((item) => item.images.length === 0).map((item) => <div className="shop-missing-image" key={item.id}><span>{item.name[lang]}</span><span>{item.price}</span><span className="shop-kicker">{lang === 'ID' ? 'Foto segera hadir' : 'Photos coming soon'}</span></div>)}
    </>}
    <footer className="shop-footer"><span>© {new Date().getFullYear()} / 510</span><Link to="/">SQUAD 510 <ArrowUpLeft size={16} /></Link></footer>
  </main>;
}
