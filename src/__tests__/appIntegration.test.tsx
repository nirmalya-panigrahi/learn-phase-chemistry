import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';
import App from '../App';

describe('IChO Phase Atlas integration flows', () => {
  it('renders Hero Overview page on load with introductory concepts and no top nav bar', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('navigation', {name: 'Chapters'})).toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', {name: 'Primary sections'})
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /See every phase diagram as a Gibbs surface/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Explore the Four Modules/i)
    ).toBeInTheDocument();

    // Primary hero CTA launches Chapter 01
    await user.click(screen.getByRole('button', {name: /Start Chapter 01/i}));
    expect(
      screen.getByRole('heading', {name: /Gibbs Landscapes and Convex Hulls/i})
    ).toBeInTheDocument();
  });

  it('reveals verification drill answers and toggles manual tangent ruler', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', {name: /Start Chapter 01/i}));

    const rulerToggle = screen.getByRole('checkbox', {
      name: /Manual tangent ruler/i,
    });
    await user.click(rulerToggle);
    expect(screen.getByLabelText(/Ruler xα/i)).toBeInTheDocument();

    const showButtons = screen.getAllByRole('button', {
      name: /Show expected check/i,
    });
    await user.click(showButtons[0]);
    expect(screen.getAllByText(/x_α ≈ 0.145/i).length).toBeGreaterThanOrEqual(1);
  });

  it('navigates across all four chapters via sidebar links and switches sub-modes', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', {name: /02\s*Binary/i}));
    expect(
      screen.getByRole('heading', {
        name: /Binary Projections and Non-Ideal Extremes/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Rayleigh Differential Distillation Residue Path/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', {name: 'Hetero-Azeotrope'}));
    expect(screen.getByText(/L₁ \+ L₂ immiscible gap/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /03\s*Solid-Liquid/i}));
    expect(
      screen.getByRole('heading', {
        name: /Solid-Liquid Topologies and Compounds/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Tammann Thermal-Arrest Triangle/i)
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('checkbox', {name: /Overlay Schröder–van Laar/i})
    );
    expect(screen.getByText(/Ideal eutectic:/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /04\s*Ternary/i}));
    expect(
      screen.getByRole('heading', {
        name: /Ternary Gibbs Triangles and Tie-Simplices/i,
      })
    ).toBeInTheDocument();
    await user.click(screen.getByRole('tab', {name: 'Alkemade Tie-Triangles'}));
    expect(
      screen.getAllByText(/Active tie-triangle/i).length
    ).toBeGreaterThanOrEqual(1);
  });

  it('resets shared state back to defaults using Reset State button', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', {name: /Start Chapter 01/i}));

    const checkbox = screen.getByRole('checkbox', {
      name: /Show spinodal region/i,
    });
    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();

    const resetBtns = screen.getAllByRole('button', {name: /Reset State/i});
    await user.click(resetBtns[0]);
    expect(checkbox).toBeChecked();
  });

  it('provides an interactive practice question for every single lemma', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', {name: /Start Chapter 01/i}));

    const {ICHO_SPEC, SECTION_ORDER} = await import('../data/ichoSpec');
    const {LEMMA_QUESTIONS} = await import('../data/lemmaQuestions');
    for (const secId of SECTION_ORDER) {
      for (const lemma of ICHO_SPEC[secId].lemmas) {
        const q = LEMMA_QUESTIONS[lemma.id];
        expect(q, `Missing question for ${lemma.id}`).toBeDefined();
        expect(q.options.length).toBe(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
        expect(q.prompt.length).toBeGreaterThan(10);
        expect(q.explanation.length).toBeGreaterThan(10);
      }
    }

    const radios = screen.getAllByRole('radio');
    await user.click(radios[1]);
    expect(screen.getByText(/● Correct\./i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /Try again/i}));
    expect(screen.queryByText(/● Correct\./i)).not.toBeInTheDocument();
  });
});
