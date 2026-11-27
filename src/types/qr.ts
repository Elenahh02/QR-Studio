/**
 * Definizioni dei tipi TypeScript per l'intero stato del generatore QR.
 */

export type QrContentType = 'url' | 'text' | 'wifi' | 'vcard' | 'email';

export type WifiEncryption = 'WPA' | 'WEP' | 'nopass';

export interface UrlContent {
  url: string;
}

export interface TextContent {
  text: string;
}

export interface WifiContent {
  ssid: string;
  password: string;
  encryption: WifiEncryption;
  hidden: boolean;
}

export interface VCardContent {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  company: string;
  role: string;
  website: string;
}

export interface EmailContent {
  to: string;
  subject: string;
  body: string;
}

export interface QrContentState {
  type: QrContentType;
  url: UrlContent;
  text: TextContent;
  wifi: WifiContent;
  vcard: VCardContent;
  email: EmailContent;
}

export type DotStyleType =
  | 'square'
  | 'rounded'
  | 'dots'
  | 'classy'
  | 'classy-rounded'
  | 'extra-rounded';

export type CornerSquareStyleType = 'square' | 'dot' | 'extra-rounded';
export type CornerDotStyleType = 'square' | 'dot';
export type GradientType = 'linear' | 'radial';
export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export type FrameStyleType =
  | 'none'
  | 'bottom-banner'
  | 'top-banner'
  | 'bottom-card'
  | 'top-card'
  | 'badge';

export type FrameFontFamily =
  | 'Plus Jakarta Sans'
  | 'DM Sans'
  | 'Playfair Display'
  | 'JetBrains Mono'
  | 'Georgia';

export interface QrDesignState {
  // Colori e Sfumatura
  dotsColor: string;
  useGradient: boolean;
  gradientType: GradientType;
  gradientColor2: string;
  gradientRotation: number; // gradi da 0 a 360
  bgColor: string;
  transparentBg: boolean;

  // Forme e Stile
  dotsType: DotStyleType;
  cornersSquareType: CornerSquareStyleType;
  cornersDotType: CornerDotStyleType;

  // Logo Centrale
  logoDataUrl: string | null;
  logoPresetId: string | null;
  logoName: string | null;
  logoSize: number; // da 0.20 a 0.45
  logoMargin: number; // da 0 a 20 px
  hideBackgroundDots: boolean;

  // Correzione Errori
  errorCorrectionLevel: ErrorCorrectionLevel;

  // Cornice ed Etichetta
  frameStyle: FrameStyleType;
  frameText: string;
  frameColor: string;
  frameTextColor: string;
  frameFont: FrameFontFamily;
}

export interface PresetLogoItem {
  id: string;
  label: string;
  dataUrl: string;
}
