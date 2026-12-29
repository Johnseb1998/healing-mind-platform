/* Healing Mind - Shared Dynamic Sticky Top Tab Bar & Scroll-Spy Helper
 * Enhances therapist portal top navigation bars with:
 *   1. Frosted glass elevation & compact height when scrolling down
 *   2. Animated top-bar scroll progress indicator
 *   3. Smooth-scroll + live active-tab highlighting for any [data-scroll-spy-bar]
 */
(function () {
  if (window.__hmTherapistNavInit) return;
  window.__hmTherapistNavInit = true;

  const style = document.createElement('style');
  style.textContent = `
    :root { --th-header-h: 64px; }
    header[data-dynamic-header] {
      transition: background-color 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
    }
    header[data-dynamic-header] > div:first-child {
      transition: height 0.2s ease;
    }
    header[data-dynamic-header].th-scrolled {
      background-color: rgba(255, 255, 255, 0.92) !important;
      box-shadow: 0 6px 20px -6px rgba(0, 61, 126, 0.16);
      border-bottom-color: rgba(0, 61, 126, 0.15) !important;
    }
    header[data-dynamic-header].th-scrolled > div:first-child {
      height: 54px !important;
    }
    #thScrollProgressTrack {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 3px;
      background: rgba(0, 61, 126, 0.08);
      pointer-events: none;
    }
    #thScrollProgressBar {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #003d7e 0%, #0d54a5 55%, #16a34a 100%);
      transition: width 0.08s linear;
      border-radius: 0 2px 2px 0;
    }
    [data-sticky-subbar] {
      position: sticky;
      top: var(--th-header-h, 64px);
      z-index: 35;
      transition: top 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease, padding 0.2s ease;
    }
    [data-sticky-subbar].th-sub-scrolled {
      background-color: rgba(255, 255, 255, 0.94) !important;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      box-shadow: 0 6px 16px -8px rgba(0, 61, 126, 0.18);
    }
    .th-spy-tab {
      transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
    }
    .th-spy-tab.th-spy-active {
      background-color: #003d7e !important;
      color: #ffffff !important;
      box-shadow: 0 2px 8px rgba(0, 61, 126, 0.25);
    }
    @media print {
      #thScrollProgressTrack, [data-sticky-subbar], #thOverflowMenuWrap, #thContactAdminModal { display: none !important; }
    }
    #thOverflowMenuWrap { position: relative; display: inline-flex; align-items: center; }
    #thOverflowBtn {
      width: 40px; height: 40px; border-radius: 9999px;
      display: inline-flex; align-items: center; justify-content: center;
      color: var(--hm-primary, #003d7e);
      background: transparent; border: none; cursor: pointer;
      transition: background-color 0.15s ease, transform 0.15s ease;
    }
    #thOverflowBtn:hover { background-color: rgba(0, 61, 126, 0.1); }
    #thOverflowBtn[aria-expanded="true"] { background-color: rgba(0, 61, 126, 0.14); }
    #thOverflowDropdown {
      position: absolute; top: calc(100% + 8px); right: 0;
      width: 248px; background: #ffffff;
      border: 1px solid rgba(15, 23, 42, 0.12);
      border-radius: 16px; padding: 6px;
      box-shadow: 0 18px 40px -10px rgba(15, 23, 42, 0.22);
      z-index: 60;
      font-family: 'Public Sans', system-ui, sans-serif;
    }
    #thOverflowDropdown.hidden { display: none; }
    .th-ov-item {
      width: 100%; display: flex; align-items: center; gap: 11px;
      padding: 10px 12px; border-radius: 11px;
      font-size: 13px; font-weight: 600; color: #1e293b;
      text-decoration: none; background: transparent; border: none;
      cursor: pointer; text-align: left;
      transition: background-color 0.12s ease, color 0.12s ease;
    }
    .th-ov-item:hover { background-color: rgba(0, 61, 126, 0.08); color: var(--hm-primary, #003d7e); }
    .th-ov-item .th-ov-icon {
      width: 30px; height: 30px; border-radius: 8px;
      display: inline-flex; align-items: center; justify-content: center;
      flex-shrink: 0; font-size: 18px;
    }
    .th-ov-divider { height: 1px; background: #e2e8f0; margin: 5px 8px; }
    #thContactAdminModal {
      position: fixed; inset: 0; z-index: 9990;
      background: rgba(15, 23, 42, 0.62); backdrop-filter: blur(5px);
      display: flex; align-items: center; justify-content: center; padding: 16px;
      font-family: 'Public Sans', system-ui, sans-serif;
    }
    #thContactAdminModal.hidden { display: none; }
  `;
  document.head.appendChild(style);

  function init() {
    const header = document.querySelector('header');
    if (header) {
      header.setAttribute('data-dynamic-header', 'true');
      if (getComputedStyle(header).position === 'static') {
        header.style.position = 'sticky';
        header.style.top = '0';
        header.style.zIndex = '40';
      }
      if (!document.getElementById('thScrollProgressTrack')) {
        const track = document.createElement('div');
        track.id = 'thScrollProgressTrack';
        const bar = document.createElement('div');
        bar.id = 'thScrollProgressBar';
        track.appendChild(bar);
        header.appendChild(track);
      }
    }

    const subbars = Array.from(document.querySelectorAll('[data-sticky-subbar]'));
    const spyBars = Array.from(document.querySelectorAll('[data-scroll-spy-bar]'));
    const spyLinks = [];
    spyBars.forEach(bar => {
      bar.querySelectorAll('[data-spy-target]').forEach(link => {
        const id = link.getAttribute('data-spy-target');
        const section = document.getElementById(id);
        if (section) spyLinks.push({ link, section, bar });
      });
    });

    spyLinks.forEach(({ link, section }) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const headerH = header ? header.getBoundingClientRect().height : 56;
        const subH = subbars.length ? subbars[0].getBoundingClientRect().height : 0;
        const top = section.getBoundingClientRect().top + window.scrollY - headerH - subH - 12;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      });
    });

    let activeId = spyLinks.length ? spyLinks[0].section.id : null;

    function updateOnScroll() {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const scrolled = scrollY > 24;

      if (header) {
        header.classList.toggle('th-scrolled', scrolled);
        document.documentElement.style.setProperty('--th-header-h', scrolled ? '54px' : '64px');
      }

      subbars.forEach(sb => sb.classList.toggle('th-sub-scrolled', scrollY > 40));

      const bar = document.getElementById('thScrollProgressBar');
      if (bar) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
        bar.style.width = `${pct.toFixed(1)}%`;
      }

      if (spyLinks.length) {
        const headerH = header ? header.getBoundingClientRect().height : 56;
        const subH = subbars.length ? subbars[0].getBoundingClientRect().height : 0;
        const probeY = scrollY + headerH + subH + 40;
        let current = spyLinks[0].section.id;
        for (const item of spyLinks) {
          if (item.section.offsetTop <= probeY) {
            current = item.section.id;
          }
        }
        // Highlight last section when scrolled to bottom
        if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24) {
          current = spyLinks[spyLinks.length - 1].section.id;
        }
        if (current !== activeId) {
          activeId = current;
        }
        spyLinks.forEach(({ link, section }) => {
          const isAct = section.id === activeId;
          link.classList.toggle('th-spy-active', isAct);
          if (isAct) {
            link.setAttribute('aria-current', 'true');
            // Keep active pill visible inside horizontal scrollable strip on mobile
            if (link.scrollIntoView && window.innerWidth < 768) {
              link.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
          } else {
            link.removeAttribute('aria-current');
          }
        });
      }
    }

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateOnScroll();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
    window.addEventListener('resize', updateOnScroll, { passive: true });

    // Honor URL hash targets (e.g. ../therapist_settings/code.html#secLeave) with sticky header offset
    if (window.location.hash && window.location.hash.length > 1) {
      const targetEl = document.getElementById(window.location.hash.slice(1));
      if (targetEl) {
        setTimeout(() => {
          const headerH = header ? header.getBoundingClientRect().height : 64;
          const subH = subbars.length ? subbars[0].getBoundingClientRect().height : 0;
          const top = targetEl.getBoundingClientRect().top + window.scrollY - headerH - subH - 12;
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }, 120);
      }
    }

    // Inject 3-Diamond Vertical Overflow Menu for therapist pages
    injectTherapistOverflowMenu(header);

    updateOnScroll();
  }

  function resolvePath(folder, file) {
    const p = (window.location.pathname || '').replace(/\\/g, '/');
    if (folder && p.includes('/' + folder + '/')) return file || 'code.html';
    if (!folder) return '../' + (file || 'index.html');
    return '../' + folder + '/' + (file || 'code.html');
  }

  function getActiveUserRole() {
    try {
      const uid = localStorage.getItem('loggedInUser');
      const users = JSON.parse(localStorage.getItem('healingMindUsers')) || {};
      const u = uid ? users[uid] : null;
      return {
        userId: uid || 'john123',
        name: (u && u.name) || 'Therapist',
        role: ((u && u.role) || localStorage.getItem('userRole') || 'therapist').toLowerCase()
      };
    } catch (e) {
      return { userId: 'john123', name: 'Therapist', role: 'therapist' };
    }
  }

  function countActiveReminders() {
    try {
      const uid = localStorage.getItem('loggedInUser') || 'guest';
      const list = JSON.parse(localStorage.getItem('healingMindReminders_v1')) || [];
      return list.filter(r => r.ownerId === uid && r.enabled).length;
    } catch (e) {
      return 0;
    }
  }

  function loadAdminMessages() {
    try {
      const parsed = JSON.parse(localStorage.getItem('healingMindAdminMessages_v1'));
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function escapeTxt(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function ensureContactAdminModal() {
    let modal = document.getElementById('thContactAdminModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'thContactAdminModal';
    modal.className = 'hidden';
    modal.innerHTML = `
      <div style="background:#fff;border-radius:20px;width:100%;max-width:520px;max-height:90vh;overflow-y:auto;box-shadow:0 24px 60px rgba(15,23,42,0.32);border:1px solid #cbd5e1;">
        <div style="padding:16px 20px;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;background:linear-gradient(135deg,var(--hm-primary,#003d7e),var(--hm-accent,#0d54a5));color:#fff;">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="material-symbols-outlined" style="font-size:24px;">support_agent</span>
            <div>
              <h3 style="margin:0;font-size:16px;font-weight:700;">Contact Clinic Admin</h3>
              <p style="margin:2px 0 0;font-size:11px;opacity:0.88;">Send requests for leave, profile updates, schedules, or support</p>
            </div>
          </div>
          <button id="thAdminCloseBtn" type="button" aria-label="Close" style="width:32px;height:32px;border-radius:999px;border:none;background:rgba(255,255,255,0.18);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;">
            <span class="material-symbols-outlined" style="font-size:20px;">close</span>
          </button>
        </div>

        <form id="thAdminForm" style="padding:18px 20px;display:flex;flex-direction:column;gap:12px;">
          <div id="thAdminToast" style="display:none;background:#dcfce7;border:1px solid #22c55e;color:#14532d;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:700;"></div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div>
              <label style="display:block;font-size:11px;font-weight:700;color:#334155;margin-bottom:4px;">Category</label>
              <select id="thAdminCat" style="width:100%;height:38px;border-radius:10px;border:1px solid #cbd5e1;padding:0 10px;font-size:13px;font-weight:600;background:#fff;">
                <option value="General Inquiry">General Inquiry</option>
                <option value="Leave Approval">Leave Approval / Request</option>
                <option value="Profile Update">Profile / Credential Update</option>
                <option value="Schedule / Slots">Schedule / Slot Issue</option>
                <option value="Technical Support">Technical Support</option>
                <option value="Clinical / Escalation">Clinical / Urgent Escalation</option>
              </select>
            </div>
            <div>
              <label style="display:block;font-size:11px;font-weight:700;color:#334155;margin-bottom:4px;">Priority</label>
              <select id="thAdminPriority" style="width:100%;height:38px;border-radius:10px;border:1px solid #cbd5e1;padding:0 10px;font-size:13px;font-weight:600;background:#fff;">
                <option value="Normal">Normal</option>
                <option value="Urgent">Urgent</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>
          </div>

          <div>
            <label style="display:block;font-size:11px;font-weight:700;color:#334155;margin-bottom:4px;">Subject *</label>
            <input id="thAdminSubject" type="text" required placeholder="e.g. Request leave approval for Jan 12" style="width:100%;height:38px;border-radius:10px;border:1px solid #cbd5e1;padding:0 12px;font-size:13px;box-sizing:border-box;"/>
          </div>

          <div>
            <label style="display:block;font-size:11px;font-weight:700;color:#334155;margin-bottom:4px;">Message to Admin *</label>
            <textarea id="thAdminMsg" rows="3" required placeholder="Write clear details for the administrator..." style="width:100%;border-radius:10px;border:1px solid #cbd5e1;padding:8px 12px;font-size:13px;resize:vertical;box-sizing:border-box;"></textarea>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding-top:4px;">
            <span style="font-size:11px;color:#64748b;">Admin Helpline: <strong>+91 484-220-1122</strong></span>
            <div style="display:flex;gap:8px;">
              <button id="thAdminCancelBtn" type="button" style="height:38px;padding:0 14px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-size:12px;font-weight:700;cursor:pointer;">Close</button>
              <button type="submit" style="height:38px;padding:0 18px;border-radius:10px;border:none;background:var(--hm-primary,#003d7e);color:#fff;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
                <span class="material-symbols-outlined" style="font-size:16px;">send</span>Send Message
              </button>
            </div>
          </div>

          <div style="border-top:1px solid #e2e8f0;padding-top:12px;">
            <p style="margin:0 0 8px;font-size:11px;font-weight:700;text-transform:uppercase;color:#475569;">Recent Messages Sent to Admin</p>
            <div id="thAdminHistory" style="display:flex;flex-direction:column;gap:6px;max-height:150px;overflow-y:auto;"></div>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);

    const closeModal = () => modal.classList.add('hidden');
    document.getElementById('thAdminCloseBtn').addEventListener('click', closeModal);
    document.getElementById('thAdminCancelBtn').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    function renderAdminHistory() {
      const box = document.getElementById('thAdminHistory');
      const u = getActiveUserRole();
      const mine = loadAdminMessages().filter(m => m.senderId === u.userId || !m.senderId).slice(0, 5);
      if (!mine.length) {
        box.innerHTML = '<p style="margin:0;font-size:12px;color:#94a3b8;">No messages sent yet.</p>';
        return;
      }
      box.innerHTML = mine.map(m => `
        <div style="border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;background:#f8fafc;font-size:12px;">
          <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
            <strong style="color:#0f172a;">${escapeTxt(m.subject)}</strong>
            <span style="font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px;background:#fef3c7;color:#92400e;">${escapeTxt(m.status || 'Sent')}</span>
          </div>
          <div style="font-size:11px;color:#64748b;margin-top:2px;">${escapeTxt(m.category)} &bull; ${escapeTxt(m.priority)} &bull; ${new Date(m.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
        </div>
      `).join('');
    }

    document.getElementById('thAdminForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const u = getActiveUserRole();
      const rec = {
        id: 'MSG-' + Math.floor(1000 + Math.random() * 8999),
        senderId: u.userId,
        senderName: u.name,
        category: document.getElementById('thAdminCat').value,
        priority: document.getElementById('thAdminPriority').value,
        subject: document.getElementById('thAdminSubject').value.trim(),
        message: document.getElementById('thAdminMsg').value.trim(),
        status: 'Pending Admin Review',
        createdAt: new Date().toISOString()
      };
      if (!rec.subject || !rec.message) return;
      const list = loadAdminMessages();
      list.unshift(rec);
      localStorage.setItem('healingMindAdminMessages_v1', JSON.stringify(list));
      if (typeof window.pushTherapistNotification === 'function') {
        window.pushTherapistNotification(u.name, `Message Sent to Admin (${rec.id})`, `${rec.category} (${rec.priority}): ${rec.subject}`);
      }
      document.getElementById('thAdminSubject').value = '';
      document.getElementById('thAdminMsg').value = '';
      const toast = document.getElementById('thAdminToast');
      toast.textContent = `Message ${rec.id} sent to Clinic Admin successfully!`;
      toast.style.display = 'block';
      setTimeout(() => { toast.style.display = 'none'; }, 3600);
      renderAdminHistory();
    });

    modal.__renderHistory = renderAdminHistory;
    return modal;
  }

  function injectTherapistOverflowMenu(header) {
    if (!header) return;
    const u = getActiveUserRole();
    // Show therapist quick overflow menu only for therapist role
    if (u.role !== 'therapist') return;

    const bellBtn = Array.from(header.querySelectorAll('button')).find(b => {
      const icon = b.querySelector('.material-symbols-outlined');
      return icon && icon.textContent.trim() === 'notifications';
    });
    if (!bellBtn || !bellBtn.parentElement) return;
    const actionArea = bellBtn.parentElement;
    if (document.getElementById('thOverflowMenuWrap')) return;

    // Remove legacy redundant hamburger menu wrapper on therapist_dashboard_home if present
    actionArea.querySelectorAll('.relative.group').forEach(g => {
      const ic = g.querySelector('.material-symbols-outlined');
      if (ic && ic.textContent.trim() === 'menu') g.remove();
    });

    const wrap = document.createElement('div');
    wrap.id = 'thOverflowMenuWrap';
    const remCount = countActiveReminders();

    wrap.innerHTML = `
      <button id="thOverflowBtn" type="button" aria-label="More options" aria-haspopup="true" aria-expanded="false" title="Settings, Leave Application, Reminders &amp; Contact Admin">
        <svg width="18" height="22" viewBox="0 0 18 22" fill="currentColor" aria-hidden="true">
          <polygon points="9,1 12.2,4.2 9,7.4 5.8,4.2"/>
          <polygon points="9,8.2 12.2,11.4 9,14.6 5.8,11.4"/>
          <polygon points="9,15.4 12.2,18.6 9,21.8 5.8,18.6"/>
        </svg>
      </button>
      <div id="thOverflowDropdown" class="hidden" role="menu">
        <div style="padding:8px 12px 6px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;">Quick Menu</div>
        <a href="${resolvePath('therapist_settings', 'code.html')}" class="th-ov-item" role="menuitem">
          <span class="th-ov-icon material-symbols-outlined" style="background:#e0e7ff;color:#1e3a8a;">settings</span>
          <span style="flex:1;">Settings</span>
          <span style="font-size:10px;color:#64748b;">Theme &bull; PW</span>
        </a>
        <a href="${resolvePath('therapist_settings', 'code.html')}#secLeave" class="th-ov-item" role="menuitem">
          <span class="th-ov-icon material-symbols-outlined" style="background:#fee2e2;color:#b91c1c;">event_busy</span>
          <span style="flex:1;">Leave Application</span>
        </a>
        <a href="${resolvePath('reminders', 'code.html')}" class="th-ov-item" role="menuitem">
          <span class="th-ov-icon material-symbols-outlined" style="background:#dcfce7;color:#15803d;">alarm</span>
          <span style="flex:1;">Reminders</span>
          <span id="thOvRemCount" style="font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px;background:#16a34a;color:#fff;${remCount ? '' : 'display:none;'}">${remCount}</span>
        </a>
        <button id="thOvContactAdminBtn" type="button" class="th-ov-item" role="menuitem">
          <span class="th-ov-icon material-symbols-outlined" style="background:#fef3c7;color:#b45309;">support_agent</span>
          <span style="flex:1;">Contact Admin</span>
        </button>
        <div class="th-ov-divider"></div>
        <a href="${resolvePath('', 'index.html')}" class="th-ov-item" role="menuitem" style="color:#ba1a1a;">
          <span class="th-ov-icon material-symbols-outlined" style="background:#fee2e2;color:#ba1a1a;">logout</span>
          <span style="flex:1;">Logout</span>
        </a>
      </div>
    `;

    actionArea.appendChild(wrap);

    const btn = document.getElementById('thOverflowBtn');
    const dd = document.getElementById('thOverflowDropdown');

    const closeMenu = () => {
      dd.classList.add('hidden');
      btn.setAttribute('aria-expanded', 'false');
    };

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = dd.classList.contains('hidden');
      if (willOpen) {
        const badge = document.getElementById('thOvRemCount');
        const c = countActiveReminders();
        if (badge) {
          badge.textContent = c;
          badge.style.display = c ? 'inline-block' : 'none';
        }
        dd.classList.remove('hidden');
        btn.setAttribute('aria-expanded', 'true');
      } else {
        closeMenu();
      }
    });

    document.getElementById('thOvContactAdminBtn').addEventListener('click', () => {
      closeMenu();
      const modal = ensureContactAdminModal();
      if (typeof modal.__renderHistory === 'function') modal.__renderHistory();
      modal.classList.remove('hidden');
    });

    document.addEventListener('click', (e) => {
      if (!wrap.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMenu();
        const modal = document.getElementById('thContactAdminModal');
        if (modal) modal.classList.add('hidden');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
