export const SITE_URL = 'https://cult-after-dark.lovable.app';
export const BAND_ID = `${SITE_URL}/#band`;
export const HOME_TITLE = '510 Band — Band Metal Bandung, Indonesia | Website Resmi';
export const HOME_DESCRIPTION = 'Website resmi 510, band metal Indonesia asal Bandung. Temukan musik, jadwal tur, merch, galeri, dan berita terbaru 510 band.';
export const BAND_KEYWORDS = 'band metal Indonesia, band metal Bandung, 510, 510 website, 510 band, 510 personil';

export const BAND_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'MusicGroup',
  '@id': BAND_ID,
  name: '510',
  alternateName: ['510 band', 'Squad 510'],
  url: `${SITE_URL}/`,
  genre: 'Metal',
  description: '510 adalah band metal Indonesia asal Bandung.',
  foundingLocation: {
    '@type': 'City',
    name: 'Bandung',
    containedInPlace: { '@type': 'Country', name: 'Indonesia' },
  },
};

export function pageUrl(path: string) {
  return new URL(path, `${SITE_URL}/`).href;
}