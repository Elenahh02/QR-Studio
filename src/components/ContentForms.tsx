import React, { useState } from 'react';
import {
  Link2,
  Type,
  Wifi,
  Contact,
  Mail,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { QrContentState, QrContentType, WifiEncryption } from '../types/qr';
import { PayloadResult } from '../utils/qrPayload';

interface ContentFormsProps {
  content: QrContentState;
  onChange: (next: QrContentState) => void;
  payloadResult: PayloadResult;
}

const CONTENT_TABS: { id: QrContentType; label: string; icon: React.ReactNode }[] = [
  { id: 'url', label: 'URL / Sito', icon: <Link2 className="w-4 h-4" /> },
  { id: 'text', label: 'Testo', icon: <Type className="w-4 h-4" /> },
  { id: 'wifi', label: 'Wi-Fi', icon: <Wifi className="w-4 h-4" /> },
  { id: 'vcard', label: 'vCard', icon: <Contact className="w-4 h-4" /> },
  { id: 'email', label: 'Email', icon: <Mail className="w-4 h-4" /> },
];

/**
 * Selettore della tipologia di QR code e moduli di inserimento dati
 * con validazione in tempo reale.
 */
export const ContentForms: React.FC<ContentFormsProps> = ({
  content,
  onChange,
  payloadResult,
}) => {
  const [showWifiPass, setShowWifiPass] = useState(false);

  const setType = (type: QrContentType) => {
    onChange({ ...content, type });
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-[15px] font-semibold text-slate-900">
            1. Contenuto del QR Code
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Scegli il formato e inserisci le informazioni da codificare
          </p>
        </div>
        {payloadResult.isValid ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Pronto per la scansione
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
            <AlertCircle className="w-3.5 h-3.5" />
            Completa i campi richiesti
          </span>
        )}
      </div>

      {/* Tab di selezione formato */}
      <div
        role="tablist"
        aria-label="Tipologia contenuto QR"
        className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl mb-5 overflow-x-auto"
      >
        {CONTENT_TABS.map((tab) => {
          const isActive = content.type === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setType(tab.id)}
              className={`flex-1 min-w-fit flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isActive
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Modulo URL / Sito Web */}
      {content.type === 'url' && (
        <div className="space-y-2">
          <label htmlFor="qr-url-input" className="block text-xs font-medium text-slate-700">
            Indirizzo web (URL)
          </label>
          <input
            id="qr-url-input"
            type="url"
            placeholder="https://www.tuosito.it"
            value={content.url.url}
            onChange={(e) =>
              onChange({ ...content, url: { url: e.target.value } })
            }
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          {payloadResult.validationMessage && (
            <p className="flex items-center gap-1.5 text-xs text-amber-700 pt-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{payloadResult.validationMessage}</span>
            </p>
          )}
        </div>
      )}

      {/* Modulo Testo semplice */}
      {content.type === 'text' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="qr-text-input" className="block text-xs font-medium text-slate-700">
              Testo libero
            </label>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {content.text.text.length} caratteri
            </span>
          </div>
          <textarea
            id="qr-text-input"
            rows={4}
            placeholder="Scrivi qui un messaggio, un codice promozionale o delle istruzioni..."
            value={content.text.text}
            onChange={(e) =>
              onChange({ ...content, text: { text: e.target.value } })
            }
            className="w-full p-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-y"
          />
          {!payloadResult.isValid && payloadResult.validationMessage && (
            <p className="flex items-center gap-1.5 text-xs text-amber-700">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{payloadResult.validationMessage}</span>
            </p>
          )}
        </div>
      )}

      {/* Modulo Wi-Fi */}
      {content.type === 'wifi' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="wifi-ssid" className="block text-xs font-medium text-slate-700 mb-1.5">
                Nome Rete (SSID)
              </label>
              <input
                id="wifi-ssid"
                type="text"
                placeholder="Es. Studio_Ospiti"
                value={content.wifi.ssid}
                onChange={(e) =>
                  onChange({
                    ...content,
                    wifi: { ...content.wifi, ssid: e.target.value },
                  })
                }
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="wifi-enc" className="block text-xs font-medium text-slate-700 mb-1.5">
                Tipo di crittografia
              </label>
              <select
                id="wifi-enc"
                value={content.wifi.encryption}
                onChange={(e) =>
                  onChange({
                    ...content,
                    wifi: {
                      ...content.wifi,
                      encryption: e.target.value as WifiEncryption,
                    },
                  })
                }
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Nessuna (Rete aperta)</option>
              </select>
            </div>
          </div>

          {content.wifi.encryption !== 'nopass' && (
            <div>
              <label htmlFor="wifi-pass" className="block text-xs font-medium text-slate-700 mb-1.5">
                Password Wi-Fi
              </label>
              <div className="relative">
                <input
                  id="wifi-pass"
                  type={showWifiPass ? 'text' : 'password'}
                  placeholder="Inserisci la password della rete"
                  value={content.wifi.password}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      wifi: { ...content.wifi, password: e.target.value },
                    })
                  }
                  className="w-full h-11 pl-3.5 pr-11 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowWifiPass(!showWifiPass)}
                  aria-label={showWifiPass ? 'Nascondi password' : 'Mostra password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-700 rounded-lg"
                >
                  {showWifiPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <label className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={content.wifi.hidden}
              onChange={(e) =>
                onChange({
                  ...content,
                  wifi: { ...content.wifi, hidden: e.target.checked },
                })
              }
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Rete nascosta (SSID non visibile pubblicamente)</span>
          </label>

          {!payloadResult.isValid && payloadResult.validationMessage && (
            <p className="flex items-center gap-1.5 text-xs text-amber-700">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{payloadResult.validationMessage}</span>
            </p>
          )}
        </div>
      )}

      {/* Modulo vCard / Contatto */}
      {content.type === 'vcard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="vc-first" className="block text-xs font-medium text-slate-700 mb-1.5">
                Nome
              </label>
              <input
                id="vc-first"
                type="text"
                placeholder="Mario"
                value={content.vcard.firstName}
                onChange={(e) =>
                  onChange({
                    ...content,
                    vcard: { ...content.vcard, firstName: e.target.value },
                  })
                }
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="vc-last" className="block text-xs font-medium text-slate-700 mb-1.5">
                Cognome
              </label>
              <input
                id="vc-last"
                type="text"
                placeholder="Rossi"
                value={content.vcard.lastName}
                onChange={(e) =>
                  onChange({
                    ...content,
                    vcard: { ...content.vcard, lastName: e.target.value },
                  })
                }
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="vc-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
                Telefono
              </label>
              <input
                id="vc-phone"
                type="tel"
                placeholder="+39 333 1234567"
                value={content.vcard.phone}
                onChange={(e) =>
                  onChange({
                    ...content,
                    vcard: { ...content.vcard, phone: e.target.value },
                  })
                }
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="vc-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                Email
              </label>
              <input
                id="vc-email"
                type="email"
                placeholder="mario.rossi@azienda.it"
                value={content.vcard.email}
                onChange={(e) =>
                  onChange({
                    ...content,
                    vcard: { ...content.vcard, email: e.target.value },
                  })
                }
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="vc-company" className="block text-xs font-medium text-slate-700 mb-1.5">
                Azienda
              </label>
              <input
                id="vc-company"
                type="text"
                placeholder="Studio Rossi Srl"
                value={content.vcard.company}
                onChange={(e) =>
                  onChange({
                    ...content,
                    vcard: { ...content.vcard, company: e.target.value },
                  })
                }
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="vc-role" className="block text-xs font-medium text-slate-700 mb-1.5">
                Ruolo (opzionale)
              </label>
              <input
                id="vc-role"
                type="text"
                placeholder="Direttore Commerciale"
                value={content.vcard.role}
                onChange={(e) =>
                  onChange({
                    ...content,
                    vcard: { ...content.vcard, role: e.target.value },
                  })
                }
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {!payloadResult.isValid && payloadResult.validationMessage && (
            <p className="flex items-center gap-1.5 text-xs text-amber-700">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{payloadResult.validationMessage}</span>
            </p>
          )}
        </div>
      )}

      {/* Modulo Email */}
      {content.type === 'email' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="email-to" className="block text-xs font-medium text-slate-700 mb-1.5">
                Destinatario
              </label>
              <input
                id="email-to"
                type="email"
                placeholder="contatti@tuosito.it"
                value={content.email.to}
                onChange={(e) =>
                  onChange({
                    ...content,
                    email: { ...content.email, to: e.target.value },
                  })
                }
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="email-subject" className="block text-xs font-medium text-slate-700 mb-1.5">
                Oggetto
              </label>
              <input
                id="email-subject"
                type="text"
                placeholder="Richiesta informazioni"
                value={content.email.subject}
                onChange={(e) =>
                  onChange({
                    ...content,
                    email: { ...content.email, subject: e.target.value },
                  })
                }
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="email-body" className="block text-xs font-medium text-slate-700 mb-1.5">
              Messaggio precompilato
            </label>
            <textarea
              id="email-body"
              rows={3}
              placeholder="Salve, vorrei ricevere maggiori dettagli su..."
              value={content.email.body}
              onChange={(e) =>
                onChange({
                  ...content,
                  email: { ...content.email, body: e.target.value },
                })
              }
              className="w-full p-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
            />
          </div>

          {!payloadResult.isValid && payloadResult.validationMessage && (
            <p className="flex items-center gap-1.5 text-xs text-amber-700">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{payloadResult.validationMessage}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
};
