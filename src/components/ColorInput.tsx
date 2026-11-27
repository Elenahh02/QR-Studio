import React, { useState, useEffect } from 'react';

interface ColorInputProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  disabled?: boolean;
  presets?: string[];
}

const DEFAULT_SWATCHES = ['#0F172A', '#4F46E5', '#2563EB', '#059669', '#E11D48', '#D97706'];

/**
 * Controllo colore completo: combina selettore nativo, campo esadecimale sincronizzato
 * e campioni rapidi per una selezione precisa.
 */
export const ColorInput: React.FC<ColorInputProps> = ({
  label,
  value,
  onChange,
  disabled = false,
  presets = DEFAULT_SWATCHES,
}) => {
  const [hexDraft, setHexDraft] = useState(value.toUpperCase());

  useEffect(() => {
    setHexDraft(value.toUpperCase());
  }, [value]);

  const handleTextChange = (raw: string) => {
    const upper = raw.toUpperCase();
    setHexDraft(upper);
    if (/^#[0-9A-F]{6}$/.test(upper)) {
      onChange(upper);
    }
  };

  const handleBlur = () => {
    // Ripristina l'ultimo valore valido se l'utente ha lasciato un esadecimale incompleto
    if (!/^#[0-9A-F]{6}$/.test(hexDraft)) {
      setHexDraft(value.toUpperCase());
    }
  };

  return (
    <div className={disabled ? 'opacity-50 pointer-events-none' : ''}>
      <label className="block text-xs font-medium text-slate-700 mb-1.5">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <div className="relative flex items-center w-10 h-10 rounded-lg border border-slate-200 overflow-hidden shrink-0 shadow-xs bg-white">
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            disabled={disabled}
            aria-label={label}
            className="absolute inset-0 w-[150%] h-[150%] -top-1/4 -left-1/4 cursor-pointer border-0 p-0"
          />
        </div>
        <input
          type="text"
          value={hexDraft}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={handleBlur}
          maxLength={7}
          disabled={disabled}
          spellCheck={false}
          aria-label={`${label} esadecimale`}
          className="w-28 h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm font-mono tabular-nums text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
        <div className="hidden sm:flex items-center gap-1.5 ml-1">
          {presets.map((swatch) => {
            const active = value.toUpperCase() === swatch.toUpperCase();
            return (
              <button
                key={swatch}
                type="button"
                onClick={() => onChange(swatch)}
                title={`Seleziona ${swatch}`}
                aria-label={`Seleziona colore ${swatch}`}
                className={`w-6 h-6 rounded-md border transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  active ? 'ring-2 ring-indigo-600 ring-offset-1 border-white' : 'border-slate-200'
                }`}
                style={{ backgroundColor: swatch }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
