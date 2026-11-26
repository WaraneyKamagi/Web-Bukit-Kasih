import ibadahImg from '../assets/ibadah.png';
import salibImg from '../assets/salib.png';
import reliefImg from '../assets/relief.png';
import belerangImg from '../assets/belerang.png';
import heroBg from '../assets/hero_bukit_kasih.png';
import infoBg from '../assets/informasi_pengunjung.webp';
import ziarahBg from '../assets/background_ziarah.webp';
import monumenBg from '../assets/hero_monumen.webp';
import sejarahBg from '../assets/sejarah_salib.webp';

/**
 * Normalizes and resolves image URLs across development and production environments.
 * 1. Strips localhost:8080 from development database entries.
 * 2. Maps hardcoded /src/assets/ pathnames to bundled production image assets.
 * 3. Provides clean fallbacks if an image URL is empty or broken.
 */
export function resolveImageUrl(src) {
  if (!src || typeof src !== 'string') {
    return heroBg;
  }

  // Handle local development uploaded images
  if (src.includes('localhost:8080')) {
    return src.replace('http://localhost:8080', '');
  }

  // Handle default assets from seed database & expired external placeholder links
  const lower = src.toLowerCase();
  if (lower.includes('informasi_pengunjung') || lower.includes('googleusercontent.com/aida-public')) return infoBg;
  if (lower.includes('background_ziarah')) return ziarahBg;
  if (lower.includes('hero_monumen')) return monumenBg;
  if (lower.includes('sejarah_salib')) return sejarahBg;
  if (lower.includes('ibadah')) return ibadahImg;
  if (lower.includes('salib')) return salibImg;
  if (lower.includes('relief')) return reliefImg;
  if (lower.includes('belerang')) return belerangImg;
  if (lower.includes('hero')) return heroBg;

  return src;
}
