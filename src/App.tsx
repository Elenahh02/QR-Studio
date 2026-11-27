import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { QrContentState, QrDesignState } from './types/qr';
import { buildQrPayload } from './utils/qrPayload';
import { ContentForms } from './components/ContentForms';
import { DesignControls } from './components/DesignControls';
import { QrPreviewPanel } from './components/QrPreviewPanel';

const INITIAL_CONTENT: QrContentState = {
  type: 'url',
  url: { url: 'https://www.esempio.it' },
  text: { text: '' },
  wifi: { ssid: '', password: '', encryption: 'WPA', hidden: false },
  vcard: {
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    company: '',
    role: '',
    website: '',
  },
  email: { to: '', subject: '', body: '' },
};

const INITIAL_DESIGN: QrDesignState = {
  dotsColor: '#0F172A',
  useGradient: false,
  gradientType: 'linear',
  gradientColor2: '#4F46E5',
  gradientRotation: 45,
  bgColor: '#FFFFFF',
  transparentBg: false,
  dotsType: 'rounded',
  cornersSquareType: 'extra-rounded',
  cornersDotType: 'dot',
  logoDataUrl: null,
  logoPresetId: null,
  logoName: null,
  logoSize: 0.32,
  logoMargin: 6,
  hideBackgroundDots: true,
  errorCorrectionLevel: 'M',
  frameStyle: 'none',
  frameText: 'SCANSIONAMI',
  frameColor: '#0F172A',
  frameTextColor: '#FFFFFF',
  frameFont: 'Plus Jakarta Sans',
};

/**
 * Applicazione principale QR Studio: coordina lo stato del contenuto,
 * lo stato estetico e la colonna di anteprima/esportazione in tempo reale.
 */
export default function App() {
  const [content, setContent] = useState<QrContentState>(INITIAL_CONTENT);
  const [design, setDesign] = useState<QrDesignState>(INITIAL_DESIGN);

  // Calcola il payload standardizzato QR in base al formato scelto
  const payloadResult = useMemo(() => buildQrPayload(content), [content]);

  const handleResetDesign = () => {
    setDesign(INITIAL_DESIGN);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Barra di navigazione superiore (nascosta in fase di stampa) */}
      <header className="no-print bg-white border-b border-slate-200/80">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            QR Studio
          </a>

          <nav
            aria-label="Sezioni editor"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#contenuto"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Contenuto
            </a>
            <a
              href="#section-colors"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Colori
            </a>
            <a
              href="#section-shapes"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Forme
            </a>
            <a
              href="#section-logo"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Logo
            </a>
            <a
              href="#section-frame"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Cornici
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleResetDesign}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Ripristina stile</span>
            </button>
          </div>
        </div>
      </header>

      {/* Area principale a 2 colonne su desktop, impilata su mobile */}
      <main
        id="top"
        className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
      >
        <div className="no-print mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 max-w-2xl text-balance">
            Generatore di Codici QR
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
            Configura il contenuto, personalizza colori, forme, logo e cornice ed esporta in
            alta risoluzione per web o stampa.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Colonna Sinistra: Controlli di contenuto e pannelli a fisarmonica */}
          <div id="contenuto" className="no-print lg:col-span-7 space-y-4">
            <ContentForms
              content={content}
              onChange={setContent}
              payloadResult={payloadResult}
            />
            <DesignControls design={design} onChange={setDesign} />
          </div>

          {/* Colonna Destra: Anteprima fissa/sticky ed esportazione */}
          <div className="lg:col-span-5">
            <QrPreviewPanel
              payload={payloadResult.payload}
              contentType={content.type}
              design={design}
              isValid={payloadResult.isValid}
            />
          </div>
        </div>
      </main>

      {/* Footer essenziale (nascosto in fase di stampa) */}
      <footer className="no-print border-t border-slate-200/80 bg-white mt-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>QR Studio — Generazione locale istantanea nel browser</span>
          <span>Esportazione PNG ad alta risoluzione · PDF A4 · Stampa diretta</span>
        </div>
      </footer>
    </div>
  );
}
