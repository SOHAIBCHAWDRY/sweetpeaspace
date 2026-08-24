/* Sweetpea Space — Retell UI v2 compact/theme fix.
   The Retell embed renders in an open Shadow DOM. This patch finds the REAL open
   chat container by geometry/composer position, then sizes and themes it directly. */
(function () {
  const COLORS = {
    ink: '#2C2824',
    purple: '#B85CE8',
    purpleDark: '#9550BC',
    cream: '#FFFDF8',
    soft: '#F7F2FA'
  };

  const DESKTOP_W = 390;
  const DESKTOP_H = 610;
  const MOBILE_MAX_H = 560;
  const NAVY_RGB = new Set([
    'rgb(7, 26, 62)',       // Retell documented default --color-theme (#071a3e)
    'rgb(7,26,62)',
    'rgb(8, 28, 63)',
    'rgb(11, 31, 65)'
  ]);

  let scheduled = false;
  let observer = null;
  let interval = null;

  function visible(el) {
    if (!(el instanceof Element)) return false;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden';
  }

  function collectShadowRoots(root, out) {
    const scope = root.querySelectorAll ? root.querySelectorAll('*') : [];
    for (const el of scope) {
      if (el.shadowRoot) {
        out.push(el.shadowRoot);
        collectShadowRoots(el.shadowRoot, out);
      }
    }
    return out;
  }

  function isRetellRoot(root) {
    try {
      const host = root.host;
      if (host && /retell/i.test(host.tagName + ' ' + (host.id || '') + ' ' + (host.className || ''))) return true;
      if (root.querySelector('#widget-mount-point')) return true;
      const txt = (root.textContent || '').slice(0, 1200);
      if (/powered by retell|retell/i.test(txt)) return true;
    } catch (_) {}
    return false;
  }

  function getRetellRoots() {
    return collectShadowRoots(document, []).filter(isRetellRoot);
  }

  function injectTheme(root) {
    if (!root.getElementById('sweetpea-retell-theme-v2')) {
      const style = document.createElement('style');
      style.id = 'sweetpea-retell-theme-v2';
      style.textContent = `
        :host, #widget-mount-point {
          --color-theme: ${COLORS.ink} !important;
          --color-component: ${COLORS.purple} !important;
          --retell-theme-color: ${COLORS.ink} !important;
          --retell-component-color: ${COLORS.purple} !important;
        }
        #widget-mount-point, #widget-mount-point * { box-sizing: border-box !important; }
        input, textarea, [contenteditable="true"] { caret-color: ${COLORS.purple} !important; }
      `;
      root.appendChild(style);
    }

    // Also set variables inline so they win even if Retell attaches component styles later.
    const host = root.host;
    if (host && host.style) {
      host.style.setProperty('--color-theme', COLORS.ink, 'important');
      host.style.setProperty('--color-component', COLORS.purple, 'important');
    }
    const mount = root.querySelector('#widget-mount-point');
    if (mount) {
      mount.style.setProperty('--color-theme', COLORS.ink, 'important');
      mount.style.setProperty('--color-component', COLORS.purple, 'important');
    }
  }

  function recolorRetellDefaults(root) {
    const nodes = root.querySelectorAll('*');
    for (const el of nodes) {
      if (!(el instanceof Element) || !visible(el)) continue;
      const cs = getComputedStyle(el);

      // Replace Retell's default navy when it appears as a background/border/text.
      if (NAVY_RGB.has(cs.backgroundColor)) el.style.setProperty('background-color', COLORS.ink, 'important');
      if (NAVY_RGB.has(cs.color)) el.style.setProperty('color', COLORS.ink, 'important');
      if (NAVY_RGB.has(cs.borderTopColor) || NAVY_RGB.has(cs.borderRightColor) ||
          NAVY_RGB.has(cs.borderBottomColor) || NAVY_RGB.has(cs.borderLeftColor)) {
        el.style.setProperty('border-color', COLORS.ink, 'important');
      }

      // Retell logo/icons can be SVG fills/strokes rather than CSS text color.
      if (el instanceof SVGElement) {
        const fill = getComputedStyle(el).fill;
        const stroke = getComputedStyle(el).stroke;
        if (NAVY_RGB.has(fill)) el.style.setProperty('fill', COLORS.ink, 'important');
        if (NAVY_RGB.has(stroke)) el.style.setProperty('stroke', COLORS.ink, 'important');
      }
    }
  }

  function findComposer(root) {
    const selectors = [
      'textarea',
      'input[placeholder*="message" i]',
      'input[aria-label*="message" i]',
      '[contenteditable="true"]'
    ];
    for (const sel of selectors) {
      const list = Array.from(root.querySelectorAll(sel)).filter(visible);
      if (list.length) return list.sort((a,b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)[0];
    }
    return null;
  }

  function panelCandidates(root, composer) {
    const vw = innerWidth, vh = innerHeight;
    const list = [];
    const seen = new Set();

    function add(el, bonus) {
      if (!(el instanceof Element) || seen.has(el) || !visible(el)) return;
      seen.add(el);
      const r = el.getBoundingClientRect();
      if (r.width < 300 || r.height < 420) return;
      if (r.right < vw * .55 || r.bottom < vh * .45 || r.left > vw) return;
      const cs = getComputedStyle(el);
      const positioned = ['fixed','absolute','sticky'].includes(cs.position);
      const rightAligned = Math.abs(vw - r.right) < Math.max(180, vw * .35);
      const containsComposer = composer ? el.contains(composer) : false;
      let score = 0;
      if (containsComposer) score += 100;
      if (positioned) score += 35;
      if (rightAligned) score += 20;
      if (r.height > 500) score += 10;
      score += bonus || 0;
      // Prefer a container close to the current visible chat size, not the whole viewport/mount.
      score -= (r.width * r.height) / 180000;
      list.push({el, r, score});
    }

    if (composer) {
      let el = composer.parentElement;
      let depth = 0;
      while (el && el !== root.host && depth < 15) {
        add(el, 30 - depth);
        el = el.parentElement;
        depth++;
      }
    }

    for (const el of root.querySelectorAll('div, section, main, article')) add(el, 0);
    return list.sort((a,b) => b.score - a.score);
  }

  function applyPanelSizing(root) {
    const composer = findComposer(root);
    const candidates = panelCandidates(root, composer);
    if (!candidates.length) return false;

    const primary = candidates[0].el;
    const primaryRect = primary.getBoundingClientRect();
    const mobile = innerWidth <= 680;
    const targetW = mobile ? Math.max(300, Math.min(innerWidth - 24, 380)) : DESKTOP_W;
    const targetH = mobile
      ? Math.max(440, Math.min(MOBILE_MAX_H, innerHeight - 130))
      : Math.max(500, Math.min(DESKTOP_H, innerHeight - 130));

    // Sometimes Retell has a fixed wrapper + inner card with the same dimensions.
    // Resize the chosen card and any near-identical ancestors so the wrapper cannot keep it huge.
    const chain = [primary];
    let parent = primary.parentElement;
    for (let i=0; parent && i<5; i++, parent=parent.parentElement) {
      const r = parent.getBoundingClientRect();
      if (r.width >= primaryRect.width * .92 && r.height >= primaryRect.height * .92 &&
          r.width <= primaryRect.width * 1.35 && r.height <= primaryRect.height * 1.35) {
        chain.push(parent);
      }
    }

    for (const panel of chain) {
      panel.style.setProperty('width', targetW + 'px', 'important');
      panel.style.setProperty('height', targetH + 'px', 'important');
      panel.style.setProperty('max-width', 'calc(100vw - 24px)', 'important');
      panel.style.setProperty('max-height', 'calc(100vh - 120px)', 'important');
      panel.style.setProperty('min-width', '0', 'important');
      panel.style.setProperty('min-height', '0', 'important');
      panel.style.setProperty('transform', 'none', 'important');
      panel.style.setProperty('border-radius', mobile ? '22px' : '24px', 'important');
      panel.style.setProperty('overflow', 'hidden', 'important');
      panel.style.setProperty('box-shadow', '0 18px 55px rgba(44,40,36,.24)', 'important');
    }

    // Place only the actually positioned wrapper/card.
    const positioned = chain.find(el => ['fixed','absolute'].includes(getComputedStyle(el).position)) || primary;
    if (['fixed','absolute'].includes(getComputedStyle(positioned).position)) {
      positioned.style.setProperty('right', mobile ? '12px' : '20px', 'important');
      positioned.style.setProperty('bottom', mobile ? '82px' : '88px', 'important');
      positioned.style.setProperty('left', 'auto', 'important');
      positioned.style.setProperty('top', 'auto', 'important');
    }

    // Theme the visible card itself. Retell internal accent buttons still use component purple.
    primary.style.setProperty('border', '2px solid ' + COLORS.ink, 'important');
    primary.style.setProperty('background-color', COLORS.cream, 'important');
    primary.dataset.sweetpeaRetellCompact = 'true';
    return true;
  }

  function update() {
    scheduled = false;
    const roots = getRetellRoots();
    for (const root of roots) {
      injectTheme(root);
      recolorRetellDefaults(root);
      applyPanelSizing(root);
    }
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }

  function boot() {
    schedule();
    observer = new MutationObserver(schedule);
    observer.observe(document.documentElement, {childList:true, subtree:true, attributes:false});

    // Retell mounts/open-closes asynchronously; poll briefly so the first click is caught reliably.
    let ticks = 0;
    interval = setInterval(function () {
      schedule();
      ticks++;
      if (ticks > 120) { clearInterval(interval); interval = null; }
    }, 250);
  }

  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('orientationchange', function(){ setTimeout(schedule, 150); });
  document.addEventListener('click', function(){ setTimeout(schedule, 40); setTimeout(schedule, 250); }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once:true});
  else boot();
})();
