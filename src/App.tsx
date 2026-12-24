import {ArrowLeft, ArrowRight} from 'lucide-react';
import {Sidebar} from './components/Sidebar';
import {ICHO_SPEC, SECTION_ORDER} from './data/ichoSpec';
import {BinaryProjectionsPage} from './pages/BinaryProjectionsPage';
import {GibbsConvexHullsPage} from './pages/GibbsConvexHullsPage';
import {OverviewPage} from './pages/OverviewPage';
import {PurePhasesPage} from './pages/PurePhasesPage';
import {SolidLiquidPage} from './pages/SolidLiquidPage';
import {SolutionsActivityPage} from './pages/SolutionsActivityPage';
import {TernaryTrianglesPage} from './pages/TernaryTrianglesPage';
import {useThermoState} from './state/useThermoState';

export default function App() {
  const {
    state,
    setActiveSection,
    setTemperatureK,
    setPressureBar,
    setCompositionX,
    setOmegaKJ,
    setAsymmetryKJ,
    setPurePhaseMode,
    setBinaryMode,
    setSolidLiquidMode,
    setSolidTempK,
    setTernaryMode,
    setTernaryCoord,
    setShowSpinodal,
    resetAll,
  } = useThermoState();

  const currentIdx =
    state.activeSection === 'overview'
      ? -1
      : SECTION_ORDER.indexOf(state.activeSection);
  const isOverview = state.activeSection === 'overview';
  const prevId = currentIdx > 0 ? SECTION_ORDER[currentIdx - 1] : null;
  const nextId =
    currentIdx >= 0 && currentIdx < SECTION_ORDER.length - 1
      ? SECTION_ORDER[currentIdx + 1]
      : null;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar
        state={state}
        onSelectSection={setActiveSection}
        onReset={resetAll}
      />

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-6 lg:py-9 max-w-6xl mx-auto w-full">
        {state.activeSection === 'overview' && (
          <OverviewPage
            onSelectSection={(id) => {
              setActiveSection(id);
              window.scrollTo({top: 0, behavior: 'smooth'});
            }}
          />
        )}

        {state.activeSection === 'pure_phase_boundaries' && (
          <PurePhasesPage
            state={state}
            onChangeMode={setPurePhaseMode}
            onChangeTemp={setTemperatureK}
            onChangePressure={setPressureBar}
          />
        )}

        {state.activeSection === 'solutions_activity' && (
          <SolutionsActivityPage
            state={state}
            onChangeTemp={setTemperatureK}
            onChangeOmega={setOmegaKJ}
            onChangeX={setCompositionX}
          />
        )}

        {state.activeSection === 'gibbs_convex_hulls' && (
          <GibbsConvexHullsPage
            state={state}
            onChangeTemp={setTemperatureK}
            onChangeX={setCompositionX}
            onChangeOmega={setOmegaKJ}
            onChangeAsymmetry={setAsymmetryKJ}
            onToggleSpinodal={setShowSpinodal}
          />
        )}

        {state.activeSection === 'binary_projections' && (
          <BinaryProjectionsPage
            state={state}
            onChangeMode={setBinaryMode}
            onChangePressure={setPressureBar}
            onChangeX={setCompositionX}
          />
        )}

        {state.activeSection === 'solid_liquid_topologies' && (
          <SolidLiquidPage
            state={state}
            onChangeMode={setSolidLiquidMode}
            onChangeSolidTemp={setSolidTempK}
            onChangeX={setCompositionX}
          />
        )}

        {state.activeSection === 'ternary_triangles' && (
          <TernaryTrianglesPage
            state={state}
            onChangeMode={setTernaryMode}
            onChangeCoord={setTernaryCoord}
          />
        )}

        {!isOverview && (
          <nav
            aria-label="Chapter sequence"
            className="mt-12 pt-6 border-t border-[#E2E8F0] flex items-center justify-between gap-4"
          >
            {prevId ? (
              <button
                type="button"
                onClick={() => {
                  setActiveSection(prevId);
                  window.scrollTo({top: 0, behavior: 'smooth'});
                }}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#334155] hover:text-[#1D4ED8] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous: {ICHO_SPEC[prevId].shortLabel}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setActiveSection('overview');
                  window.scrollTo({top: 0, behavior: 'smooth'});
                }}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#334155] hover:text-[#1D4ED8] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Overview</span>
              </button>
            )}

            {nextId ? (
              <button
                type="button"
                onClick={() => {
                  setActiveSection(nextId);
                  window.scrollTo({top: 0, behavior: 'smooth'});
                }}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#1D4ED8] hover:text-[#1E40AF] transition-colors cursor-pointer"
              >
                <span>Next: {ICHO_SPEC[nextId].shortLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <span />
            )}
          </nav>
        )}
      </main>
    </div>
  );
}
