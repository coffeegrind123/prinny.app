// Loaded in <head> without defer: the theme must be set before the first paint.
(function () {
  'use strict';

  var KEY = 'prinny-site-theme';
  var system = matchMedia('(prefers-color-scheme: light)');
  var root = document.documentElement;

  function stored() {
    try {
      var value = localStorage.getItem(KEY);
      return value === 'dark' || value === 'light' ? value : null;
    } catch (e) {
      return null; // storage blocked: follow the system
    }
  }

  var choice = stored();

  function systemTheme() {
    return system.matches ? 'light' : 'dark';
  }

  // Screenshots are <picture>s whose light <source> has a media query. That
  // query only knows the system, so it is pinned to the theme in use.
  function render() {
    var theme = choice || systemTheme();
    root.dataset.theme = theme;
    document.querySelectorAll('source[data-light]').forEach(function (source) {
      source.media = theme === 'light' ? 'all' : 'not all';
    });
    document.querySelectorAll('button[data-set-theme]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.setTheme === theme));
    });
  }

  render();
  document.addEventListener('DOMContentLoaded', render);
  system.addEventListener('change', render);

  document.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-set-theme]');
    if (!button) {
      return;
    }
    // Choosing what the system already has goes back to following it.
    choice = button.dataset.setTheme === systemTheme() ? null : button.dataset.setTheme;
    try {
      if (choice) {
        localStorage.setItem(KEY, choice);
      } else {
        localStorage.removeItem(KEY);
      }
    } catch (e) {
      // storage blocked: the choice lasts for this page
    }
    render();
  });
})();
