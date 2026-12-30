import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock Chart.js globally before requiring any module
const mockChartInstance = { destroy: vi.fn(), update: vi.fn(), data: { datasets: [] } };
const MockChart = vi.fn(() => mockChartInstance);
MockChart.defaults = {
  color: '',
  borderColor: '',
  plugins: { tooltip: { backgroundColor: '' }, legend: { labels: { color: '' } } },
  scale: { grid: {} }
};
globalThis.Chart = MockChart;

// Load AO20 namespace modules in order: config → data-utils → renderers
const AO20 = require('../js/config.js');
globalThis.AO20 = AO20;
require('../js/data-utils.js');
require('../js/renderers.js');

// Import exported utility functions
const {
  computeGini,
  heatmapColor,
  getLevelBracket,
  getGuildSizeBucket,
} = require('../js/renderers.js');

const renderStatCard = AO20.renderers.renderStatCard.bind(AO20.renderers);

// JS equivalent of the PHP safeCall pattern (from design doc)
function safeCall(fn) {
  try { return fn(); }
  catch (e) { return []; }
}

// ── 16.2 heatmapColor() ────────────────────────────────────────────────────
describe('heatmapColor', () => {
  it('returns green-ish rgb for min value (0 in range 0–10)', () => {
    const color = heatmapColor(0, 0, 10);
    expect(color).toMatch(/^rgb\(\d+,\d+,\d+\)$/);
    // At t=0, should be green (#2ecc71) → rgb(46,204,113)
    expect(color).toBe('rgb(46,204,113)');
  });

  it('returns yellow-ish rgb for mid value (5 in range 0–10)', () => {
    const color = heatmapColor(5, 0, 10);
    expect(color).toMatch(/^rgb\(\d+,\d+,\d+\)$/);
    // At t=0.5, should be yellow (#f39c12) → rgb(243,156,18)
    expect(color).toBe('rgb(243,156,18)');
  });

  it('returns red-ish rgb for max value (10 in range 0–10)', () => {
    const color = heatmapColor(10, 0, 10);
    expect(color).toMatch(/^rgb\(\d+,\d+,\d+\)$/);
    // At t=1, should be red (#e74c3c) → rgb(231,76,60)
    expect(color).toBe('rgb(231,76,60)');
  });

  it('returns neutral gray for null value', () => {
    expect(heatmapColor(null, 0, 10)).toBe('#374151');
  });

  it('returns neutral gray for undefined value', () => {
    expect(heatmapColor(undefined, 0, 10)).toBe('#374151');
  });

  it('handles min === max (returns green)', () => {
    const color = heatmapColor(5, 5, 5);
    // t = 0 when min === max
    expect(color).toBe('rgb(46,204,113)');
  });
});

// ── 16.3 computeGini() ─────────────────────────────────────────────────────
describe('computeGini', () => {
  it('returns 0 for empty array', () => {
    expect(computeGini([])).toBe(0);
  });

  it('returns 0 for single element', () => {
    expect(computeGini([5])).toBe(0);
  });

  it('returns 0 for uniform array (all values equal)', () => {
    expect(computeGini([10, 10, 10, 10])).toBe(0);
  });

  it('returns close to 0.75 for extreme inequality [0,0,0,100]', () => {
    const gini = computeGini([0, 0, 0, 100]);
    expect(gini).toBeCloseTo(0.75, 1);
  });

  it('returns 0 for all-zero values', () => {
    expect(computeGini([0, 0, 0, 0])).toBe(0);
  });
});

// ── 16.4 Bracket assignment boundary values ─────────────────────────────────
describe('getLevelBracket', () => {
  it('maps level 1 to "1-5"', () => {
    expect(getLevelBracket(1)).toBe('1-5');
  });

  it('maps level 5 to "1-5"', () => {
    expect(getLevelBracket(5)).toBe('1-5');
  });

  it('maps level 6 to "6-10"', () => {
    expect(getLevelBracket(6)).toBe('6-10');
  });

  it('maps level 50 to "46-50"', () => {
    expect(getLevelBracket(50)).toBe('46-50');
  });

  it('maps level 25 to "21-25"', () => {
    expect(getLevelBracket(25)).toBe('21-25');
  });

  it('maps level 26 to "26-30"', () => {
    expect(getLevelBracket(26)).toBe('26-30');
  });
});

describe('getGuildSizeBucket', () => {
  it('maps 1 member to "1"', () => {
    expect(getGuildSizeBucket(1)).toBe('1');
  });

  it('maps 2 members to "2-5"', () => {
    expect(getGuildSizeBucket(2)).toBe('2-5');
  });

  it('maps 5 members to "2-5"', () => {
    expect(getGuildSizeBucket(5)).toBe('2-5');
  });

  it('maps 6 members to "6-10"', () => {
    expect(getGuildSizeBucket(6)).toBe('6-10');
  });

  it('maps 51 members to "51+"', () => {
    expect(getGuildSizeBucket(51)).toBe('51+');
  });
});

// ── 16.5 renderStatCard() DOM population ────────────────────────────────────
describe('renderStatCard', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="statTest">
        <div class="stat-value"></div>
        <div class="stat-desc"></div>
      </div>
    `;
  });

  it('populates stat-value and stat-desc elements', () => {
    renderStatCard('statTest', '42%', '42 / 100 personajes');
    expect(document.querySelector('.stat-value').textContent).toBe('42%');
    expect(document.querySelector('.stat-desc').textContent).toBe('42 / 100 personajes');
  });

  it('displays "—" for null value', () => {
    renderStatCard('statTest', null, 'some subtitle');
    expect(document.querySelector('.stat-value').textContent).toBe('—');
  });

  it('displays empty string for null subtitle', () => {
    renderStatCard('statTest', '10%', null);
    expect(document.querySelector('.stat-desc').textContent).toBe('');
  });

  it('does nothing for nonexistent container', () => {
    // Should not throw
    renderStatCard('nonexistent', '10%', 'test');
  });
});

// ── 16.6 safeCall() error handling ──────────────────────────────────────────
describe('safeCall', () => {
  it('returns the function result on success', () => {
    expect(safeCall(() => 42)).toBe(42);
  });

  it('returns empty array when function throws', () => {
    expect(safeCall(() => { throw new Error('fail'); })).toEqual([]);
  });

  it('returns the function result for non-throwing functions', () => {
    expect(safeCall(() => ({ key: 'value' }))).toEqual({ key: 'value' });
  });

  it('catches any error type and returns fallback', () => {
    expect(safeCall(() => { throw new TypeError('type error'); })).toEqual([]);
  });
});

describe('Patreon subscriptions', () => {
  beforeEach(() => {
    MockChart.mockClear();
    document.body.innerHTML =
      '<div id="tiers"></div><div id="card" class="hidden"><div><canvas id="history"></canvas></div></div>';
  });

  it('shows one figure per tier, including zeros', () => {
    AO20.renderers.renderPatronSubscriptions('tiers', [
      { tierName: 'Aventurero', count: 3 },
      { tierName: 'Leyenda', count: 0 }
    ]);
    const values = [...document.querySelectorAll('#tiers .stat-value')].map((el) => el.textContent);
    expect(values).toEqual(['3', '0']);
  });

  it('keeps the history card hidden when there is no history', () => {
    [null, undefined, { dates: [], series: [] }].forEach((history) => {
      AO20.renderers.renderPatronHistory('card', 'history', history);
    });
    expect(document.getElementById('card').classList.contains('hidden')).toBe(true);
    expect(MockChart).not.toHaveBeenCalled();
  });

  it('shows the history card with one line per tier', () => {
    AO20.renderers.renderPatronHistory('card', 'history', {
      dates: ['2026-12-28', '2026-12-29'],
      series: [{ tierName: 'Aventurero', counts: [2, 3] }, { tierName: 'Leyenda', counts: [1, 1] }]
    });
    expect(document.getElementById('card').classList.contains('hidden')).toBe(false);
    const config = MockChart.mock.calls[0][1];
    expect(config.data.labels).toEqual(['28/12/2026', '29/12/2026']);
    expect(config.data.datasets).toHaveLength(2);
  });
});

describe('renderGlobalQuests', () => {
  const quest = {
    questName: 'Defender la ciudad',
    isActive: true,
    threshold: 2000,
    totalContributions: 1110,
    completionPercent: 55.5,
    topContributors: [
      { name: '<b>Ana</b>', amount: 1010 },
      { name: 'Beto', amount: 100 }
    ]
  };

  beforeEach(() => {
    document.body.innerHTML = '<div><div class="chart-loading"></div><div id="quests"></div></div>';
  });

  it('shows the real progress and the top contributors by name', () => {
    AO20.renderers.renderGlobalQuests('quests', [quest]);
    expect(document.querySelector('.stat-value').textContent).toBe('1.110 / 2.000');
    expect(document.querySelector('progress').value).toBe(55.5);
    const rows = [...document.querySelectorAll('tbody tr')].map((tr) => [...tr.cells].map((td) => td.textContent));
    expect(rows).toEqual([['1', '<b>Ana</b>', '1.010'], ['2', 'Beto', '100']]);
    expect(document.querySelector('.chart-loading')).toBeNull();
  });

  it('opens the ranking only for active quests', () => {
    AO20.renderers.renderGlobalQuests('quests', [quest, { ...quest, isActive: false }]);
    expect([...document.querySelectorAll('details')].map((el) => el.open)).toEqual([true, false]);
  });

  it('handles quests without contributions and an empty list', () => {
    AO20.renderers.renderGlobalQuests('quests', [{ ...quest, topContributors: [] }]);
    expect(document.querySelector('table')).toBeNull();
    AO20.renderers.renderGlobalQuests('quests', null);
    expect(document.querySelector('.chart-error')).not.toBeNull();
  });
});
