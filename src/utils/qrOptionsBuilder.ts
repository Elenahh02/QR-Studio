import type { Options, Gradient } from 'qr-code-styling';
import { QrDesignState } from '../types/qr';

/**
 * Converte lo stato di design dell'app nell'oggetto di configurazione
 * richiesto dalla libreria `qr-code-styling`.
 */
export function buildQrStylingOptions(
  payload: string,
  design: QrDesignState,
  size: number = 280,
  margin: number = 10
): Options {
  // Costruisce l'eventuale oggetto gradiente per punti e angoli
  const activeGradient: Gradient | undefined = design.useGradient
    ? {
        type: design.gradientType,
        rotation: (design.gradientRotation * Math.PI) / 180,
        colorStops: [
          { offset: 0, color: design.dotsColor },
          { offset: 1, color: design.gradientColor2 },
        ],
      }
    : undefined;

  // Se è presente un logo, forza la correzione errori su H (30%) per garantire la scansione
  const effectiveEcc = design.logoDataUrl ? 'H' : design.errorCorrectionLevel;

  return {
    width: size,
    height: size,
    type: 'svg',
    data: payload,
    margin,
    image: design.logoDataUrl || undefined,
    qrOptions: {
      typeNumber: 0,
      mode: 'Byte',
      errorCorrectionLevel: effectiveEcc,
    },
    imageOptions: {
      hideBackgroundDots: design.hideBackgroundDots,
      imageSize: design.logoSize,
      margin: design.logoMargin,
      crossOrigin: 'anonymous',
    },
    dotsOptions: {
      type: design.dotsType,
      color: design.dotsColor,
      gradient: activeGradient,
    },
    cornersSquareOptions: {
      type: design.cornersSquareType,
      color: design.dotsColor,
      gradient: activeGradient,
    },
    cornersDotOptions: {
      type: design.cornersDotType,
      color: design.dotsColor,
      gradient: activeGradient,
    },
    backgroundOptions: {
      color: design.transparentBg ? 'transparent' : design.bgColor,
    },
  };
}
