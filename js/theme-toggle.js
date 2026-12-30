/**
 * js/theme-toggle.js — Dark / Light theme toggle with localStorage persistence.
 *
 * Uses DaisyUI data-theme attribute. Dark = "ao20" (same theme as argentumonline.com.ar), Light = "light".
 * Also updates Chart.js global defaults so new and existing charts match.
 */
(function () {
  var DARK = 'ao20';
  var LIGHT = 'light';
  var STORAGE_KEY = 'ao20-theme';

  var html = document.documentElement;
  var toggle = document.getElementById('themeToggle');

  // Chart.js color sets per theme
  var themes = {
    ao20: {
      color: '#cfcfcf',
      surface: '#0d1018',
      borderColor: 'rgba(255, 255, 255, 0.1)',
      tooltipBg: 'rgba(0, 0, 0, 0.8)',
      gridColor: 'rgba(255, 255, 255, 0.1)'
    },
    light: {
      color: '#374151',
      surface: '#ffffff',
      borderColor: 'rgba(0, 0, 0, 0.1)',
      tooltipBg: 'rgba(0, 0, 0, 0.75)',
      gridColor: 'rgba(0, 0, 0, 0.08)'
    }
  };

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    // Checkbox checked = light mode (swap-on shows moon)
    if (toggle) toggle.checked = theme === LIGHT;
    localStorage.setItem(STORAGE_KEY, theme);
    updateChartColors(theme);
  }

  function updateChartColors(theme) {
    var t = themes[theme] || themes[DARK];

    // Charts created from now on
    AO20.config.CHART_TEXT = t.color;
    AO20.config.CHART_GRID = t.gridColor;

    if (typeof Chart === 'undefined') return;

    Chart.defaults.color = t.color;
    Chart.defaults.borderColor = t.borderColor;
    Chart.defaults.plugins.tooltip.backgroundColor = t.tooltipBg;
    Chart.defaults.plugins.legend.labels.color = t.color;
    Chart.defaults.scale.grid = Chart.defaults.scale.grid || {};
    Chart.defaults.scale.grid.color = t.gridColor;

    Chart.defaults.elements.arc.borderColor = t.surface; // gap between slices

    // Update all existing chart instances
    Object.keys(Chart.instances || {}).forEach(function (id) {
      var chart = Chart.instances[id];
      if (!chart) return;

      // Update scale colors
      Object.keys(chart.options.scales || {}).forEach(function (scaleId) {
        var scale = chart.options.scales[scaleId];
        if (scale.grid) scale.grid.color = t.gridColor;
        if (scale.ticks) scale.ticks.color = t.color;
        if (scale.title) scale.title.color = t.color;
      });

      // Update legend + tooltip
      if (chart.options.plugins) {
        if (chart.options.plugins.legend && chart.options.plugins.legend.labels) {
          chart.options.plugins.legend.labels.color = t.color;
        }
        if (chart.options.plugins.tooltip) {
          chart.options.plugins.tooltip.backgroundColor = t.tooltipBg;
        }
      }

      chart.update('none'); // no animation for instant switch
    });
  }

  // Restore saved preference or default to dark
  var saved = localStorage.getItem(STORAGE_KEY);
  applyTheme(saved === LIGHT ? LIGHT : DARK);

  // Charts drawn before the web font arrives would keep the fallback one
  if (document.fonts && typeof Chart !== 'undefined') {
    document.fonts.load("14px 'Alegreya Sans'").then(function () {
      Object.keys(Chart.instances || {}).forEach(function (id) { Chart.instances[id].update('none'); });
    });
  }

  // Listen for toggle clicks
  if (toggle) {
    toggle.addEventListener('change', function () {
      applyTheme(toggle.checked ? LIGHT : DARK);
    });
  }
})();
