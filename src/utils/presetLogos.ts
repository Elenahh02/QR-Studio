import { PresetLogoItem } from '../types/qr';

/**
 * Converte una stringa SVG in Data URI Base64/UTF-8 sicuro per canvas e PDF.
 * Utilizzato per la galleria rapida di icone predefinite senza dipendenze esterne.
 */
function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

/**
 * Galleria rapida delle 5 icone predefinite pronte per il centro del QR code.
 * Ogni icona include un contenitore bianco arrotondato per garantire massima leggibilità.
 */
export const PRESET_LOGOS: PresetLogoItem[] = [
  {
    id: 'wifi',
    label: 'Wi-Fi',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
        <rect width="96" height="96" rx="22" fill="#4F46E5"/>
        <path d="M22 40c14.4-13.6 37.6-13.6 52 0" fill="none" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M32 52c8.8-8.2 23.2-8.2 32 0" fill="none" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M41.5 63.5c3.6-3.4 9.4-3.4 13 0" fill="none" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="round"/>
        <circle cx="48" cy="73" r="4.5" fill="#FFFFFF"/>
      </svg>
    `),
  },
  {
    id: 'link',
    label: 'Link',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
        <rect width="96" height="96" rx="22" fill="#0F172A"/>
        <path d="M41 55l14-14" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M45 35l6-6a12 12 0 0 1 17 17l-6 6" fill="none" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M51 61l-6 6a12 12 0 0 1-17-17l6-6" fill="none" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: 'instagram',
    label: 'Instagram',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
        <defs>
          <linearGradient id="ig" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#F59E0B"/>
            <stop offset="50%" stop-color="#EC4899"/>
            <stop offset="100%" stop-color="#6366F1"/>
          </linearGradient>
        </defs>
        <rect width="96" height="96" rx="22" fill="url(#ig)"/>
        <rect x="24" y="24" width="48" height="48" rx="14" fill="none" stroke="#FFFFFF" stroke-width="6"/>
        <circle cx="48" cy="48" r="11.5" fill="none" stroke="#FFFFFF" stroke-width="6"/>
        <circle cx="62" cy="34" r="3.8" fill="#FFFFFF"/>
      </svg>
    `),
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
        <rect width="96" height="96" rx="22" fill="#16A34A"/>
        <path d="M48 22c-14.4 0-26 11.4-26 25.5 0 4.8 1.3 9.4 3.8 13.4L22 74l13.6-3.6c3.8 2 8 3.1 12.4 3.1 14.4 0 26-11.4 26-25.5S62.4 22 48 22z" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round"/>
        <path d="M38.5 38.5c-.7-1.5-1.4-1.5-2.1-1.6h-1.8c-.7 0-1.8.3-2.7 1.3-.9 1-3.5 3.4-3.5 8.2s3.6 9.5 4.1 10.2c.5.7 7 11 17.2 15 8.5 3.3 10.2 2.7 12.1 2.5 1.8-.2 6-2.4 6.8-4.7.8-2.3.8-4.3.6-4.7-.2-.4-.9-.7-1.9-1.2-1-.5-6-3-6.9-3.3-.9-.3-1.6-.5-2.3.5-.7 1-2.6 3.3-3.2 4-.6.7-1.2.8-2.2.3-1-.5-4.3-1.6-8.1-5-3-2.6-5-5.9-5.6-6.9-.6-1-.1-1.5.4-2 .5-.5 1-1.2 1.5-1.8.5-.6.7-1 1-1.7.3-.7.2-1.3-.1-1.8-.3-.5-2.1-5.2-2.9-7z" fill="#FFFFFF" transform="translate(0.5,-5) scale(0.95) translate(2,2)"/>
      </svg>
    `),
  },
  {
    id: 'location',
    label: 'Posizione',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
        <rect width="96" height="96" rx="22" fill="#E11D48"/>
        <path d="M48 20c-11.6 0-21 9.2-21 20.6 0 15.2 21 35.4 21 35.4s21-20.2 21-35.4C69 29.2 59.6 20 48 20z" fill="none" stroke="#FFFFFF" stroke-width="6.5" stroke-linejoin="round"/>
        <circle cx="48" cy="40.5" r="7.5" fill="#FFFFFF"/>
      </svg>
    `),
  },
];
