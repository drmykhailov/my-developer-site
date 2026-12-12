// Common JavaScript for Anton Mykhailov developer portal & TDscript subpages

function setLang(lang) {
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.id === 'btn-' + lang);
  });
  document.querySelectorAll('.lang-view').forEach(view => {
    view.classList.toggle('active', view.id === 'view-' + lang);
  });
  document.documentElement.lang = lang;
  try {
    localStorage.setItem('tdroid_site_lang', lang);
  } catch(e) {}
}

// Auto-detect or restore preferred language
(function() {
  try {
    var saved = localStorage.getItem('tdroid_site_lang');
    if (saved && ['ru', 'en', 'de', 'uk'].indexOf(saved) !== -1) {
      setLang(saved);
      return;
    }
  } catch(e) {}
  var nav = (navigator.language || navigator.userLanguage || 'ru').toLowerCase();
  if (nav.indexOf('uk') === 0) setLang('uk');
  else if (nav.indexOf('de') === 0) setLang('de');
  else if (nav.indexOf('en') === 0) setLang('en');
  else setLang('ru');
})();

// Switch tabs for version comparison (e.g. v1.4.0 vs v1.0.1)
function switchTab(containerId, tabName) {
  var container = document.getElementById(containerId);
  if (!container) return;
  
  var buttons = container.querySelectorAll('.tab-btn');
  buttons.forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
  });
  
  var panes = container.querySelectorAll('.tab-pane');
  if (panes.length === 0 && container.parentElement) {
    panes = container.parentElement.querySelectorAll('.tab-pane');
  }
  panes.forEach(function(pane) {
    pane.classList.toggle('active', pane.getAttribute('data-tab') === tabName);
  });
}

// Switch code tabs (e.g. TDscript vs Python vs C++ in ai-language.html)
function openCodeTab(evt, tabId) {
  var e = evt || window.event;
  var currentBtn = e ? (e.currentTarget || e.target) : null;
  var container = currentBtn ? currentBtn.closest('.code-tabs') : null;
  var root = container || document;

  var buttons = root.querySelectorAll('.tab-btn');
  buttons.forEach(function(btn) {
    btn.classList.remove('active');
  });

  var panes = root.querySelectorAll('.code-tab-content, .tab-pane');
  panes.forEach(function(pane) {
    pane.classList.remove('active');
  });

  if (currentBtn) {
    currentBtn.classList.add('active');
  }

  var target = document.getElementById(tabId);
  if (target) {
    target.classList.add('active');
  }
}

// Click-to-zoom lightbox for all gallery screenshots
(function() {
  var overlay = null;
  function closeLightbox() {
    if (overlay) overlay.style.display = 'none';
  }
  function openLightbox(src, alt) {
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,0.92);display:none;flex-direction:column;align-items:center;justify-content:center;padding:1.5rem;cursor:zoom-out;';
      overlay.innerHTML =
        '<button aria-label="Close" style="position:fixed;top:16px;right:22px;background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:8px;font-size:1.2rem;padding:0.35rem 0.75rem;cursor:pointer;">✕</button>' +
        '<img id="td-lb-img" style="max-width:96vw;max-height:88vh;border-radius:10px;border:1px solid #334155;box-shadow:0 20px 60px rgba(0,0,0,0.8);object-fit:contain;">' +
        '<div id="td-lb-cap" style="margin-top:0.75rem;color:#cbd5e1;font-size:0.95rem;text-align:center;"></div>';
      overlay.addEventListener('click', closeLightbox);
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') closeLightbox();
      });
      document.body.appendChild(overlay);
    }
    overlay.querySelector('#td-lb-img').src = src;
    overlay.querySelector('#td-lb-cap').textContent = alt || '';
    overlay.style.display = 'flex';
  }
  document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.gallery-item img').forEach(function(img) {
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', function() {
        var cap = img.parentElement && img.parentElement.querySelector('span');
        openLightbox(img.src, cap ? cap.textContent : img.alt);
      });
    });
  });
})();

// Cumulative live download counters across all GitHub Releases
(function() {
  var API_URL = 'https://api.github.com/repos/drmykhailov/my-developer-site/releases?per_page=100';
  var CACHE_KEY = 'td_gh_dl_stats_all_v2';
  // Carry-over counts from initial v1.0.0 before switching to immutable versioned releases
  var BASE_COUNTS = {
    'tdlinux-free_1.0.0_amd64.deb': 2,
    'tdlinux-free-1.0.0-1.x86_64.rpm': 2,
    'tdlinux-free-linux-x64.tar.gz': 2,
    'tdlinux-free-linux-arm64.tar.gz': 2,
    'tdlinux-free-linux-arm-universal.tar.gz': 2,
    'tdlinux-free-linux-x86-32bit.tar.gz': 2,
    'tdlinux-free_1.0.0_amd64.snap': 1,
    'tdlinux-free_1.0.0_arm64.snap': 1,
    'tdlinux-siemens-industrial-edge-x64.tar.gz': 2,
    'tdlinux-phoenix-plcnext-universal.tar.gz': 2
  };

  function applyCounts(counts) {
    document.querySelectorAll('a[href*="/releases/latest/download/"], a[href*="/releases/download/"]').forEach(function(link) {
      var file = link.href.split('/').pop().split('?')[0];
      var val = counts[file];
      if (typeof val !== 'number') return;
      var badge = link.querySelector('.dl-count-badge');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'dl-count-badge';
        badge.style.cssText = 'display:inline-block;margin-left:0.45rem;padding:0.1rem 0.45rem;border-radius:999px;background:rgba(15,23,42,0.28);font-size:0.8em;font-weight:700;vertical-align:middle;';
        link.appendChild(badge);
        link.addEventListener('click', function() {
          counts[file] = (counts[file] || 0) + 1;
          badge.textContent = '⬇ ' + counts[file];
          try { sessionStorage.removeItem(CACHE_KEY); } catch(e) {}
        });
      }
      badge.textContent = '⬇ ' + val;
    });
  }

  document.addEventListener('DOMContentLoaded', function() {
    var links = document.querySelectorAll('a[href*="/releases/latest/download/"], a[href*="/releases/download/"]');
    if (!links.length) return;
    try {
      var raw = sessionStorage.getItem(CACHE_KEY);
      if (raw) {
        var cached = JSON.parse(raw);
        if (Date.now() - cached.ts < 120000 && cached.counts) {
          applyCounts(cached.counts);
          return;
        }
      }
    } catch(e) {}
    fetch(API_URL)
      .then(function(r) { return r.ok ? r.json() : null; })
      .then(function(releases) {
        if (!Array.isArray(releases)) return;
        var counts = Object.assign({}, BASE_COUNTS);
        releases.forEach(function(rel) {
          if (!Array.isArray(rel.assets)) return;
          rel.assets.forEach(function(a) {
            counts[a.name] = (counts[a.name] || 0) + (a.download_count || 0);
          });
        });
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), counts: counts })); } catch(e) {}
        applyCounts(counts);
      })
      .catch(function() {});
  });
})();

