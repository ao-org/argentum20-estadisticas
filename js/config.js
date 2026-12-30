/**
 * js/config.js — AO20 namespace, shared constants, and Chart.js dark theme defaults.
 *
 * This file MUST be loaded before all other AO20 modules.
 */
var AO20 = AO20 || {};

AO20.config = {
  /**
   * Series colors, in order. The first 8 are checked for contrast and for
   * color-blind separation between neighbors; keep that order.
   */
  DARK_PALETTE: [
    '#d28e05', // gold
    '#338ced', // blue
    '#e76624', // orange
    '#00a888', // aqua
    '#eb6263', // red
    '#9887ef', // violet
    '#e24d8b', // magenta
    '#0aac23', // green
    '#375a7f', // navy
    '#fdcb6e', // yellow
    '#1abc9c', // teal
    '#d63031', // crimson
    '#74b9ff', // light blue
    '#6c5ce7', // indigo
    '#55efc4', // mint
    '#fab1a0', // salmon
    '#9b59b6', // purple
    '#81ecec', // light aqua
    '#b2905a', // tan
    '#a29bfe' // lavender
  ],

  /** Axis text and grid colors. js/theme-toggle.js switches them with the theme. */
  CHART_TEXT: '#cfcfcf',
  CHART_GRID: 'rgba(255, 255, 255, 0.1)',

  /** Game server launch date — earliest date shown on time-series charts. */
  MIN_DATE: new Date('2024-09-29T00:00:00Z'),

  /** Base URL of the gold/items statistics API. index.php can override it (local development). */
  STATISTICS_API_URL: (typeof document !== 'undefined' && document.documentElement.getAttribute('data-statistics-api')) ||
    'https://api.ao20.com.ar:2083/statistics/',

  /** Maximum number of items that can be selected in the items filter. */
  MAX_SELECTED: 20,

  /** Number of random items selected on first load. */
  DEFAULT_RANDOM_COUNT: 5,

  /** Canonical class names used as column-chart categories. */
  CLASS_CATEGORIES: [
    'Mago', 'Clérigo', 'Guerrero', 'Asesino', 'Bardo',
    'Druida', 'Paladin', 'Cazador', 'Trabajador', 'Bandido'
  ],

  /** Canvas IDs for the static (api_charts.php) charts. */
  STATIC_CHART_IDS: [
    'chartUsuariosPorClase',
    'chartClasesPorRaza',
    'chartUsuariosMatadosPorClase',
    'chartUsuariosPorLevel',
    'chartEloDistribution',
    'chartTopGuilds',
    'chartGoldByLevel',
    'chartKdRatio',
    'chartFactionSummary',
    'chartFishingLeaderboard',
    'chartGenderDistribution',
    'chartTopNpcHunters',
    'chartCiudadanosVsCriminales',
    'chartMostDangerousClasses',
    'chartPvpByLevelBracket',
    'chartReenlistadas',
    'chartDeathKillHeatmap',
    'chartLorenzCurve',
    'chartMostHoardedItems',
    'chartEquippedVsUnequipped',
    'chartElementalTags',
    'chartTopSkins',
    'chartGuildSizeDistribution',
    'chartGuildAlignmentBalance',
    'chartGuildConcentration',
    'chartSkillPointPatterns',
    'chartSpellPopularity',
    'chartTopPets',
    'globalQuestList'
  ]
};

// ── Chart.js defaults (theme colors are set in js/theme-toggle.js) ─────────
if (typeof Chart !== 'undefined' && Chart.defaults.elements) {
  Chart.defaults.locale = 'es-AR';
  Chart.defaults.font.family = "'Alegreya Sans', sans-serif";
  Chart.defaults.font.size = 14;
  Chart.defaults.datasets.bar.maxBarThickness = 48;
  Chart.defaults.elements.bar.borderRadius = 4;
  Chart.defaults.elements.line.borderWidth = 2;
  Chart.defaults.elements.arc.borderWidth = 2;
  Chart.defaults.plugins.legend.labels.boxWidth = 14;
}

// ── Export for testing ─────────────────────────────────────────────────────
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AO20;
}
