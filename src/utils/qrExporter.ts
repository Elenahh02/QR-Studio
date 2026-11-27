import QRCodeStyling from 'qr-code-styling';
import { jsPDF } from 'jspdf';
import { QrDesignState } from '../types/qr';
import { buildQrStylingOptions } from './qrOptionsBuilder';

/**
 * Converte un Blob immagine in un oggetto HTMLImageElement pronto per il rendering su Canvas.
 */
function blobToImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

/**
 * Disegna un rettangolo con angoli arrotondati indipendenti su Canvas 2D.
 */
function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | [number, number, number, number]
) {
  const radii = typeof r === 'number' ? [r, r, r, r] : r;
  const [tl, tr, br, bl] = radii;
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  ctx.lineTo(x + bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
  ctx.lineTo(x, y + tl);
  ctx.quadraticCurveTo(x, y, x + tl, y);
  ctx.closePath();
}

/**
 * Adatta la dimensione del font per garantire che il testo dell'etichetta
 * non esca mai dai bordi laterali della cornice.
 */
function drawFittedLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  centerY: number,
  maxWidth: number,
  baseFontSize: number,
  fontFamily: string,
  color: string
) {
  let fontSize = baseFontSize;
  const cleanText = text.trim() || 'SCANSIONAMI';

  ctx.save();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  while (fontSize > 24) {
    ctx.font = `700 ${fontSize}px "${fontFamily}", "Plus Jakarta Sans", sans-serif`;
    if (ctx.measureText(cleanText).width <= maxWidth) break;
    fontSize -= 2;
  }

  ctx.fillText(cleanText, centerX, centerY, maxWidth);
  ctx.restore();
}

/**
 * Genera un <canvas> unificato ad alta risoluzione (minimo 1200x1200 px)
 * che combina il QR code e l'eventuale cornice/etichetta selezionata.
 */
export async function renderUnifiedQrCanvas(
  payload: string,
  design: QrDesignState
): Promise<HTMLCanvasElement> {
  // Attende che eventuali Google Font selezionati siano caricati prima di disegnare testo su canvas
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const qrPixelSize = design.frameStyle === 'none' ? 1200 : 1040;
  const qrMargin = design.frameStyle === 'none' ? 44 : 36;

  // Istanza offscreen ad alta risoluzione di qr-code-styling
  const options = buildQrStylingOptions(payload, design, qrPixelSize, qrMargin);
  options.type = 'canvas';
  const highResQr = new QRCodeStyling(options);

  const rawBlob = await highResQr.getRawData('png');
  if (!rawBlob || !(rawBlob instanceof Blob)) {
    throw new Error('Impossibile generare i dati immagine del QR code.');
  }

  const qrImg = await blobToImage(rawBlob);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Contesto Canvas 2D non disponibile.');
  }

  const labelText = design.frameText.trim() || 'SCANSIONAMI';

  // Caso 1: Nessuna cornice — esportazione pura 1200x1200 px
  if (design.frameStyle === 'none') {
    canvas.width = 1200;
    canvas.height = 1200;
    if (!design.transparentBg) {
      ctx.fillStyle = design.bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(qrImg, 0, 0, 1200, 1200);
    return canvas;
  }

  // Dimensioni unificate per tutti gli stili con cornice/etichetta (1200+ px)
  const totalWidth = 1240;
  const framePadding = 64;
  const labelHeight = 196;
  const qrAreaSize = totalWidth - framePadding * 2; // 1112 px

  // Caso 2: Cornice completa (sotto o sopra) con bordo spesso colorato
  if (design.frameStyle === 'bottom-card' || design.frameStyle === 'top-card') {
    const isTop = design.frameStyle === 'top-card';
    canvas.width = totalWidth;
    canvas.height = totalWidth + labelHeight;

    // Sfondo esterno della card cornice
    drawRoundedRect(ctx, 0, 0, canvas.width, canvas.height, 72);
    ctx.fillStyle = design.frameColor;
    ctx.fill();

    // Area interna del QR
    const qrBoxY = isTop ? labelHeight + 24 : framePadding;
    const qrBoxSize = qrAreaSize;
    drawRoundedRect(ctx, framePadding, qrBoxY, qrBoxSize, qrBoxSize, 44);
    if (!design.transparentBg) {
      ctx.fillStyle = design.bgColor;
      ctx.fill();
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }

    ctx.drawImage(qrImg, framePadding + 20, qrBoxY + 20, qrBoxSize - 40, qrBoxSize - 40);

    // Etichetta testuale
    const textCenterY = isTop
      ? labelHeight / 2 + 12
      : framePadding + qrBoxSize + (canvas.height - (framePadding + qrBoxSize)) / 2;

    drawFittedLabel(
      ctx,
      labelText,
      canvas.width / 2,
      textCenterY,
      canvas.width - 120,
      68,
      design.frameFont,
      design.frameTextColor
    );

    return canvas;
  }

  // Caso 3: Banner inferiore o superiore (riquadro pulito con barra colore dedicata)
  if (design.frameStyle === 'bottom-banner' || design.frameStyle === 'top-banner') {
    const isTop = design.frameStyle === 'top-banner';
    const outerPad = 48;
    const bannerH = 188;
    const gap = 36;
    canvas.width = totalWidth;
    canvas.height = outerPad * 2 + qrAreaSize + gap + bannerH;

    // Sfondo della scheda (bianco se trasparente, oppure bgColor)
    drawRoundedRect(ctx, 0, 0, canvas.width, canvas.height, 64);
    ctx.fillStyle = design.transparentBg ? '#FFFFFF' : design.bgColor;
    ctx.fill();

    // Bordo sottile di finitura
    ctx.lineWidth = 6;
    ctx.strokeStyle = design.frameColor;
    ctx.stroke();

    const bannerY = isTop ? outerPad : outerPad + qrAreaSize + gap;
    const qrY = isTop ? outerPad + bannerH + gap : outerPad;

    // Disegna il QR
    ctx.drawImage(qrImg, framePadding, qrY, qrAreaSize, qrAreaSize);

    // Disegna il banner colorato arrotondato
    drawRoundedRect(ctx, framePadding, bannerY, qrAreaSize, bannerH, 36);
    ctx.fillStyle = design.frameColor;
    ctx.fill();

    drawFittedLabel(
      ctx,
      labelText,
      canvas.width / 2,
      bannerY + bannerH / 2,
      qrAreaSize - 80,
      64,
      design.frameFont,
      design.frameTextColor
    );

    return canvas;
  }

  // Caso 4: Badge Elegante (cornice arrotondata con etichetta a pillola sovrapposta al bordo inferiore)
  const badgeExtra = 160;
  canvas.width = totalWidth;
  canvas.height = totalWidth + badgeExtra;

  // Scheda principale
  const cardHeight = totalWidth;
  drawRoundedRect(ctx, 24, 24, totalWidth - 48, cardHeight - 48, 64);
  ctx.fillStyle = design.transparentBg ? '#FFFFFF' : design.bgColor;
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = design.frameColor;
  ctx.stroke();

  // QR centrato dentro la scheda
  const innerQrSize = totalWidth - 190;
  ctx.drawImage(qrImg, 95, 76, innerQrSize, innerQrSize);

  // Targhetta/badge centrata in basso
  const pillW = Math.min(totalWidth - 180, Math.max(540, labelText.length * 46 + 160));
  const pillH = 148;
  const pillX = (totalWidth - pillW) / 2;
  const pillY = cardHeight - pillH / 2 - 12;

  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 74);
  ctx.fillStyle = design.frameColor;
  ctx.fill();

  drawFittedLabel(
    ctx,
    labelText,
    totalWidth / 2,
    pillY + pillH / 2,
    pillW - 88,
    58,
    design.frameFont,
    design.frameTextColor
  );

  return canvas;
}

/**
 * Esporta e avvia il download del QR code in formato PNG ad alta risoluzione (>= 1200px).
 */
export async function downloadQrPng(
  payload: string,
  design: QrDesignState,
  fileName: string = 'qr-code'
): Promise<void> {
  const canvas = await renderUnifiedQrCanvas(payload, design);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png', 1.0)
  );
  if (!blob) {
    throw new Error('Errore durante la creazione del file PNG.');
  }

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${fileName}.png`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/**
 * Esporta e avvia il download di un file PDF A4 pronto per la stampa,
 * con il QR code (e eventuale cornice/etichetta) perfettamente centrato e margini puliti.
 */
export async function downloadQrPdf(
  payload: string,
  design: QrDesignState,
  fileName: string = 'qr-code'
): Promise<void> {
  const canvas = await renderUnifiedQrCanvas(payload, design);
  const dataUrl = canvas.toDataURL('image/png', 1.0);

  // Crea documento A4 verticale (210 x 297 mm)
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth(); // 210 mm
  const pageHeight = pdf.internal.pageSize.getHeight(); // 297 mm

  // Larghezza massima stampabile mantenendo margini puliti (35mm per lato -> 140mm max)
  const maxPrintWidth = 140;
  const maxPrintHeight = 190;
  const ratio = canvas.height / canvas.width;

  let drawWidth = maxPrintWidth;
  let drawHeight = drawWidth * ratio;

  if (drawHeight > maxPrintHeight) {
    drawHeight = maxPrintHeight;
    drawWidth = drawHeight / ratio;
  }

  const x = (pageWidth - drawWidth) / 2;
  const y = (pageHeight - drawHeight) / 2;

  pdf.addImage(dataUrl, 'PNG', x, y, drawWidth, drawHeight, undefined, 'FAST');
  pdf.save(`${fileName}.pdf`);
}
