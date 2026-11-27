import React, { useEffect, useRef, useState } from 'react';
import QRCodeStyling from 'qr-code-styling';
import { Download, FileText, Printer, Loader2 } from 'lucide-react';
import { QrContentType, QrDesignState } from '../types/qr';
import { buildQrStylingOptions } from '../utils/qrOptionsBuilder';
import { downloadQrPdf, downloadQrPng } from '../utils/qrExporter';

interface QrPreviewPanelProps {
  payload: string;
  contentType: QrContentType;
  design: QrDesignState;
  isValid: boolean;
}

const TYPE_LABELS: Record<QrContentType, string> = {
  url: 'URL / Sito Web',
  text: 'Testo semplice',
  wifi: 'Rete Wi-Fi',
  vcard: 'vCard Contatto',
  email: 'Email',
};

/**
 * Pannello destro fisso (sticky su desktop) con anteprima in tempo reale
 * gestita da `qr-code-styling` e pulsanti di esportazione PNG, PDF e Stampa.
 */
export const QrPreviewPanel: React.FC<QrPreviewPanelProps> = ({
  payload,
  contentType,
  design,
  isValid,
}) => {
  const qrContainerRef = useRef<HTMLDivElement>(null);
  const qrInstanceRef = useRef<QRCodeStyling | null>(null);

  const [exportingPng, setExportingPng] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  // Inizializza e aggiorna l'istanza `qr-code-styling` in tempo reale
  useEffect(() => {
    const options = buildQrStylingOptions(payload, design, 256, 8);
    if (!qrInstanceRef.current) {
      qrInstanceRef.current = new QRCodeStyling(options);
      if (qrContainerRef.current) {
        qrContainerRef.current.innerHTML = '';
        qrInstanceRef.current.append(qrContainerRef.current);
      }
    } else {
      qrInstanceRef.current.update(options);
    }
  }, [payload, design]);

  const effectiveEcc = design.logoDataUrl ? 'H' : design.errorCorrectionLevel;
  const labelText = design.frameText.trim() || 'SCANSIONAMI';

  const handleDownloadPng = async () => {
    setExportError(null);
    setExportingPng(true);
    try {
      await downloadQrPng(payload, design, `qr-${contentType}`);
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Errore durante il salvataggio PNG.'
      );
    } finally {
      setExportingPng(false);
    }
  };

  const handleDownloadPdf = async () => {
    setExportError(null);
    setExportingPdf(true);
    try {
      await downloadQrPdf(payload, design, `qr-${contentType}`);
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Errore durante la generazione PDF.'
      );
    } finally {
      setExportingPdf(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Calcola lo stile della cornice di anteprima coerentemente con l'esportatore Canvas
  const renderFramedQr = () => {
    const qrElement = (
      <div
        ref={qrContainerRef}
        className={`flex items-center justify-center [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-w-[256px] ${
          design.transparentBg && design.frameStyle === 'none'
            ? 'bg-checkerboard rounded-xl p-2'
            : ''
        }`}
      />
    );

    if (design.frameStyle === 'none') {
      return (
        <div
          className={`p-4 rounded-2xl border border-slate-200/80 ${
            design.transparentBg ? 'bg-checkerboard' : ''
          }`}
          style={{
            backgroundColor: design.transparentBg ? undefined : design.bgColor,
          }}
        >
          {qrElement}
        </div>
      );
    }

    if (design.frameStyle === 'bottom-card' || design.frameStyle === 'top-card') {
      const isTop = design.frameStyle === 'top-card';
      return (
        <div
          className="p-4 rounded-2xl shadow-sm flex flex-col items-center gap-3 w-full max-w-[300px]"
          style={{ backgroundColor: design.frameColor }}
        >
          {isTop && (
            <span
              className="text-lg font-bold tracking-tight text-center px-2 truncate max-w-full"
              style={{
                color: design.frameTextColor,
                fontFamily: `"${design.frameFont}", sans-serif`,
              }}
            >
              {labelText}
            </span>
          )}
          <div
            className="p-2.5 rounded-xl w-full flex items-center justify-center"
            style={{
              backgroundColor: design.transparentBg ? '#FFFFFF' : design.bgColor,
            }}
          >
            {qrElement}
          </div>
          {!isTop && (
            <span
              className="text-lg font-bold tracking-tight text-center px-2 truncate max-w-full"
              style={{
                color: design.frameTextColor,
                fontFamily: `"${design.frameFont}", sans-serif`,
              }}
            >
              {labelText}
            </span>
          )}
        </div>
      );
    }

    if (design.frameStyle === 'bottom-banner' || design.frameStyle === 'top-banner') {
      const isTop = design.frameStyle === 'top-banner';
      return (
        <div
          className="p-3.5 rounded-2xl border-2 flex flex-col items-center gap-3 w-full max-w-[300px]"
          style={{
            borderColor: design.frameColor,
            backgroundColor: design.transparentBg ? '#FFFFFF' : design.bgColor,
          }}
        >
          {isTop && (
            <div
              className="w-full py-2.5 px-4 rounded-xl text-center"
              style={{ backgroundColor: design.frameColor }}
            >
              <span
                className="text-base font-bold tracking-tight block truncate"
                style={{
                  color: design.frameTextColor,
                  fontFamily: `"${design.frameFont}", sans-serif`,
                }}
              >
                {labelText}
              </span>
            </div>
          )}
          <div className="w-full flex items-center justify-center">{qrElement}</div>
          {!isTop && (
            <div
              className="w-full py-2.5 px-4 rounded-xl text-center"
              style={{ backgroundColor: design.frameColor }}
            >
              <span
                className="text-base font-bold tracking-tight block truncate"
                style={{
                  color: design.frameTextColor,
                  fontFamily: `"${design.frameFont}", sans-serif`,
                }}
              >
                {labelText}
              </span>
            </div>
          )}
        </div>
      );
    }

    // Badge Elegante
    return (
      <div className="pb-5 w-full max-w-[300px] flex flex-col items-center">
        <div
          className="relative p-4 pb-8 rounded-2xl border-[3px] w-full flex items-center justify-center"
          style={{
            borderColor: design.frameColor,
            backgroundColor: design.transparentBg ? '#FFFFFF' : design.bgColor,
          }}
        >
          {qrElement}
          <div
            className="absolute -bottom-4 left-1/2 -translate-x-1/2 px-6 py-2 rounded-full shadow-xs max-w-[90%]"
            style={{ backgroundColor: design.frameColor }}
          >
            <span
              className="text-sm font-bold tracking-tight block truncate whitespace-nowrap"
              style={{
                color: design.frameTextColor,
                fontFamily: `"${design.frameFont}", sans-serif`,
              }}
            >
              {labelText}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <aside className="lg:sticky lg:top-8 space-y-4">
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-[0_4px_20px_rgba(15,23,42,0.05)] p-6">
        <div className="flex items-center justify-between mb-5 no-print">
          <h2 className="text-[15px] font-semibold text-slate-900">
            Anteprima dal vivo
          </h2>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {design.frameStyle === 'none' ? '1200×1200 px' : '1240×1436 px'}
          </span>
        </div>

        {/* Area dedicata sia all'anteprima visiva sia alla stampa diretta @media print */}
        <div
          id="qr-print-area"
          className="print-only-container flex flex-col items-center justify-center py-6 px-4 rounded-2xl bg-slate-50/80 border border-slate-100"
        >
          {renderFramedQr()}
        </div>

        {/* Metadati puliti con separatori tipografici */}
        <div className="no-print flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500 mt-4 mb-5">
          <span>{TYPE_LABELS[contentType]}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">Correzione {effectiveEcc}</span>
          <span aria-hidden="true">·</span>
          <span>{isValid ? 'Dati validi' : 'Anteprima bozza'}</span>
        </div>

        {/* Pulsanti di Esportazione e Stampa */}
        <div className="no-print space-y-2.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={exportingPng || exportingPdf}
            className="w-full h-11 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-xs transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            {exportingPng ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>Scarica PNG (Alta Risoluzione)</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={exportingPng || exportingPdf}
              className="h-11 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
            >
              {exportingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
              <span>Scarica PDF</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="h-11 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              <span>Stampa</span>
            </button>
          </div>

          {exportError && (
            <p className="text-xs text-rose-600 text-center pt-1">{exportError}</p>
          )}
        </div>
      </div>
    </aside>
  );
};
