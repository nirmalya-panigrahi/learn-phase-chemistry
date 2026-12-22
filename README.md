# IChO Phase Equilibria and Gibbs Landscapes

![React](https://img.shields.io/badge/React-19-1D4ED8?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![KaTeX](https://img.shields.io/badge/Math-KaTeX-0F766E?style=flat-square)
![Vitest](https://img.shields.io/badge/Tests-Vitest-B45309?style=flat-square)

An Olympiad-level interactive thermodynamics studio organized with a clean left-rail chapter sidebar (no top navigation bar). Shared state variables ($T$, $P$, composition $\mathbf{x}$, interaction parameters, and model modes) couple Gibbs free-energy landscapes directly to phase projections, lemma derivations, and self-check verification drills.

## Core Modules

1. **Gibbs Landscapes & Convex Hulls (`gibbs_convex_hulls`)** — Regular solution $G_m(x,T)$, manual tangent ruler with live chemical potential residuals $|\mu_i^\alpha - \mu_i^\beta|$, $\Omega / RT$ indicator, binodal vs. spinodal dome, and two-parameter Margules Gibbs–Duhem area test.
2. **Binary Projections & Non-Ideal Extremes (`binary_projections`)** — Ideal, minimum/maximum azeotrope, and hetero-azeotrope $T$–$x$–$y$ diagrams, molar lever-rule balance, pressure-swing shift, coupled $y$–$x$ curve, and RK4 Rayleigh differential distillation residue paths.
3. **Solid-Liquid Topologies & Compounds (`solid_liquid_topologies`)** — Lower convex hull phase maps for eutectic, congruent compound, and incongruent peritectic systems with adjustable compound $\Delta_f G_{AB}$, Schröder–van Laar ideal liquidus overlay, and coupled Tammann thermal-arrest triangles.
4. **Ternary Gibbs Triangles & Tie-Simplices (`ternary_triangles`)** — Barycentric coordinates with Viviani projections, Type-I binodal tie-lines and plait point, Alkemade compatibility sub-triangles, distillation boundary residue curves, and isothermal evaporation rays from apex $A$ ($\text{H}_2\text{O}$).

## Architecture

```mermaid
flowchart LR
  Sidebar[Editorial Left Sidebar\nChapters · Lemmas · Shared State] --> App[App.tsx]
  State[useThermoState\nShared T, P, x, Ω, Modes] --> App

  App --> P1[GibbsConvexHullsPage]
  App --> P2[BinaryProjectionsPage]
  App --> P3[SolidLiquidPage]
  App --> P4[TernaryTrianglesPage]

  Spec[ichoSpec.ts\nLemmas · Invariants · Drills] --> LS[LemmaSection]
  P1 --> LS
  P2 --> LS
  P3 --> LS
  P4 --> LS

  subgraph MathEngine [Pure Thermodynamic Math Engine]
    CH[convexHull.ts]
    GL[gibbsLandscape.ts]
    GD[gibbsDuhem.ts]
    BV[binaryVle.ts]
    RY[rayleigh.ts]
    SL[solidLiquid.ts]
    SV[schroderVanLaar.ts]
    TN[ternary.ts]
  end

  P1 --> GL & GD
  P2 --> BV & RY
  P3 --> SL & SV
  P4 --> TN
```

## Scripts

```bash
npm install   # Install dependencies
npm run dev   # Start Vite dev server on port 3000
npm run lint  # TypeScript check (tsc --noEmit)
npm test      # Run Vitest unit & integration suite
npm run build # Build static bundle for GitHub Pages
```
