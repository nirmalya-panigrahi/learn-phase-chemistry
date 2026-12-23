import {RotateCcw, Menu, X} from 'lucide-react';
import {useState} from 'react';
import {ICHO_SPEC, SECTION_ORDER} from '../data/ichoSpec';
import type {SectionId, SharedThermoState} from '../types/thermo';

interface SidebarProps {
  state: SharedThermoState;
  onSelectSection: (section: SectionId) => void;
  onReset: () => void;
}

/**
 * Editorial left-rail navigation replacing the top navigation bar.
 * On mobile/tablet, renders a non-sticky inline menu trigger & collapsible drawer
 * so the canvas occupies full viewport height without any persistent top bar.
 */
export function Sidebar({state, onSelectSection, onReset}: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeLabel =
    state.activeSection === 'overview'
      ? 'Overview'
      : `${ICHO_SPEC[state.activeSection].chapter}. ${ICHO_SPEC[state.activeSection].shortLabel}`;

  const renderNavBody = (closeOnSelect: boolean) => (
    <div className="flex flex-col h-full justify-between gap-6">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onSelectSection('overview');
              if (closeOnSelect) setMobileOpen(false);
            }}
            className="text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] rounded"
          >
            <div className="font-display text-lg font-semibold tracking-tight text-[#0F172A] leading-tight">
              IChO Phase Atlas
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">
              Olympiad Equilibria
            </div>
          </button>
          {closeOnSelect && (
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded-md text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Chapters & Lemmas */}
        <nav aria-label="Chapters" className="space-y-1">
          <button
            type="button"
            aria-current={state.activeSection === 'overview' ? 'page' : undefined}
            onClick={() => {
              onSelectSection('overview');
              if (closeOnSelect) setMobileOpen(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors cursor-pointer ${
              state.activeSection === 'overview'
                ? 'bg-[#1D4ED8]/8 text-[#1D4ED8] font-semibold'
                : 'text-[#334155] hover:bg-[#F1F5F9] font-medium'
            }`}
          >
            Overview
          </button>

          <div className="pt-2 mt-2 border-t border-[#F1F5F9] space-y-1">
            {SECTION_ORDER.map((id) => {
            const spec = ICHO_SPEC[id];
            const isActive = id === state.activeSection;
            return (
              <div key={id} className="space-y-1">
                <button
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    onSelectSection(id);
                    if (closeOnSelect) setMobileOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-baseline gap-2.5 cursor-pointer ${
                    isActive
                      ? 'bg-[#1D4ED8]/8 text-[#1D4ED8] font-semibold'
                      : 'text-[#334155] hover:bg-[#F1F5F9] font-medium'
                  }`}
                >
                  <span className="font-mono text-[11px] tabular-nums opacity-70">
                    {spec.chapter}
                  </span>
                  <span className="leading-snug">{spec.shortLabel}</span>
                </button>

                {isActive && (
                  <ul className="pl-9 pr-2 pb-1 space-y-1">
                    {spec.lemmas.map((lemma) => (
                      <li key={lemma.id}>
                        <a
                          href={`#lemma-${lemma.id}`}
                          onClick={() => {
                            if (closeOnSelect) setMobileOpen(false);
                          }}
                          className="block text-[12px] leading-snug text-[#64748B] hover:text-[#0F172A] py-0.5 transition-colors"
                        >
                          {lemma.name}
                        </a>
                      </li>
                    ))}
                    <li className="pt-1 mt-1 border-t border-[#F1F5F9]">
                      <a
                        href="#solved-problems"
                        onClick={() => {
                          if (closeOnSelect) setMobileOpen(false);
                        }}
                        className="block text-[12px] leading-snug font-medium text-[#1D4ED8] hover:text-[#1E40AF] py-0.5 transition-colors"
                      >
                        Solved IChO Problems
                      </a>
                    </li>
                  </ul>
                )}
              </div>
            );
            })}
          </div>
        </nav>
      </div>

      {/* Bottom shared state snapshot + Reset */}
      <div className="space-y-4 pt-5 border-t border-[#E2E8F0]">
        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-[#64748B]">
            Shared state
          </div>
          <dl className="grid grid-cols-3 gap-2 font-mono tabular-nums text-xs">
            <div>
              <dt className="text-[10px] text-[#64748B]">T</dt>
              <dd className="text-[#0F172A] font-medium">
                {state.temperatureK.toFixed(0)} K
              </dd>
            </div>
            <div>
              <dt className="text-[10px] text-[#64748B]">P</dt>
              <dd className="text-[#0F172A] font-medium">
                {state.pressureBar.toFixed(1)} bar
              </dd>
            </div>
            <div>
              <dt className="text-[10px] text-[#64748B]">x₀</dt>
              <dd className="text-[#0F172A] font-medium">
                {state.compositionX.toFixed(2)}
              </dd>
            </div>
          </dl>
        </div>

        <button
          type="button"
          onClick={() => {
            onReset();
            if (closeOnSelect) setMobileOpen(false);
          }}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#FFFFFF] bg-[#0F172A] hover:bg-[#1E293B] rounded-md transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset State
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Left Sidebar Rail */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-[#E2E8F0] bg-[#FFFFFF] p-5 sticky top-0 h-screen overflow-y-auto">
        {renderNavBody(false)}
      </aside>

      {/* Mobile / Tablet Inline Chapter Bar (non-sticky, no top nav bar) */}
      <div className="lg:hidden px-4 pt-4 pb-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#0F172A] bg-[#FFFFFF] border border-[#E2E8F0] rounded-md cursor-pointer"
          aria-expanded={mobileOpen}
        >
          <Menu className="w-4 h-4" aria-hidden="true" />
          <span>{activeLabel}</span>
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#334155] bg-[#FFFFFF] border border-[#E2E8F0] rounded-md cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset State
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Chapter navigation"
        >
          <div
            className="fixed inset-0 bg-[#0F172A]/30 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] bg-[#FFFFFF] border-r border-[#E2E8F0] p-5 h-full overflow-y-auto shadow-lg">
            {renderNavBody(true)}
          </div>
        </div>
      )}
    </>
  );
}
