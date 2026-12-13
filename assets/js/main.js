/* MKR Case Management - menu, smooth scrolling and legal dialogs */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById('menu-toggle');
  var menu = document.getElementById('mobile-menu');
  var iconOpen = document.getElementById('menu-icon-open');
  var iconClose = document.getElementById('menu-icon-close');

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768) setMenu(false);
    });
  }

  /* ---------- Smooth scrolling for in-page links ---------- */
  var links = document.querySelectorAll('a[href^="#"]');
  Array.prototype.forEach.call(links, function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href').slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      setMenu(false);
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', '#' + id);
      }
    });
  });

  /* ---------- Legal dialogs (Privacy Policy, Terms of Service) ---------- */
  var lastOpener = null;

  function afterClose() {
    document.documentElement.classList.remove('dialog-open');
    if (lastOpener) {
      lastOpener.focus();
      lastOpener = null;
    }
  }

  function openDialog(dialog, opener) {
    lastOpener = opener || null;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.documentElement.classList.add('dialog-open');
    var body = dialog.querySelector('[data-dialog-body]');
    if (body) body.scrollTop = 0;
  }

  function closeDialog(dialog) {
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      afterClose();
    }
  }

  var openers = document.querySelectorAll('[data-open-dialog]');
  Array.prototype.forEach.call(openers, function (btn) {
    btn.addEventListener('click', function () {
      var dialog = document.getElementById(btn.getAttribute('data-open-dialog'));
      if (dialog) openDialog(dialog, btn);
    });
  });

  var dialogs = document.querySelectorAll('dialog');
  Array.prototype.forEach.call(dialogs, function (dialog) {
    // Native <dialog> closes with Esc and fires "close"
    dialog.addEventListener('close', afterClose);

    // Click on the backdrop closes the dialog
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) closeDialog(dialog);
    });

    var closers = dialog.querySelectorAll('[data-close-dialog]');
    Array.prototype.forEach.call(closers, function (btn) {
      btn.addEventListener('click', function () {
        closeDialog(dialog);
      });
    });
  });

  // Fallback Esc handling for browsers without native <dialog>
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    Array.prototype.forEach.call(dialogs, function (dialog) {
      if (dialog.hasAttribute('open') && typeof dialog.showModal !== 'function') {
        closeDialog(dialog);
      }
    });
  });

  /* ---------- Current year in the footer ---------- */
  var year = String(new Date().getFullYear());
  Array.prototype.forEach.call(document.querySelectorAll('[data-year]'), function (el) {
    el.textContent = year;
  });
})();
