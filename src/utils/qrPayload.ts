import { QrContentState } from '../types/qr';

export interface PayloadResult {
  payload: string;
  isValid: boolean;
  validationMessage?: string;
}

/**
 * Esegue l'escape dei caratteri speciali per il formato standard Wi-Fi QR (`\`, `;`, `,`, `:`).
 */
function escapeWifiField(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

/**
 * Verifica che una stringa sia un URL valido o un dominio riconoscibile.
 */
export function validateUrlInput(rawUrl: string): { isValid: boolean; normalized: string; message?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      isValid: false,
      normalized: 'https://esempio.it',
      message: 'Inserisci un indirizzo web (es. https://tuosito.it).',
    };
  }

  const hasProtocol = /^https?:\/\//i.test(trimmed);
  const candidate = hasProtocol ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return {
        isValid: false,
        normalized: candidate,
        message: 'L’URL sembra incompleto: verifica il nome del dominio (es. dominio.it).',
      };
    }
    return {
      isValid: true,
      normalized: candidate,
      message: hasProtocol ? undefined : 'Verrà aggiunto automaticamente il prefisso https://',
    };
  } catch {
    return {
      isValid: false,
      normalized: trimmed,
      message: 'Formato URL non valido. Controlla eventuali spazi o caratteri errati.',
    };
  }
}

/**
 * Verifica sintattica base per un indirizzo email.
 */
export function validateEmailInput(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

/**
 * Genera la stringa finale formattata secondo gli standard internazionali QR
 * in base alla tipologia di contenuto selezionata dall'utente.
 */
export function buildQrPayload(content: QrContentState): PayloadResult {
  switch (content.type) {
    case 'url': {
      const check = validateUrlInput(content.url.url);
      return {
        payload: check.normalized || 'https://esempio.it',
        isValid: check.isValid,
        validationMessage: check.message,
      };
    }

    case 'text': {
      const text = content.text.text.trim();
      if (!text) {
        return {
          payload: 'Testo di esempio',
          isValid: false,
          validationMessage: 'Inserisci il testo da codificare nel QR code.',
        };
      }
      return {
        payload: content.text.text,
        isValid: true,
      };
    }

    case 'wifi': {
      const { ssid, password, encryption, hidden } = content.wifi;
      const cleanSsid = ssid.trim();
      if (!cleanSsid) {
        return {
          payload: 'WIFI:T:WPA;S:ReteWiFi;;',
          isValid: false,
          validationMessage: 'Inserisci il nome della rete Wi-Fi (SSID).',
        };
      }
      if (encryption !== 'nopass' && password.length === 0) {
        return {
          payload: `WIFI:T:${encryption};S:${escapeWifiField(cleanSsid)};H:${hidden ? 'true' : 'false'};;`,
          isValid: false,
          validationMessage: 'Inserisci la password della rete oppure seleziona crittografia "Nessuna".',
        };
      }
      const passSegment = encryption === 'nopass' ? '' : `P:${escapeWifiField(password)};`;
      const payload = `WIFI:T:${encryption};S:${escapeWifiField(cleanSsid)};${passSegment}H:${hidden ? 'true' : 'false'};;`;
      return {
        payload,
        isValid: true,
      };
    }

    case 'vcard': {
      const { firstName, lastName, phone, email, company, role, website } = content.vcard;
      const hasAny =
        firstName.trim() ||
        lastName.trim() ||
        phone.trim() ||
        email.trim() ||
        company.trim();

      if (!hasAny) {
        return {
          payload: 'BEGIN:VCARD\nVERSION:3.0\nFN:Mario Rossi\nEND:VCARD',
          isValid: false,
          validationMessage: 'Compila almeno un campo principale del contatto (Nome, Cognome, Telefono o Email).',
        };
      }

      const fullName = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ') || company.trim();
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${lastName.trim()};${firstName.trim()};;;`,
        `FN:${fullName}`,
      ];

      if (company.trim()) lines.push(`ORG:${company.trim()}`);
      if (role.trim()) lines.push(`TITLE:${role.trim()}`);
      if (phone.trim()) lines.push(`TEL;TYPE=CELL:${phone.trim()}`);
      if (email.trim()) lines.push(`EMAIL;TYPE=INTERNET:${email.trim()}`);
      if (website.trim()) lines.push(`URL:${website.trim()}`);

      lines.push('END:VCARD');

      return {
        payload: lines.join('\n'),
        isValid: true,
      };
    }

    case 'email': {
      const { to, subject, body } = content.email;
      const cleanTo = to.trim();
      if (!cleanTo) {
        return {
          payload: 'mailto:info@esempio.it',
          isValid: false,
          validationMessage: 'Inserisci l’indirizzo email del destinatario.',
        };
      }
      const isEmailOk = validateEmailInput(cleanTo);
      const params = new URLSearchParams();
      if (subject.trim()) params.set('subject', subject.trim());
      if (body.trim()) params.set('body', body.trim());
      const query = params.toString();
      // URLSearchParams usa '+' per gli spazi; mailto preferisce '%20'
      const cleanQuery = query.replace(/\+/g, '%20');
      return {
        payload: `mailto:${cleanTo}${cleanQuery ? `?${cleanQuery}` : ''}`,
        isValid: isEmailOk,
        validationMessage: isEmailOk ? undefined : 'Indirizzo email non valido (es. nome@dominio.it).',
      };
    }
  }
}

/**
 * Calcola la luminanza relativa WCAG di un colore esadecimale (#RRGGBB)
 * per stimare il rapporto di contrasto tra punti del QR e sfondo.
 */
function hexToRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return 0;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const transform = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  return 0.2126 * transform(r) + 0.7152 * transform(g) + 0.0722 * transform(b);
}

/**
 * Restituisce il rapporto di contrasto (da 1 a 21) tra due colori esadecimali.
 */
export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = hexToRelativeLuminance(hex1);
  const l2 = hexToRelativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
