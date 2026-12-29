/* Healing Mind - Shared Therapist Dashboard Theme & Settings Shortcut Engine
 * Reads saved color theme from localStorage ("healingMindTherapistSettings_v1")
 * and applies it live across every therapist portal page.
 * Also injects a subtle Settings gear shortcut into the top header.
 */
(function () {
  if (window.__hmTherapistThemeInit) return;
  window.__hmTherapistThemeInit = true;

  const SETTINGS_KEY = 'healingMindTherapistSettings_v1';
  const LEAVES_KEY = 'healingMindTherapistLeaves_v1';

  const PRESETS = [
    { id: 'ocean', name: 'Ocean Blue (Default)', primary: '#003d7e', accent: '#0d54a5', accentEnd: '#1e64b7', bg: '#fff7fb', surface: '#fff7fb', tint: '#e6f0fb' },
    { id: 'teal', name: 'Serene Teal', primary: '#0f766e', accent: '#0d9488', accentEnd: '#14b8a6', bg: '#f0fdfa', surface: '#f0fdfa', tint: '#ccfbf1' },
    { id: 'emerald', name: 'Calm Emerald', primary: '#166534', accent: '#15803d', accentEnd: '#16a34a', bg: '#f0fdf4', surface: '#f0fdf4', tint: '#dcfce7' },
    { id: 'lavender', name: 'Lavender Mist', primary: '#5b21b6', accent: '#6d28d9', accentEnd: '#7c3aed', bg: '#f5f3ff', surface: '#f5f3ff', tint: '#ede9fe' },
    { id: 'amber', name: 'Warm Sand', primary: '#92400e', accent: '#b45309', accentEnd: '#d97706', bg: '#fffbeb', surface: '#fffbeb', tint: '#fef3c7' },
    { id: 'indigo', name: 'Slate Indigo', primary: '#1e3a8a', accent: '#3730a3', accentEnd: '#4f46e5', bg: '#f1f5f9', surface: '#f8fafc', tint: '#e0e7ff' },
    { id: 'rose', name: 'Rose Quartz', primary: '#9d174d', accent: '#be185d', accentEnd: '#db2777', bg: '#fdf2f8', surface: '#fdf2f8', tint: '#fce7f3' }
  ];

  const DEFAULT_SETTINGS = {
    themeId: 'ocean',
    primary: '#003d7e',
    accent: '#0d54a5',
    accentEnd: '#1e64b7',
    bg: '#fff7fb',
    weeklyOffDays: [0], // 0 = Sunday
    workStart: '09:00',
    workEnd: '17:30',
    slotMinutes: 60
  };

  function hexToRgba(hex, alpha) {
    const clean = (hex || '#003d7e').replace('#', '');
    if (clean.length !== 6) return `rgba(0,61,126,${alpha})`;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function loadSettings() {
    try {
      const parsed = JSON.parse(localStorage.getItem(SETTINGS_KEY));
      if (parsed && typeof parsed === 'object') {
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
    } catch (e) {}
    return { ...DEFAULT_SETTINGS };
  }

  function saveSettings(s) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
    applyTheme(s);
    window.dispatchEvent(new CustomEvent('hm-therapist-theme-updated', { detail: s }));
  }

  function loadLeaves() {
    try {
      const parsed = JSON.parse(localStorage.getItem(LEAVES_KEY));
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {}
    return [];
  }

  function saveLeaves(list) {
    localStorage.setItem(LEAVES_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent('hm-therapist-leaves-updated', { detail: list }));
  }

  function applyTheme(settingsInput) {
    const s = settingsInput || loadSettings();
    const p = s.primary || '#003d7e';
    const a = s.accent || p;
    const ae = s.accentEnd || a;
    const bg = s.bg || '#fff7fb';
    const tint10 = hexToRgba(p, 0.10);
    const tint15 = hexToRgba(p, 0.15);
    const tint20 = hexToRgba(p, 0.20);
    const tint30 = hexToRgba(p, 0.30);
    const tint40 = hexToRgba(p, 0.40);
    const tint92 = hexToRgba(bg, 0.92);

    document.documentElement.style.setProperty('--hm-primary', p);
    document.documentElement.style.setProperty('--hm-accent', a);
    document.documentElement.style.setProperty('--hm-accent-end', ae);
    document.documentElement.style.setProperty('--hm-bg', bg);

    let styleEl = document.getElementById('hmTherapistThemeStyle');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'hmTherapistThemeStyle';
      document.head.appendChild(styleEl);
    }

    styleEl.textContent = `
      body { background-color: ${bg} !important; }
      header, .bg-surface, .bg-surface\\/95, .bg-surface\\/90 { background-color: ${tint92} !important; }
      .bg-primary { background-color: ${p} !important; }
      .hover\\:bg-primary:hover { background-color: ${p} !important; }
      .bg-primary-container, .hover\\:bg-primary-container:hover { background-color: ${a} !important; }
      .text-primary, .hover\\:text-primary:hover { color: ${p} !important; }
      .border-primary, .focus\\:border-primary:focus { border-color: ${p} !important; }
      .ring-primary, .focus\\:ring-primary:focus { --tw-ring-color: ${p} !important; }
      .bg-primary\\/5, .hover\\:bg-primary\\/5:hover { background-color: ${hexToRgba(p, 0.06)} !important; }
      .bg-primary\\/10, .hover\\:bg-primary\\/10:hover { background-color: ${tint10} !important; }
      .bg-primary\\/15 { background-color: ${tint15} !important; }
      .bg-primary\\/20, .hover\\:bg-primary\\/20:hover { background-color: ${tint20} !important; }
      .border-primary\\/20 { border-color: ${tint20} !important; }
      .border-primary\\/30 { border-color: ${tint30} !important; }
      .border-primary\\/40 { border-color: ${tint40} !important; }
      .border-primary\\/50 { border-color: ${hexToRgba(p, 0.5)} !important; }
      .bg-gradient-to-r.from-\\[\\#003d7e\\],
      .bg-gradient-to-br.from-\\[\\#003d7e\\] {
        background-image: linear-gradient(125deg, ${p} 0%, ${a} 52%, ${ae} 100%) !important;
      }
      #thScrollProgressBar {
        background: linear-gradient(90deg, ${p} 0%, ${a} 60%, ${ae} 100%) !important;
      }
      .th-spy-tab.th-spy-active {
        background-color: ${p} !important;
        box-shadow: 0 2px 8px ${hexToRgba(p, 0.28)} !important;
      }
      @media print {
        body { background-color: #ffffff !important; }
      }
    `;
  }

  function resolveSettingsHref() {
    const p = (window.location.pathname || '').replace(/\\/g, '/');
    if (p.includes('/therapist_settings/')) return 'code.html';
    return '../therapist_settings/code.html';
  }

  function injectHeaderSettingsLink() {
    if ((window.location.pathname || '').replace(/\\/g, '/').includes('/therapist_settings/')) return;
    const bellBtns = Array.from(document.querySelectorAll('button')).filter(b => {
      const icon = b.querySelector('.material-symbols-outlined');
      return icon && icon.textContent.trim() === 'notifications';
    });
    bellBtns.forEach(bell => {
      const parent = bell.parentElement;
      if (!parent || parent.querySelector('[data-hm-settings-shortcut]')) return;
      const a = document.createElement('a');
      a.href = resolveSettingsHref();
      a.setAttribute('data-hm-settings-shortcut', 'true');
      a.title = 'Dashboard Theme & Leave Settings';
      a.setAttribute('aria-label', 'Settings');
      a.className = 'w-10 h-10 rounded-full flex items-center justify-center text-primary hover:bg-surface-container-high transition-colors';
      a.innerHTML = `<span class="material-symbols-outlined">settings</span>`;
      parent.insertBefore(a, bell);
    });
  }

  // Apply immediately before paint to minimize flash
  applyTheme();

  function boot() {
    window.addEventListener('storage', (e) => {
      if (e.key === SETTINGS_KEY) applyTheme();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.HealingMindTherapistTheme = {
    SETTINGS_KEY,
    LEAVES_KEY,
    PRESETS,
    DEFAULT_SETTINGS,
    loadSettings,
    saveSettings,
    applyTheme,
    loadLeaves,
    saveLeaves
  };
})();
