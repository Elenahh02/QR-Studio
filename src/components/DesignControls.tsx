import React, { useRef, useState } from 'react';
import {
  Palette,
  Shapes,
  Image as ImageIcon,
  Frame,
  Upload,
  Trash2,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import {
  CornerDotStyleType,
  CornerSquareStyleType,
  DotStyleType,
  ErrorCorrectionLevel,
  FrameFontFamily,
  FrameStyleType,
  QrDesignState,
} from '../types/qr';
import { PRESET_LOGOS } from '../utils/presetLogos';
import { getContrastRatio } from '../utils/qrPayload';
import { AccordionSection } from './AccordionSection';
import { ColorInput } from './ColorInput';

interface DesignControlsProps {
  design: QrDesignState;
  onChange: (updater: (prev: QrDesignState) => QrDesignState) => void;
}

type AccordionKey = 'colors' | 'shapes' | 'logo' | 'frame';

const DOT_STYLES: { id: DotStyleType; label: string; preview: React.ReactNode }[] = [
  {
    id: 'square',
    label: 'Classici',
    preview: (
      <svg viewBox="0 0 28 28" className="w-6 h-6 fill-current">
        <rect x="2" y="2" width="7" height="7" />
        <rect x="11" y="2" width="7" height="7" />
        <rect x="2" y="11" width="7" height="7" />
        <rect x="19" y="11" width="7" height="7" />
        <rect x="11" y="19" width="7" height="7" />
        <rect x="19" y="19" width="7" height="7" />
      </svg>
    ),
  },
  {
    id: 'rounded',
    label: 'Arrotondati',
    preview: (
      <svg viewBox="0 0 28 28" className="w-6 h-6 fill-current">
        <rect x="2" y="2" width="7" height="7" rx="2" />
        <rect x="11" y="2" width="7" height="7" rx="2" />
        <rect x="2" y="11" width="7" height="7" rx="2" />
        <rect x="19" y="11" width="7" height="7" rx="2" />
        <rect x="11" y="19" width="7" height="7" rx="2" />
        <rect x="19" y="19" width="7" height="7" rx="2" />
      </svg>
    ),
  },
  {
    id: 'dots',
    label: 'Puntini',
    preview: (
      <svg viewBox="0 0 28 28" className="w-6 h-6 fill-current">
        <circle cx="5.5" cy="5.5" r="3.5" />
        <circle cx="14.5" cy="5.5" r="3.5" />
        <circle cx="5.5" cy="14.5" r="3.5" />
        <circle cx="22.5" cy="14.5" r="3.5" />
        <circle cx="14.5" cy="22.5" r="3.5" />
        <circle cx="22.5" cy="22.5" r="3.5" />
      </svg>
    ),
  },
  {
    id: 'classy',
    label: 'Elegante',
    preview: (
      <svg viewBox="0 0 28 28" className="w-6 h-6 fill-current">
        <path d="M2 2h7v5a2 2 0 0 1-2 2H2V2z" />
        <path d="M11 2h7v7h-5a2 2 0 0 1-2-2V2z" />
        <path d="M2 11h5a2 2 0 0 1 2 2v5H2v-7z" />
        <path d="M19 11h7v7h-7v-7z" />
        <path d="M11 19h7v7h-7v-7z" />
      </svg>
    ),
  },
  {
    id: 'classy-rounded',
    label: 'Fluido',
    preview: (
      <svg viewBox="0 0 28 28" className="w-6 h-6 fill-current">
        <path d="M2 5a3 3 0 0 1 3-3h4v4a3 3 0 0 1-3 3H2V5z" />
        <rect x="11" y="2" width="15" height="7" rx="3.5" />
        <rect x="2" y="11" width="7" height="15" rx="3.5" />
        <circle cx="14.5" cy="14.5" r="3.5" />
        <rect x="19" y="19" width="7" height="7" rx="3" />
      </svg>
    ),
  },
  {
    id: 'extra-rounded',
    label: 'Morbido',
    preview: (
      <svg viewBox="0 0 28 28" className="w-6 h-6 fill-current">
        <rect x="2" y="2" width="16" height="7" rx="3.5" />
        <rect x="2" y="11" width="7" height="7" rx="3.5" />
        <rect x="19" y="11" width="7" height="15" rx="3.5" />
        <rect x="11" y="19" width="7" height="7" rx="3.5" />
      </svg>
    ),
  },
];

const CORNER_SQUARE_STYLES: { id: CornerSquareStyleType; label: string; preview: React.ReactNode }[] = [
  {
    id: 'square',
    label: 'Quadrato',
    preview: (
      <svg viewBox="0 0 28 28" className="w-6 h-6">
        <rect x="3" y="3" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="4" />
      </svg>
    ),
  },
  {
    id: 'extra-rounded',
    label: 'Arrotondato',
    preview: (
      <svg viewBox="0 0 28 28" className="w-6 h-6">
        <rect x="3" y="3" width="22" height="22" rx="6" fill="none" stroke="currentColor" strokeWidth="4" />
      </svg>
    ),
  },
  {
    id: 'dot',
    label: 'Cerchio',
    preview: (
      <svg viewBox="0 0 28 28" className="w-6 h-6">
        <circle cx="14" cy="14" r="10.5" fill="none" stroke="currentColor" strokeWidth="4" />
      </svg>
    ),
  },
];

const CORNER_DOT_STYLES: { id: CornerDotStyleType; label: string; preview: React.ReactNode }[] = [
  {
    id: 'square',
    label: 'Quadrato',
    preview: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
        <rect x="5" y="5" width="14" height="14" rx="1" />
      </svg>
    ),
  },
  {
    id: 'dot',
    label: 'Cerchio',
    preview: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
        <circle cx="12" cy="12" r="7" />
      </svg>
    ),
  },
];

const FRAME_STYLES: { id: FrameStyleType; label: string }[] = [
  { id: 'none', label: 'Nessuna' },
  { id: 'bottom-banner', label: 'Etichetta Sotto' },
  { id: 'top-banner', label: 'Etichetta Sopra' },
  { id: 'bottom-card', label: 'Cornice Sotto' },
  { id: 'top-card', label: 'Cornice Sopra' },
  { id: 'badge', label: 'Badge Elegante' },
];

const FRAME_TEXT_PRESETS = ['SCANSIONAMI', 'Menu Digitale', 'Wi-Fi Ospiti', 'Visita il Sito'];

const FRAME_FONTS: { id: FrameFontFamily; label: string }[] = [
  { id: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans (Moderna)' },
  { id: 'DM Sans', label: 'DM Sans (Pulita)' },
  { id: 'Playfair Display', label: 'Playfair Display (Editoriale)' },
  { id: 'JetBrains Mono', label: 'JetBrains Mono (Tecnica)' },
  { id: 'Georgia', label: 'Georgia (Classica)' },
];

/**
 * Pannelli a fisarmonica per tutta la personalizzazione estetica del QR code:
 * Colori & Gradienti, Forme & Angoli, Logo Centrale & ECC, Cornici & Etichette.
 */
export const DesignControls: React.FC<DesignControlsProps> = ({ design, onChange }) => {
  const [openSection, setOpenSection] = useState<AccordionKey | null>('colors');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggle = (key: AccordionKey) => {
    setOpenSection((curr) => (curr === key ? null : key));
  };

  // Verifica il contrasto tra punti e sfondo (se non trasparente)
  const contrastRatio = design.transparentBg
    ? 21
    : getContrastRatio(design.dotsColor, design.bgColor);
  const hasLowContrast = !design.transparentBg && contrastRatio < 3.0;

  // Gestisce il caricamento di un file logo locale (PNG, JPG, SVG)
  const handleLogoFile = (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setUploadError('Formato non supportato. Usa un file PNG, JPG o SVG.');
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setUploadError('Il file supera il limite di 4 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (result) {
        onChange((prev) => ({
          ...prev,
          logoDataUrl: result,
          logoPresetId: null,
          logoName: file.name,
          // Impostazione automatica della correzione errori su H (30%) quando viene inserito un logo
          errorCorrectionLevel: 'H',
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const selectPresetLogo = (id: string, dataUrl: string, label: string) => {
    setUploadError(null);
    onChange((prev) => ({
      ...prev,
      logoDataUrl: dataUrl,
      logoPresetId: id,
      logoName: `Icona ${label}`,
      // Impostazione automatica della correzione errori su H (30%)
      errorCorrectionLevel: 'H',
    }));
  };

  const clearLogo = () => {
    setUploadError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    onChange((prev) => ({
      ...prev,
      logoDataUrl: null,
      logoPresetId: null,
      logoName: null,
    }));
  };

  return (
    <div className="space-y-3.5">
      {/* Sezione 2: Colori e Sfumature */}
      <AccordionSection
        id="section-colors"
        title="2. Colori e Sfumatura"
        subtitle="Personalizza punti, gradiente e sfondo"
        summary={design.transparentBg ? 'Sfondo trasparente' : design.useGradient ? 'Gradiente attivo' : design.dotsColor}
        icon={<Palette className="w-4 h-4" />}
        isOpen={openSection === 'colors'}
        onToggle={() => toggle('colors')}
      >
        <div className="space-y-5">
          <ColorInput
            label="Colore dei punti (principale)"
            value={design.dotsColor}
            onChange={(hex) => onChange((prev) => ({ ...prev, dotsColor: hex }))}
          />

          {/* Opzione Sfumatura / Gradiente */}
          <div className="pt-3 border-t border-slate-100 space-y-3.5">
            <label className="flex items-center justify-between gap-4 cursor-pointer select-none">
              <div>
                <span className="text-xs font-semibold text-slate-800 block">
                  Applica sfumatura ai punti (Gradiente)
                </span>
                <span className="text-xs text-slate-500">
                  Sfuma dal colore principale a un secondo colore
                </span>
              </div>
              <input
                type="checkbox"
                checked={design.useGradient}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, useGradient: e.target.checked }))
                }
                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
            </label>

            {design.useGradient && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="block text-xs font-medium text-slate-700 mb-1.5">
                      Tipo di sfumatura
                    </span>
                    <div className="inline-flex p-1 bg-white border border-slate-200 rounded-lg">
                      {(['linear', 'radial'] as const).map((gType) => (
                        <button
                          key={gType}
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({ ...prev, gradientType: gType }))
                          }
                          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                            design.gradientType === gType
                              ? 'bg-indigo-600 text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {gType === 'linear' ? 'Lineare' : 'Radiale'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {design.gradientType === 'linear' && (
                    <div className="flex-1 min-w-[160px]">
                      <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1.5">
                        <span>Angolo sfumatura</span>
                        <span className="font-mono tabular-nums text-slate-500">
                          {design.gradientRotation}°
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={360}
                        step={15}
                        value={design.gradientRotation}
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            gradientRotation: Number(e.target.value),
                          }))
                        }
                        className="w-full studio-slider"
                      />
                    </div>
                  )}
                </div>

                <ColorInput
                  label="Secondo colore sfumatura"
                  value={design.gradientColor2}
                  onChange={(hex) =>
                    onChange((prev) => ({ ...prev, gradientColor2: hex }))
                  }
                />
              </div>
            )}
          </div>

          {/* Sfondo e Trasparenza */}
          <div className="pt-3 border-t border-slate-100 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <ColorInput
                label="Colore dello sfondo"
                value={design.bgColor}
                disabled={design.transparentBg}
                presets={['#FFFFFF', '#F8FAFC', '#FEF9C3', '#EFF6FF', '#F1F5F9', '#0F172A']}
                onChange={(hex) => onChange((prev) => ({ ...prev, bgColor: hex }))}
              />

              <label className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer select-none pt-4">
                <input
                  type="checkbox"
                  checked={design.transparentBg}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, transparentBg: e.target.checked }))
                  }
                  className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Sfondo trasparente</span>
              </label>
            </div>

            {hasLowContrast && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Contrasto basso ({contrastRatio.toFixed(1)}:1). Per garantire una scansione
                  affidabile, scegli punti scuri su uno sfondo molto chiaro.
                </span>
              </div>
            )}
          </div>
        </div>
      </AccordionSection>

      {/* Sezione 3: Forme e Stile */}
      <AccordionSection
        id="section-shapes"
        title="3. Forme e Stile"
        subtitle="Modella punti interni, angoli esterni e pupille"
        summary={DOT_STYLES.find((d) => d.id === design.dotsType)?.label}
        icon={<Shapes className="w-4 h-4" />}
        isOpen={openSection === 'shapes'}
        onToggle={() => toggle('shapes')}
      >
        <div className="space-y-5">
          {/* Stile dei punti interni */}
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Stile dei punti interni
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {DOT_STYLES.map((style) => {
                const active = design.dotsType === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, dotsType: style.id }))
                    }
                    className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl border text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-700 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {style.preview}
                    <span className="text-[11px] whitespace-nowrap">{style.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Occhi esterni e interni */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-2">
                Angoli esterni (Occhi)
              </span>
              <div className="grid grid-cols-3 gap-2">
                {CORNER_SQUARE_STYLES.map((style) => {
                  const active = design.cornersSquareType === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({ ...prev, cornersSquareType: style.id }))
                      }
                      className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        active
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {style.preview}
                      <span className="text-[11px] whitespace-nowrap">{style.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-2">
                Angoli interni (Pupille)
              </span>
              <div className="grid grid-cols-2 gap-2">
                {CORNER_DOT_STYLES.map((style) => {
                  const active = design.cornersDotType === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({ ...prev, cornersDotType: style.id }))
                      }
                      className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        active
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {style.preview}
                      <span className="text-[11px] whitespace-nowrap">{style.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </AccordionSection>

      {/* Sezione 4: Logo Centrale */}
      <AccordionSection
        id="section-logo"
        title="4. Logo Centrale"
        subtitle="Carica un logo o scegli un'icona rapida"
        summary={design.logoName ? design.logoName : 'Nessun logo'}
        icon={<ImageIcon className="w-4 h-4" />}
        isOpen={openSection === 'logo'}
        onToggle={() => toggle('logo')}
      >
        <div className="space-y-5">
          {/* Upload immagine locale */}
          <div>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleLogoFile(e.dataTransfer.files?.[0]);
              }}
              className={`relative flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl border-2 border-dashed transition-colors ${
                isDragging
                  ? 'border-indigo-500 bg-indigo-50/50'
                  : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                {design.logoDataUrl ? (
                  <img
                    src={design.logoDataUrl}
                    alt="Anteprima logo selezionato"
                    className="w-12 h-12 rounded-xl object-contain bg-white border border-slate-200 p-1 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                    <Upload className="w-5 h-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate">
                    {design.logoName ? design.logoName : 'Carica il tuo logo (PNG, JPG, SVG)'}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Trascina un file qui oppure sfoglia dal dispositivo
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  onChange={(e) => handleLogoFile(e.target.files?.[0])}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap"
                >
                  {design.logoDataUrl ? 'Sostituisci' : 'Scegli file'}
                </button>
                {design.logoDataUrl && (
                  <button
                    type="button"
                    onClick={clearLogo}
                    title="Rimuovi logo"
                    aria-label="Rimuovi logo"
                    className="p-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {uploadError && (
              <p className="text-xs text-rose-600 mt-2">{uploadError}</p>
            )}
          </div>

          {/* Galleria rapida di 5 icone predefinite */}
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Galleria rapida icone
            </span>
            <div className="grid grid-cols-5 gap-2">
              {PRESET_LOGOS.map((preset) => {
                const isSelected = design.logoPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      isSelected
                        ? clearLogo()
                        : selectPresetLogo(preset.id, preset.dataUrl, preset.label)
                    }
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <img
                      src={preset.dataUrl}
                      alt={preset.label}
                      className="w-8 h-8 rounded-lg object-contain"
                    />
                    <span className="text-[11px] font-medium text-slate-700 whitespace-nowrap">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Controlli slider dimensione/margine logo */}
          {design.logoDataUrl && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1.5">
                  <span>Dimensione logo</span>
                  <span className="font-mono tabular-nums text-slate-500">
                    {Math.round(design.logoSize * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={0.45}
                  step={0.01}
                  value={design.logoSize}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      logoSize: Number(e.target.value),
                    }))
                  }
                  className="w-full studio-slider"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1.5">
                  <span>Margine attorno al logo</span>
                  <span className="font-mono tabular-nums text-slate-500">
                    {design.logoMargin} px
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  step={1}
                  value={design.logoMargin}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      logoMargin: Number(e.target.value),
                    }))
                  }
                  className="w-full studio-slider"
                />
              </div>

              <label className="sm:col-span-2 inline-flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={design.hideBackgroundDots}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      hideBackgroundDots: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Rimuovi i punti dietro al logo per un taglio pulito</span>
              </label>
            </div>
          )}

          {/* Correzione errori automatica su H quando c'è un logo */}
          <div className="pt-3 border-t border-slate-100">
            {design.logoDataUrl ? (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">
                    Correzione errori impostata su Livello H (30%)
                  </span>
                  <p className="text-emerald-800/90 mt-0.5">
                    Attivata automaticamente per garantire che il QR code resti sempre
                    scansionabile nonostante la presenza del logo centrale.
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-700">
                    Livello correzione errori
                  </span>
                  <span className="text-xs text-slate-500">
                    Maggiore tolleranza = moduli più fitti
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'L', label: 'L (7%)' },
                      { id: 'M', label: 'M (15%)' },
                      { id: 'Q', label: 'Q (25%)' },
                      { id: 'H', label: 'H (30%)' },
                    ] as { id: ErrorCorrectionLevel; label: string }[]
                  ).map((lvl) => {
                    const active = design.errorCorrectionLevel === lvl.id;
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            errorCorrectionLevel: lvl.id,
                          }))
                        }
                        className={`py-2 px-2 rounded-lg border text-xs font-mono tabular-nums font-medium transition-colors ${
                          active
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {lvl.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </AccordionSection>

      {/* Sezione 5: Cornici ed Etichette ("Collocabili") */}
      <AccordionSection
        id="section-frame"
        title="5. Cornici ed Etichette"
        subtitle="Aggiungi un invito alla scansione pronto per la stampa"
        summary={
          design.frameStyle === 'none'
            ? 'Nessuna cornice'
            : design.frameText || 'SCANSIONAMI'
        }
        icon={<Frame className="w-4 h-4" />}
        isOpen={openSection === 'frame'}
        onToggle={() => toggle('frame')}
      >
        <div className="space-y-5">
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Modello cornice
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {FRAME_STYLES.map((frame) => {
                const active = design.frameStyle === frame.id;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, frameStyle: frame.id }))
                    }
                    className={`px-3 py-2.5 rounded-xl border text-xs font-medium text-center whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-700 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {frame.label}
                  </button>
                );
              })}
            </div>
          </div>

          {design.frameStyle !== 'none' && (
            <div className="space-y-4 pt-3 border-t border-slate-100">
              <div>
                <label
                  htmlFor="frame-text-input"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Testo etichetta
                </label>
                <input
                  id="frame-text-input"
                  type="text"
                  maxLength={32}
                  placeholder="SCANSIONAMI"
                  value={design.frameText}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, frameText: e.target.value }))
                  }
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[11px] text-slate-500 mr-1">Suggerimenti:</span>
                  {FRAME_TEXT_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({ ...prev, frameText: preset }))
                      }
                      className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200/80 text-[11px] font-medium text-slate-700 transition-colors"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ColorInput
                  label="Colore cornice"
                  value={design.frameColor}
                  presets={['#0F172A', '#4F46E5', '#2563EB', '#059669', '#E11D48', '#1E293B']}
                  onChange={(hex) =>
                    onChange((prev) => ({ ...prev, frameColor: hex }))
                  }
                />
                <ColorInput
                  label="Colore testo etichetta"
                  value={design.frameTextColor}
                  presets={['#FFFFFF', '#0F172A', '#FEF08A', '#E0E7FF', '#F8FAFC', '#000000']}
                  onChange={(hex) =>
                    onChange((prev) => ({ ...prev, frameTextColor: hex }))
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="frame-font-select"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Carattere tipografico (Font)
                </label>
                <select
                  id="frame-font-select"
                  value={design.frameFont}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      frameFont: e.target.value as FrameFontFamily,
                    }))
                  }
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {FRAME_FONTS.map((font) => (
                    <option key={font.id} value={font.id}>
                      {font.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </AccordionSection>
    </div>
  );
};
