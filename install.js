'use strict';

// Loaded before the feed, so the browser's one-use install event is never lost.
const installer = (() => {
  const display = matchMedia('(display-mode: standalone), (display-mode: window-controls-overlay)');
  const installed = () => display.matches || navigator.standalone === true;
  let invitation = null;
  let finished = false;
  let prompting = false;

  function setVisibility() {
    document.documentElement.classList.toggle('installed', installed() || finished);
  }
  function button(style = 'item') {
    if (installed() || finished) return '';
    return B('install', ico('download', 21) + 'Install app', 'install-choice ' + style, 'Install app');
  }
  function instructions() {
    const ua = navigator.userAgent;
    if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) {
      return ['Open this page in <b>Safari</b> and tap <b>Share</b>.',
              'Choose <b>Add to Home Screen</b>.',
              'Turn on <b>Open as Web App</b> if shown, then tap <b>Add</b>.'];
    }
    if (/Android/i.test(ua)) {
      return ['Open this page in <b>Chrome</b> and tap the <b>⋮</b> menu.',
              'Choose <b>Install app</b> or <b>Add to Home screen</b>.',
              'Select <b>Install</b> and confirm.'];
    }
    if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Edg|Firefox/.test(ua)) {
      return ['In Safari, choose <b>File → Add to Dock</b>.', 'Confirm with <b>Add</b>.'];
    }
    if (/Edg\//.test(ua)) {
      return ['Open the <b>…</b> menu in Edge.', 'Go to <b>Apps</b> and choose <b>Install this site as an app</b>.'];
    }
    return ['Open this page in <b>Chrome</b> and click <b>⋮</b>.',
            'Choose <b>Cast, save, and share</b> and then <b>Install page as app</b>.',
            'Confirm with <b>Install</b>.'];
  }
  function refresh() {
    const slot = document.getElementById('install-options');
    if (!slot) return;
    if (installed() || finished) {
      slot.innerHTML = '<p>InstaKillo is installed. Open it from your apps.</p>';
    } else if (invitation) {
      slot.innerHTML = B('install', ico('download', 20) + 'Install InstaKillo', 'primary', 'Install InstaKillo');
    } else {
      slot.innerHTML = '<ol>' + instructions().map(s => '<li>' + s + '</li>').join('') + '</ol>' +
        B('copyApp', ico('link', 18) + 'Copy app link', 'soft');
    }
  }
  function guide() {
    panel('Install InstaKillo',
      '<div class="install-intro"><img src="icons/app-192.png" width="58" height="58" alt="">' +
      '<div><b>InstaKillo</b><p>Open your feed in its own window.</p></div></div>' +
      '<div id="install-options"></div><small>Use the browser where you set up your profile. Reels and messages need an internet connection.</small>');
    refresh();
  }
  async function request() {
    if (prompting) return;
    if (installed() || finished || !invitation) return guide();
    const event = invitation;
    invitation = null;
    prompting = true;
    try {
      // The browser requires a direct user gesture, so do not await other work first.
      await event.prompt();
      const result = await event.userChoice;
      if (result.outcome === 'accepted') {
        if (document.getElementById('install-options')) closePanel();
        if (!finished) say('Installation requested');
      } else {
        refresh();
      }
    } catch {
      guide();
    } finally {
      prompting = false;
    }
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    invitation = event;
    finished = false;
    setVisibility();
    refresh();
  });
  window.addEventListener('appinstalled', () => {
    finished = true;
    invitation = null;
    setVisibility();
    if (document.getElementById('install-options')) closePanel();
    say('InstaKillo installed');
  });
  display.addEventListener?.('change', () => { setVisibility(); refresh(); });
  setVisibility();
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
      .catch(() => console.warn('InstaKillo offline screen unavailable.'));
  }
  return {button, request, guide};
})();
