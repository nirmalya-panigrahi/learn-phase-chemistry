import {useCallback, useState} from 'react';
import {clampToSimplex} from '../math/ternary';
import type {
  BinaryMode,
  PurePhaseMode,
  SectionId,
  SharedThermoState,
  SolidLiquidMode,
  TernaryCoord,
  TernaryMode,
} from '../types/thermo';

export const DEFAULT_THERMO_STATE: SharedThermoState = {
  activeSection: 'overview',
  temperatureK: 480,
  pressureBar: 1.0,
  compositionX: 0.36,
  omegaKJ: 10.0,
  asymmetryKJ: 0.8,
  purePhaseMode: 'normal',
  binaryMode: 'pos_azeo',
  solidLiquidMode: 'congruent',
  solidTempK: 820,
  ternaryMode: 'binodal_tielines',
  ternaryCoord: {a: 0.24, b: 0.44, c: 0.32},
  showSpinodal: true,
};

export function useThermoState() {
  const [state, setState] = useState<SharedThermoState>(DEFAULT_THERMO_STATE);

  const setActiveSection = useCallback((activeSection: SectionId) => {
    setState((prev) => ({...prev, activeSection}));
  }, []);

  const setTemperatureK = useCallback((temperatureK: number) => {
    if (!Number.isFinite(temperatureK)) return;
    setState((prev) => ({
      ...prev,
      temperatureK: Math.max(220, Math.min(780, temperatureK)),
    }));
  }, []);

  const setPressureBar = useCallback((pressureBar: number) => {
    if (!Number.isFinite(pressureBar)) return;
    setState((prev) => ({
      ...prev,
      pressureBar: Math.max(0.05, Math.min(8.0, pressureBar)),
    }));
  }, []);

  const setCompositionX = useCallback((compositionX: number) => {
    if (!Number.isFinite(compositionX)) return;
    setState((prev) => ({
      ...prev,
      compositionX: Math.max(0.02, Math.min(0.98, compositionX)),
    }));
  }, []);

  const setOmegaKJ = useCallback((omegaKJ: number) => {
    if (!Number.isFinite(omegaKJ)) return;
    setState((prev) => ({
      ...prev,
      omegaKJ: Math.max(0, Math.min(14.0, omegaKJ)),
    }));
  }, []);

  const setAsymmetryKJ = useCallback((asymmetryKJ: number) => {
    if (!Number.isFinite(asymmetryKJ)) return;
    setState((prev) => ({
      ...prev,
      asymmetryKJ: Math.max(-4.0, Math.min(4.0, asymmetryKJ)),
    }));
  }, []);

  const setPurePhaseMode = useCallback((purePhaseMode: PurePhaseMode) => {
    setState((prev) => ({...prev, purePhaseMode}));
  }, []);

  const setBinaryMode = useCallback((binaryMode: BinaryMode) => {
    setState((prev) => ({...prev, binaryMode}));
  }, []);

  const setSolidLiquidMode = useCallback((solidLiquidMode: SolidLiquidMode) => {
    setState((prev) => ({
      ...prev,
      solidLiquidMode,
      solidTempK:
        solidLiquidMode === 'eutectic'
          ? 760
          : solidLiquidMode === 'congruent'
            ? 840
            : 810,
    }));
  }, []);

  const setSolidTempK = useCallback((solidTempK: number) => {
    if (!Number.isFinite(solidTempK)) return;
    setState((prev) => ({
      ...prev,
      solidTempK: Math.max(520, Math.min(1160, solidTempK)),
    }));
  }, []);

  const setTernaryMode = useCallback((ternaryMode: TernaryMode) => {
    setState((prev) => ({...prev, ternaryMode}));
  }, []);

  const setTernaryCoord = useCallback((coord: TernaryCoord) => {
    const safe = clampToSimplex(coord);
    setState((prev) => ({...prev, ternaryCoord: safe}));
  }, []);

  const setShowSpinodal = useCallback((showSpinodal: boolean) => {
    setState((prev) => ({...prev, showSpinodal}));
  }, []);

  const resetAll = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_THERMO_STATE,
      activeSection: prev.activeSection,
    }));
  }, []);

  return {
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
  };
}
