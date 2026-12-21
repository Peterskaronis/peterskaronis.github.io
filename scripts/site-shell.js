/**
 * Mobile sidebar drawer for the Braun shell.
 * Loaded on every chrome page by scripts/update-footer.js.
 *
 * - Opens/closes the drawer
 * - Locks page scroll while open
 * - Clears scroll-lock when resizing to desktop
 * - Traps keyboard focus inside the open drawer
 * - Returns focus to the menu button on close / Escape
 */
(function () {
  var sidebar = document.getElementById('site-sidebar');
  var toggle = document.getElementById('sidebar-toggle');
  var backdrop = document.getElementById('sidebar-backdrop');
  if (!sidebar || !toggle) return;

  var DESKTOP_MIN = 901;
  var lastFocused = null;
  var focusableSelector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(',');

  function isDesktop() {
    return window.matchMedia('(min-width: ' + DESKTOP_MIN + 'px)').matches;
  }

  function isVisible(el) {
    // Fixed-position ancestors make offsetParent null in some browsers.
    return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  }

  function focusables() {
    return Array.prototype.slice.call(sidebar.querySelectorAll(focusableSelector))
      .filter(isVisible);
  }

  function setOpen(open) {
    var wasOpen = sidebar.classList.contains('is-open');
    sidebar.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.textContent = open ? 'Close' : 'Menu';
    if (backdrop) {
      backdrop.hidden = !open;
      backdrop.classList.toggle('is-visible', open);
    }

    if (open) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      if (!wasOpen) {
        lastFocused = document.activeElement;
        var items = focusables();
        var first = items[0] || toggle;
        window.setTimeout(function () { first.focus(); }, 0);
      }
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      if (wasOpen) {
        var returnTo = lastFocused && document.contains(lastFocused) ? lastFocused : toggle;
        lastFocused = null;
        window.setTimeout(function () { returnTo.focus(); }, 0);
      }
    }
  }

  function clearScrollLock() {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }

  toggle.addEventListener('click', function () {
    setOpen(!sidebar.classList.contains('is-open'));
  });

  if (backdrop) {
    backdrop.addEventListener('click', function () {
      setOpen(false);
    });
  }

  document.addEventListener('keydown', function (e) {
    if (!sidebar.classList.contains('is-open')) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }

    if (e.key !== 'Tab') return;

    var items = focusables();
    if (!items.length) return;

    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  sidebar.querySelectorAll('.site-nav a, .sidebar-cta, .sidebar-profile').forEach(function (link) {
    link.addEventListener('click', function () {
      if (!isDesktop()) setOpen(false);
    });
  });

  window.addEventListener('resize', function () {
    if (isDesktop() && sidebar.classList.contains('is-open')) {
      sidebar.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.textContent = 'Menu';
      if (backdrop) {
        backdrop.hidden = true;
        backdrop.classList.remove('is-visible');
      }
      clearScrollLock();
      lastFocused = null;
    }
  });
})();
