/* Small progressive enhancements; the page reads fine without them. */
(function () {
  'use strict';

  // Abstract / BibTeX panels: one open at a time per paper.
  document.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-panel]');
    if (!btn) return;
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    var willOpen = btn.getAttribute('aria-expanded') !== 'true';
    var group = btn.closest('.actions');
    if (willOpen && group) {
      group.querySelectorAll('[data-panel][aria-expanded="true"]').forEach(function (other) {
        other.setAttribute('aria-expanded', 'false');
        var otherPanel = document.getElementById(other.getAttribute('aria-controls'));
        if (otherPanel) otherPanel.hidden = true;
      });
    }
    btn.setAttribute('aria-expanded', String(willOpen));
    panel.hidden = !willOpen;
  });

  // Copy a BibTeX entry.
  function selectText(node) {
    var range = document.createRange();
    range.selectNodeContents(node);
    var selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  document.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-copy]');
    if (!btn) return;
    var source = document.getElementById(btn.getAttribute('data-copy'));
    if (!source) return;
    if (!btn.dataset.label) btn.dataset.label = btn.textContent;
    var say = function (message) {
      btn.textContent = message;
      clearTimeout(btn._timer);
      btn._timer = setTimeout(function () { btn.textContent = btn.dataset.label; }, 1600);
    };
    var text = source.textContent.trim();
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () { say('Copied'); },
        function () { selectText(source); say('Press Ctrl+C'); }
      );
    } else {
      selectText(source);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      say(ok ? 'Copied' : 'Press Ctrl+C');
    }
  });

  // Older news, collapsed by default.
  var news = document.getElementById('news');
  var newsBtn = document.querySelector('[data-news-toggle]');
  if (news && newsBtn) {
    newsBtn.hidden = false;
    newsBtn.addEventListener('click', function () {
      var open = news.classList.toggle('open');
      newsBtn.setAttribute('aria-expanded', String(open));
      newsBtn.textContent = open ? 'Show less' : 'Show earlier news';
    });
  }

  // Gentle fade-in as sections scroll into view.
  var targets = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    targets.forEach(function (el) { observer.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('in'); });
  }
})();
