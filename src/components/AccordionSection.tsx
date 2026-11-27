import React from 'react';
import { ChevronDown } from 'lucide-react';

interface AccordionSectionProps {
  id: string;
  title: string;
  subtitle?: string;
  summary?: string;
  icon: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

/**
 * Pannello a fisarmonica (accordion) riutilizzabile per organizzare
 * le sezioni di personalizzazione nella colonna sinistra.
 */
export const AccordionSection: React.FC<AccordionSectionProps> = ({
  id,
  title,
  subtitle,
  summary,
  icon,
  isOpen,
  onToggle,
  children,
}) => {
  return (
    <section
      id={id}
      className="bg-white border border-slate-200/90 rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden transition-shadow duration-150"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={`${id}-panel`}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-inset"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
            {icon}
          </div>
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-slate-900 leading-tight truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {summary && (
            <span className="hidden sm:inline text-xs font-medium text-slate-500 whitespace-nowrap">
              {summary}
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-indigo-600' : ''
            }`}
          />
        </div>
      </button>

      {isOpen && (
        <div
          id={`${id}-panel`}
          className="px-5 pb-5 pt-3 border-t border-slate-100"
        >
          {children}
        </div>
      )}
    </section>
  );
};
