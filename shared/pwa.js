/* Healing Mind Platform — Universal Cross-Platform PWA Bootstrap
 * Works seamlessly on Windows PC, macOS, Android, and iOS/iPadOS.
 *   1. Registers /sw.js for offline shell resilience & fast startup.
 *   2. Captures beforeinstallprompt on Windows/macOS/Android Chrome/Edge for 1-click install.
 *   3. Shows a concise Add-to-Home-Screen hint on iOS/iPadOS Safari.
 *   4. Exposes window.HealingMindPWA with platform info & programmatic install helpers.
 */
(function () {
  if (window.HealingMindPWA) return;

  const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isMac = /Macintosh|Mac OS X/i.test(ua) && !isIOS;
  const isWindows = /Windows/i.test(ua);
  const isStandalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  const isSafari = /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(ua);

  const platform = isIOS ? 'ios' : (isAndroid ? 'android' : (isWindows ? 'windows' : (isMac ? 'macos' : 'other')));
  const DISMISS_KEY = 'hmPwaInstallDismissed_v1';
  let deferredPrompt = null;

  function wasDismissed() {
    try { return sessionStorage.getItem(DISMISS_KEY) === '1'; } catch (e) { return false; }
  }

  function setDismissed() {
    try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
  }

  function removeBanner() {
    const el = document.getElementById('hmInstallBanner');
    if (el) el.remove();
  }

  function showBanner(text, btnLabel, onAction) {
    if (isStandalone || wasDismissed() || !isHttp) return;
    const render = () => {
      if (document.getElementById('hmInstallBanner')) return;
      const bar = document.createElement('div');
      bar.id = 'hmInstallBanner';
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', 'Install Healing Mind App');
      const msg = document.createElement('span');
      msg.textContent = text;
      bar.appendChild(msg);

      if (btnLabel && typeof onAction === 'function') {
        const btn = document.createElement('button');
        btn.id = 'hmInstallBtn';
        btn.type = 'button';
        btn.textContent = btnLabel;
        btn.addEventListener('click', onAction);
        bar.appendChild(btn);
      }

      const close = document.createElement('button');
      close.id = 'hmInstallDismiss';
      close.type = 'button';
      close.setAttribute('aria-label', 'Dismiss install prompt');
      close.textContent = '\u00d7';
      close.addEventListener('click', () => { setDismissed(); removeBanner(); });
      bar.appendChild(close);
      document.body.appendChild(bar);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render, { once: true });
    else render();
  }

  async function promptInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') removeBanner();
      } catch (e) {}
      deferredPrompt = null;
      return true;
    }
    return false;
  }

  // Register Service Worker on HTTP/HTTPS origins
  if (isHttp && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    });
  }

  // Windows / macOS / Android (Chrome, Edge, Samsung Internet)
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const label = isAndroid ? 'Install App on Android' : (isWindows ? 'Install on Windows' : 'Install App');
    showBanner(label, 'Install', () => { promptInstall(); });
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    removeBanner();
  });

  // iOS / iPadOS Safari fallback install tip (no beforeinstallprompt event on iOS)
  if (isHttp && isIOS && isSafari && !isStandalone) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        showBanner('Install on iPhone/iPad: tap Share \u2192 Add to Home Screen', null, null);
      }, 1800);
    });
  }

  // Online / Offline visual status toast
  function updateNetworkToast() {
    const existing = document.getElementById('hmOfflineToast');
    if (navigator.onLine) {
      if (existing) existing.remove();
    } else if (!existing && document.body) {
      const t = document.createElement('div');
      t.id = 'hmOfflineToast';
      t.textContent = 'Offline mode — showing cached view';
      document.body.appendChild(t);
    }
  }
  window.addEventListener('online', updateNetworkToast);
  window.addEventListener('offline', updateNetworkToast);

  window.HealingMindPWA = {
    platform,
    isIOS,
    isAndroid,
    isMac,
    isWindows,
    isStandalone,
    canPromptInstall: () => !!deferredPrompt,
    promptInstall
  };
})();
