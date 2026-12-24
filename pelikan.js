document.addEventListener('DOMContentLoaded', function(){
  (function wireGalleryPromptCopy(){
    var promptNode = document.getElementById('prompt-text');
    var copyButton = document.getElementById('copy-prompt');
    var copyStatus = document.getElementById('copy-status');
    if (!copyButton || !promptNode) return;
    function setCopyStatus(message) {
      if (copyStatus) copyStatus.textContent = message;
    }
    function legacyCopy(text) {
      return new Promise(function (resolve, reject) {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.focus();
        area.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        document.body.removeChild(area);
        if (ok) resolve(); else reject(new Error('copy failed'));
      });
    }
    function copyText(text) {
      if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
      }
      return legacyCopy(text);
    }
    copyButton.addEventListener('click', function () {
      copyText(promptNode.textContent).then(function () {
        setCopyStatus('Kopiert.');
        copyButton.textContent = 'Kopiert';
        window.setTimeout(function () {
          if (copyButton.textContent === 'Kopiert') copyButton.textContent = 'Kopieren';
        }, 2000);
      }).catch(function () {
        setCopyStatus('Kopieren nicht möglich. Der Prompt steht im Feld und kann markiert werden.');
      });
    });
    document.querySelectorAll('.prompt-expand-control').forEach(function (details) {
      details.addEventListener('toggle', function () {
        var root = details.closest('.prompt-collapsible');
        if (root) root.classList.toggle('is-collapsed', !details.open);
      });
    });
  })();
  const board = document.getElementById('pelikan-board');
  if (!board) return;
  const fM = document.getElementById('pelikan-filter-manufacturer');
  const fModell = document.getElementById('pelikan-filter-modell');
  const fOrigin = document.getElementById('pelikan-filter-origin');
  const fSort = document.getElementById('pelikan-filter-sort');
  const pelikanResetBtn = document.getElementById('pelikan-filter-reset');
  const PELIKAN_SORT_STORAGE_KEY = 'openclaw-ops-pelikan-sort';
  function initPelikanSortSelect() {
    if (!fSort) return;
    try {
      localStorage.removeItem(PELIKAN_SORT_STORAGE_KEY);
      sessionStorage.removeItem(PELIKAN_SORT_STORAGE_KEY);
    } catch (e) { /* private mode */ }
    fSort.value = 'release';
  }
  initPelikanSortSelect();
  const pelikanAllItems = [...board.querySelectorAll('.pelikan-item')];
  function detachPelikanSections() {
    pelikanAllItems.forEach(item => board.appendChild(item));
    board.querySelectorAll('.pelikan-vendor-section').forEach(s => s.remove());
  }
  const fsRoot = document.getElementById('pelikan-fs');
  const fsFrame = document.getElementById('pelikan-fs-frame');
  const fsClose = document.getElementById('pelikan-fs-close');
  const fsMeta = document.getElementById('pelikan-fs-meta');
  let fsHistoryPushed = false;

  function fsCaptionFrom(el) {
    if (!el) return '';
    const node = el.closest('[data-fs-caption]');
    return node && node.dataset.fsCaption ? node.dataset.fsCaption : '';
  }

  const preloadHost = document.createElement('div');
  preloadHost.id = 'pelikan-preload-host';
  preloadHost.setAttribute('aria-hidden', 'true');
  document.body.appendChild(preloadHost);

  function fitPreview(iframe, wrap) {
    if (!wrap) wrap = iframe._pelikanWrap || iframe.closest('.pelikan-preview-wrap');
    if (!wrap) return;
    iframe._pelikanWrap = wrap;
    const resize = () => {
      let doc;
      try { doc = iframe.contentDocument; } catch (e) { return; }
      if (!doc) return;
      const body = doc.body || doc.documentElement;
      const stageOnly = wrap.dataset.stageOnly === '1';
      const frameOnly = wrap.dataset.frameOnly === '1';
      const sceneRoot = wrap.dataset.sceneRoot === '1';
      const fixedStage = wrap.dataset.fixedStage === '1';
      const wrapW = Math.max(wrap.clientWidth, wrap.getBoundingClientRect().width, 1);
      const wrapH = Math.max(wrap.clientHeight, wrap.getBoundingClientRect().height, 1);
      if (!doc.getElementById('pelikan-fit-style')) {
        const st = doc.createElement('style');
        st.id = 'pelikan-fit-style';
        let rules = ['#pelikan-fit-host{transform-origin:center center;display:inline-block;line-height:0;}'];
        if (stageOnly) {
          rules.push(
            'html,body{margin:0!important;padding:0!important;overflow:hidden!important;width:100%!important;height:100%!important;background:#120E26!important;}',
            'body{padding-top:0!important;display:block!important;}',
            'body::before,body::after{display:none!important;}',
            'header,aside.panel,footer,main .mechanics,main>.marquee{display:none!important;}',
            'main{padding:0!important;margin:0!important;width:100%!important;min-height:100%!important;display:flex!important;align-items:center!important;justify-content:center!important;}',
            '.workbench{width:auto!important;margin:0!important;padding:0!important;display:block!important;}',
            '.stage-wrap,.stage-frame{margin:0!important;padding:0!important;border:none!important;box-shadow:none!important;background:transparent!important;animation:none!important;opacity:1!important;}',
            '.caption,.chip,.paused-overlay{display:none!important;}',
            '.stage-view{transform-origin:center center;display:block!important;line-height:0;border-radius:0!important;overflow:hidden!important;background:#0A0E2A!important;}',
            '#scene{display:block!important;width:100%!important;height:auto!important;aspect-ratio:3/2;}',
          );
        } else if (frameOnly && sceneRoot) {
          rules.push(
            'html,body{margin:0!important;padding:0!important;overflow:hidden!important;width:100%!important;height:100%!important;background:transparent!important;}',
            'body{margin:0!important;padding:0!important;display:block!important;position:relative!important;overflow:hidden!important;background:transparent!important;}',
            'body>button{display:none!important;}',
            'svg,body>svg{width:auto!important;max-width:none!important;border-radius:0!important;}',
            '#pelikan-scene-shell{position:absolute!important;left:50%!important;top:50%!important;display:block!important;margin:0!important;overflow:visible!important;transform-origin:center center!important;line-height:0!important;}',
            '#pelikan-scene-shell svg#scene{display:block!important;width:100%!important;height:100%!important;margin:0!important;border-radius:0!important;}',
          );
        } else if (frameOnly) {
          rules.push(
            'html,body{margin:0!important;padding:0!important;overflow:hidden!important;width:100%!important;height:100%!important;}',
            'body{padding:0!important;display:flex!important;align-items:center!important;justify-content:center!important;min-height:100%!important;}',
            'body>h1,body>footer,body>button{display:none!important;}',
            '.frame{margin:0!important;padding:0!important;border:none!important;box-shadow:none!important;border-radius:0!important;width:auto!important;max-width:none!important;transform-origin:center center;display:block!important;line-height:0;overflow:hidden!important;}',
            '.frame svg{display:block!important;width:100%!important;height:auto!important;}',
          );
        } else {
          rules.push(
            'html,body{margin:0!important;padding:0!important;overflow:hidden!important;width:100%!important;height:100%!important;}',
            'body{display:flex!important;align-items:center!important;justify-content:center!important;}',
            'svg{max-width:none!important;max-height:none!important;}',
          );
        }
        st.textContent = rules.join('');
        (doc.head || doc.documentElement).appendChild(st);
      }
      const pad = 4;
      function primarySceneSvg() {
        const el = doc.querySelector('svg#scene');
        return el && el.localName === 'svg' ? el : null;
      }
      function unwrapFitHost() {
        const staleHost = doc.getElementById('pelikan-fit-host');
        if (!staleHost || !body) return;
        while (staleHost.firstChild) body.insertBefore(staleHost.firstChild, staleHost);
        staleHost.remove();
      }
      function centerBody() {
        if (!body) return;
        body.style.margin = '0';
        body.style.overflow = 'hidden';
        body.style.display = 'flex';
        body.style.alignItems = 'center';
        body.style.justifyContent = 'center';
      }
      function containFit(naturalW, naturalH) {
        const w = Math.max(naturalW, 1);
        const h = Math.max(naturalH, 1);
        return Math.min((wrapW - pad) / w, (wrapH - pad) / h);
      }
      function fitIframeRoot() {
        const root = doc.documentElement;
        if (!root) return;
        root.style.width = wrapW + 'px';
        root.style.height = wrapH + 'px';
        root.style.overflow = 'hidden';
        if (body) {
          body.style.width = wrapW + 'px';
          body.style.height = wrapH + 'px';
        }
      }
      function scaleElementContain(el, naturalW, naturalH) {
        el.style.transform = 'none';
        el.style.transformOrigin = 'center center';
        const fit = containFit(naturalW, naturalH);
        el.style.transform = 'scale(' + fit + ')';
        return fit;
      }
      function previewMeetSvg(svg) {
        if (!svg) return;
        const par = svg.getAttribute('preserveAspectRatio') || '';
        if (/slice/i.test(par)) {
          svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        } else if (!par) {
          svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        }
      }
      function expandSvgViewBoxForOverflow(svg, focusSelector) {
        if (!svg || svg.dataset.pelikanViewExpanded === '1') return;
        if (!svg.dataset.pelikanViewBase) {
          const raw = svg.getAttribute('viewBox');
          if (raw) svg.dataset.pelikanViewBase = raw;
        }
        const parts = (svg.dataset.pelikanViewBase || '').trim().split(/ +/).map(Number);
        if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) return;
        const vx = parts[0];
        const vy = parts[1];
        const vw = parts[2];
        const vh = parts[3];
        let bb = null;
        const focus = svg.querySelector(focusSelector || '#ride');
        if (focus) {
          try { bb = focus.getBBox(); } catch (e) { bb = null; }
        }
        if (!bb || bb.width < 1) {
          try { bb = svg.getBBox(); } catch (e) { bb = null; }
        }
        const pad = 24;
        const lf = 0.06;
        if (!bb || bb.width < 1) {
          svg.setAttribute('viewBox', (vx - vw * lf) + ' ' + vy + ' ' + (vw * (1 + lf)) + ' ' + vh);
          svg.dataset.pelikanViewExpanded = '1';
          return;
        }
        const needX0 = bb.x - pad < vx;
        const needY0 = bb.y - pad < vy;
        const needX1 = bb.x + bb.width + pad > vx + vw;
        const needY1 = bb.y + bb.height + pad > vy + vh;
        let x0 = vx;
        let y0 = vy;
        let x1 = vx + vw;
        let y1 = vy + vh;
        if (needX0) x0 = Math.min(vx, bb.x - pad);
        if (needY0) y0 = Math.min(vy, bb.y - pad);
        if (needX1) x1 = Math.max(vx + vw, bb.x + bb.width + pad);
        if (needY1) y1 = Math.max(vy + vh, bb.y + bb.height + pad);
        if (!needX0 && !needY0 && !needX1 && !needY1) {
          x0 = vx - vw * lf;
          x1 = vx + vw;
        }
        svg.setAttribute('viewBox', x0 + ' ' + y0 + ' ' + (x1 - x0) + ' ' + (y1 - y0));
        svg.dataset.pelikanViewExpanded = '1';
      }
      function svgContentBBox(svg) {
        const picks = ['#ride', '#scene', '#pelican', '#bicycle', 'g[id="ride"]'];
        for (let i = 0; i < picks.length; i += 1) {
          const node = svg.querySelector(picks[i]);
          if (!node) continue;
          try {
            const b = node.getBBox();
            if (b && b.width > 1 && b.height > 1) return b;
          } catch (e) { /* anonymous render */ }
        }
        const vb = svg.viewBox && svg.viewBox.baseVal;
        const vbW = (vb && vb.width > 0) ? vb.width : 0;
        let root = null;
        try { root = svg.getBBox(); } catch (e) { root = null; }
        if (root && root.width > 1 && root.height > 1 && (!vbW || root.width <= vbW * 1.2)) {
          return root;
        }
        let best = null;
        svg.querySelectorAll(':scope > g').forEach((g) => {
          try {
            const b = g.getBBox();
            if (!best || b.width * b.height > best.width * best.height) best = b;
          } catch (e) { /* skip */ }
        });
        return best || root;
      }
      function tightenSvgToContent(svg, padFrac, opts) {
        if (!svg || svg.dataset.pelikanTightened === '1') return null;
        const allowSparse = !(opts && opts.allowSparse === false);
        const vb = svg.viewBox && svg.viewBox.baseVal;
        let vbX = (vb && vb.width > 0) ? vb.x : 0;
        let vbY = (vb && vb.height > 0) ? vb.y : 0;
        let vbW = (vb && vb.width > 0) ? vb.width : 0;
        let vbH = (vb && vb.height > 0) ? vb.height : 0;
        if (!vbW || !vbH) {
          vbW = parseFloat(svg.getAttribute('width')) || 0;
          vbH = parseFloat(svg.getAttribute('height')) || 0;
          vbX = 0;
          vbY = 0;
        }
        if (!vbW || !vbH) return null;
        const bb = svgContentBBox(svg);
        if (!bb || bb.width < 1 || bb.height < 1) return null;
        const pf = padFrac == null ? 0.08 : padFrac;
        const vbArea = vbW * vbH;
        const bbArea = bb.width * bb.height;
        const overflow = bb.x < vbX || bb.y < vbY
          || bb.x + bb.width > vbX + vbW || bb.y + bb.height > vbY + vbH;
        const sparse = allowSparse && bbArea / vbArea < 0.38;
        if (!overflow && !sparse) return { w: vbW, h: vbH };
        let x0 = overflow ? Math.min(vbX, bb.x) : bb.x;
        let y0 = overflow ? Math.min(vbY, bb.y) : bb.y;
        let x1 = overflow ? Math.max(vbX + vbW, bb.x + bb.width) : bb.x + bb.width;
        let y1 = overflow ? Math.max(vbY + vbH, bb.y + bb.height) : bb.y + bb.height;
        if (!overflow) {
          x0 = bb.x;
          y0 = bb.y;
          x1 = bb.x + bb.width;
          y1 = bb.y + bb.height;
        }
        const pw = (x1 - x0) * (1 + 2 * pf);
        const ph = (y1 - y0) * (1 + 2 * pf);
        const px = x0 - (x1 - x0) * pf;
        const py = y0 - (y1 - y0) * pf;
        svg.setAttribute('viewBox', px + ' ' + py + ' ' + pw + ' ' + ph);
        svg.dataset.pelikanTightened = '1';
        return { w: pw, h: ph };
      }
      function svgNaturalSize(svg) {
        const vb = svg.viewBox && svg.viewBox.baseVal;
        if (vb && vb.width > 0 && vb.height > 0) {
          return { w: vb.width, h: vb.height };
        }
        const aw = parseFloat(svg.getAttribute('width')) || svg.offsetWidth || 1;
        const ah = parseFloat(svg.getAttribute('height')) || svg.offsetHeight || 1;
        return { w: aw, h: ah };
      }
      function applyFluidSvg(svg, opts) {
        previewMeetSvg(svg);
        if (opts && opts.tighten === true) tightenSvgToContent(svg, null, opts);
        svg.style.display = 'block';
        svg.style.transform = 'none';
        svg.style.setProperty('width', '100%', 'important');
        svg.style.setProperty('height', 'auto', 'important');
        svg.style.setProperty('max-width', '100%', 'important');
        svg.style.setProperty('max-height', (wrapH - pad) + 'px', 'important');
      }
      function prepareAnimatedScene(sceneEl) {
        if (!sceneEl || sceneEl.dataset.pelikanScenePrepared === '1') return;
        if (!doc.getElementById('pelikan-scene-preview')) {
          const st = doc.createElement('style');
          st.id = 'pelikan-scene-preview';
          st.textContent = [
            '.scene *{animation-play-state:paused!important}',
            '.bicycle-group{animation:none!important;left:50%!important;margin-left:-120px!important}',
            '.cloud,.road-lines .line,.ground{animation:none!important}',
          ].join('');
          (doc.head || doc.documentElement).appendChild(st);
        }
        const sceneSvg = sceneEl.querySelector('svg');
        if (sceneSvg) {
          sceneSvg.removeAttribute('transform');
          sceneSvg.style.transform = 'none';
        }
        sceneEl.dataset.pelikanScenePrepared = '1';
      }
      function measureSceneContentBox(sceneEl) {
        if (!sceneEl) return null;
        const cr = sceneEl.getBoundingClientRect();
        let minL = Infinity;
        let minT = Infinity;
        let maxR = -Infinity;
        let maxB = -Infinity;
        let n = 0;
        sceneEl.querySelectorAll('.bicycle-group, .pelican-group').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.width < 2 || r.height < 2) return;
          minL = Math.min(minL, r.left - cr.left);
          minT = Math.min(minT, r.top - cr.top);
          maxR = Math.max(maxR, r.right - cr.left);
          maxB = Math.max(maxB, r.bottom - cr.top);
          n += 1;
        });
        if (!n || !Number.isFinite(minL)) return null;
        return { x: minL, y: minT, w: maxR - minL, h: maxB - minT };
      }
      function cropSceneToContent(sceneEl) {
        if (!sceneEl) return null;
        if (sceneEl.dataset.pelikanSceneCropped === '1') {
          const existing = sceneEl.querySelector('.pelikan-scene-crop');
          if (!existing) return null;
          const nw = parseFloat(existing.dataset.pelikanNatW || '0');
          const nh = parseFloat(existing.dataset.pelikanNatH || '0');
          if (nw > 4 && nh > 4) return { w: nw, h: nh };
          return null;
        }
        const sw = Math.max(sceneEl.offsetWidth, sceneEl.scrollWidth, 1);
        const sh = Math.max(sceneEl.offsetHeight, sceneEl.scrollHeight, 1);
        const box = measureSceneContentBox(sceneEl);
        if (!box || box.w < 4 || box.h < 4) return null;
        if (box.w * box.h >= sw * sh * 0.52) return null;
        const pf = 0.14;
        let ox = box.x - box.w * pf;
        let oy = box.y - box.h * pf;
        let cx = box.x + box.w + box.w * pf;
        let cy = box.y + box.h + box.h * pf;
        ox = Math.max(0, ox);
        oy = Math.max(0, oy);
        cx = Math.min(sw, cx);
        cy = Math.min(sh, cy);
        const cw = Math.max(box.w, cx - ox);
        const ch = Math.max(box.h, cy - oy);
        const crop = doc.createElement('div');
        crop.className = 'pelikan-scene-crop';
        crop.style.position = 'relative';
        crop.style.overflow = 'hidden';
        crop.style.width = cw + 'px';
        crop.style.height = ch + 'px';
        crop.style.lineHeight = '0';
        crop.dataset.pelikanNatW = String(cw);
        crop.dataset.pelikanNatH = String(ch);
        const inner = doc.createElement('div');
        inner.style.position = 'absolute';
        inner.style.left = (-ox) + 'px';
        inner.style.top = (-oy) + 'px';
        inner.style.width = sw + 'px';
        inner.style.height = sh + 'px';
        while (sceneEl.firstChild) inner.appendChild(sceneEl.firstChild);
        crop.appendChild(inner);
        sceneEl.appendChild(crop);
        sceneEl.dataset.pelikanSceneCropped = '1';
        return { w: cw, h: ch };
      }
      function optimizeDocSvgs() {
        doc.querySelectorAll('svg').forEach((svg) => previewMeetSvg(svg));
      }
      if (stageOnly) {
        const viewport = doc.querySelector('.stage-view');
        const scene = doc.getElementById('scene');
        if (viewport && scene) {
          viewport.style.transform = 'none';
          const w = Math.max(viewport.offsetWidth, scene.getBoundingClientRect().width, 1);
          const h = Math.max(viewport.offsetHeight, scene.getBoundingClientRect().height, 1);
          viewport.style.transform = 'scale(' + containFit(w, h) + ')';
          return;
        }
      }
      if (frameOnly) {
        if (sceneRoot) {
          const scene = doc.getElementById('scene');
          const root = doc.documentElement;
          if (scene && root && body) {
            root.style.width = wrapW + 'px';
            root.style.height = wrapH + 'px';
            body.style.width = wrapW + 'px';
            body.style.height = wrapH + 'px';
            let shell = doc.getElementById('pelikan-scene-shell');
            if (!shell) {
              shell = doc.createElement('div');
              shell.id = 'pelikan-scene-shell';
              body.insertBefore(shell, scene);
              shell.appendChild(scene);
            }
            const vb = scene.viewBox && scene.viewBox.baseVal;
            const w = (vb && vb.width > 0) ? vb.width : 800;
            const h = (vb && vb.height > 0) ? vb.height : 500;
            shell.style.width = w + 'px';
            shell.style.height = h + 'px';
            scene.style.width = '100%';
            scene.style.height = '100%';
            scene.style.transform = 'none';
            shell.style.transform = 'none';
            const fit = Math.min((wrapW - pad) / w, (wrapH - pad) / h);
            shell.style.transform = 'translate(-50%,-50%) scale(' + fit + ')';
            try {
              iframe.dataset.pelikanCover = fit.toFixed(4);
            } catch (e) { /* strict dataset */ }
          }
          return;
        }
        const viewport = doc.querySelector('.frame');
        const scene = viewport && viewport.querySelector('svg');
        if (viewport && scene) {
          viewport.style.transform = 'none';
          const w = Math.max(viewport.offsetWidth, scene.getBoundingClientRect().width, 1);
          const h = Math.max(viewport.offsetHeight, scene.getBoundingClientRect().height, 1);
          viewport.style.transform = 'scale(' + containFit(w, h) + ')';
        }
        return;
      }
      if (fixedStage) {
        const stage = doc.querySelector('.stage');
        const svg = stage && stage.querySelector('svg');
        if (stage && svg) {
          doc.querySelectorAll('.chrome,.caption,.hint,.topbar,.controls').forEach((el) => {
            el.style.setProperty('display', 'none', 'important');
          });
          unwrapFitHost();
          fitIframeRoot();
          centerBody();
          stage.style.position = 'relative';
          stage.style.inset = 'auto';
          stage.style.top = '0';
          stage.style.left = '0';
          stage.style.right = 'auto';
          stage.style.bottom = 'auto';
          stage.style.width = 'auto';
          stage.style.height = 'auto';
          stage.style.flex = '0 0 auto';
          stage.style.transform = 'none';
          stage.style.lineHeight = '0';
          stage.style.overflow = 'visible';
          let fst = doc.getElementById('pelikan-fixed-stage-fit');
          if (!fst) {
            fst = doc.createElement('style');
            fst.id = 'pelikan-fixed-stage-fit';
            (doc.head || doc.documentElement).appendChild(fst);
          }
          fst.textContent = '.stage{position:relative!important;inset:auto!important;top:auto!important;left:auto!important;right:auto!important;bottom:auto!important;overflow:visible!important;line-height:0!important}';
          if (!svg.dataset.pelikanViewBase) {
            const rawVb = svg.getAttribute('viewBox');
            if (rawVb) svg.dataset.pelikanViewBase = rawVb;
          }
          if (svg.dataset.pelikanViewBase) svg.setAttribute('viewBox', svg.dataset.pelikanViewBase);
          try { delete svg.dataset.pelikanViewExpanded; } catch (e) { svg.removeAttribute('data-pelikan-view-expanded'); }
          previewMeetSvg(svg);
          expandSvgViewBoxForOverflow(svg, '#ride');
          const staged = svgNaturalSize(svg);
          const stageFit = containFit(staged.w, staged.h);
          const dw = Math.round(staged.w * stageFit);
          const dh = Math.round(staged.h * stageFit);
          stage.style.width = dw + 'px';
          stage.style.height = dh + 'px';
          svg.style.display = 'block';
          svg.style.width = dw + 'px';
          svg.style.height = dh + 'px';
          svg.style.transform = 'none';
          svg.style.setProperty('max-width', 'none', 'important');
          svg.style.setProperty('max-height', 'none', 'important');
          return;
        }
      }
      const sceneEl = primarySceneSvg();
      if (sceneEl && !stageOnly && !frameOnly && !sceneRoot && !fixedStage) {
        unwrapFitHost();
        fitIframeRoot();
        centerBody();
        const mount = sceneEl.closest('.stage') || sceneEl.closest('main') || sceneEl;
        doc.querySelectorAll('body > *').forEach((el) => {
          if (el === mount || el.tagName === 'SCRIPT' || el.id === 'pelikan-fit-style') return;
          el.style.setProperty('display', 'none', 'important');
        });
        if (mount !== sceneEl) {
          mount.querySelectorAll(':scope > *').forEach((el) => {
            if (el === sceneEl) return;
            if (el.tagName === 'SCRIPT') return;
            el.style.setProperty('display', 'none', 'important');
          });
          mount.style.display = 'block';
          mount.style.position = 'relative';
          mount.style.width = 'auto';
          mount.style.height = 'auto';
          mount.style.flex = '0 0 auto';
          mount.style.margin = '0';
          mount.style.padding = '0';
          mount.style.transform = 'none';
          mount.style.overflow = 'visible';
          mount.style.maxWidth = 'none';
          mount.style.aspectRatio = 'auto';
          mount.style.background = 'transparent';
        }
        previewMeetSvg(sceneEl);
        const staged = svgNaturalSize(sceneEl);
        const stageFit = containFit(staged.w, staged.h);
        const dw = Math.round(staged.w * stageFit);
        const dh = Math.round(staged.h * stageFit);
        mount.style.width = dw + 'px';
        mount.style.height = dh + 'px';
        sceneEl.style.display = 'block';
        sceneEl.style.width = dw + 'px';
        sceneEl.style.height = dh + 'px';
        sceneEl.style.transform = 'none';
        sceneEl.style.setProperty('max-width', 'none', 'important');
        sceneEl.style.setProperty('max-height', 'none', 'important');
        return;
      }
      const mainMount = body && body.querySelector(':scope > main');
      const mainSvg = mainMount && mainMount.querySelector(':scope > svg');
      if (mainMount && mainSvg && !primarySceneSvg() && !stageOnly && !frameOnly && !sceneRoot && !fixedStage) {
        unwrapFitHost();
        fitIframeRoot();
        centerBody();
        doc.querySelectorAll('body > *').forEach((el) => {
          if (el === mainMount || el.tagName === 'SCRIPT' || el.id === 'pelikan-fit-style') return;
          el.style.setProperty('display', 'none', 'important');
        });
        mainMount.querySelectorAll(':scope > *').forEach((el) => {
          if (el === mainSvg || el.tagName === 'SCRIPT') return;
          el.style.setProperty('display', 'none', 'important');
        });
        mainMount.style.display = 'block';
        mainMount.style.width = 'auto';
        mainMount.style.height = 'auto';
        mainMount.style.flex = '0 0 auto';
        mainMount.style.margin = '0';
        mainMount.style.padding = '0';
        mainMount.style.transform = 'none';
        mainMount.style.overflow = 'visible';
        mainMount.style.maxWidth = 'none';
        mainMount.style.background = 'transparent';
        previewMeetSvg(mainSvg);
        const mainStaged = svgNaturalSize(mainSvg);
        const mainFit = containFit(mainStaged.w, mainStaged.h);
        const mdw = Math.round(mainStaged.w * mainFit);
        const mdh = Math.round(mainStaged.h * mainFit);
        mainMount.style.width = mdw + 'px';
        mainMount.style.height = mdh + 'px';
        mainSvg.style.display = 'block';
        mainSvg.style.width = mdw + 'px';
        mainSvg.style.height = mdh + 'px';
        mainSvg.style.transform = 'none';
        mainSvg.style.setProperty('max-width', 'none', 'important');
        mainSvg.style.setProperty('max-height', 'none', 'important');
        return;
      }
      const sceneWrap = body && body.querySelector(':scope > .scene');
      if (sceneWrap && !primarySceneSvg() && !stageOnly && !frameOnly && !sceneRoot && !fixedStage) {
        unwrapFitHost();
        fitIframeRoot();
        centerBody();
        doc.querySelectorAll('body > *').forEach((el) => {
          if (el === sceneWrap || el.tagName === 'SCRIPT' || el.id === 'pelikan-fit-style') return;
          el.style.setProperty('display', 'none', 'important');
        });
        prepareAnimatedScene(sceneWrap);
        sceneWrap.style.display = 'block';
        sceneWrap.style.transform = 'none';
        sceneWrap.style.transformOrigin = 'center center';
        sceneWrap.style.flex = '0 0 auto';
        sceneWrap.style.margin = '0';
        void sceneWrap.offsetWidth;
        const cropped = cropSceneToContent(sceneWrap);
        if (cropped) {
          const cropEl = sceneWrap.querySelector('.pelikan-scene-crop');
          const fit = containFit(cropped.w, cropped.h);
          const dw = Math.round(cropped.w * fit);
          const dh = Math.round(cropped.h * fit);
          sceneWrap.style.width = dw + 'px';
          sceneWrap.style.height = dh + 'px';
          sceneWrap.style.transform = 'none';
          if (cropEl) {
            cropEl.style.width = dw + 'px';
            cropEl.style.height = dh + 'px';
            const inner = cropEl.firstElementChild;
            if (inner) {
              inner.style.transform = 'scale(' + fit + ')';
              inner.style.transformOrigin = 'top left';
            }
          }
          return;
        }
        const sceneSvg = sceneWrap.querySelector('svg');
        if (sceneSvg) {
          previewMeetSvg(sceneSvg);
          const nat = svgNaturalSize(sceneSvg);
          const fit = containFit(nat.w, nat.h);
          const dw = Math.round(nat.w * fit);
          const dh = Math.round(nat.h * fit);
          sceneWrap.style.width = dw + 'px';
          sceneWrap.style.height = dh + 'px';
          sceneWrap.style.transform = 'none';
          sceneWrap.style.overflow = 'hidden';
          sceneSvg.style.display = 'block';
          sceneSvg.style.width = dw + 'px';
          sceneSvg.style.height = dh + 'px';
          sceneSvg.style.transform = 'none';
          sceneSvg.style.setProperty('max-width', 'none', 'important');
          sceneSvg.style.setProperty('max-height', 'none', 'important');
          return;
        }
        const sw = Math.max(sceneWrap.scrollWidth, sceneWrap.offsetWidth, 1);
        const sh = Math.max(sceneWrap.scrollHeight, sceneWrap.offsetHeight, 1);
        const sceneFit = containFit(sw, sh);
        sceneWrap.style.width = Math.round(sw * sceneFit) + 'px';
        sceneWrap.style.height = Math.round(sh * sceneFit) + 'px';
        sceneWrap.style.transform = 'none';
        return;
      }
      const gameRoot = doc.getElementById('game-container');
      if (gameRoot && !stageOnly && !frameOnly && !sceneRoot && !fixedStage) {
        unwrapFitHost();
        fitIframeRoot();
        centerBody();
        const gst = doc.getElementById('pelikan-game-fit');
        if (gst) gst.remove();
        const ngst = doc.createElement('style');
        ngst.id = 'pelikan-game-fit';
        ngst.textContent = [
          'html,body{overflow:hidden!important;margin:0!important;padding:0!important;',
          'width:' + wrapW + 'px!important;height:' + wrapH + 'px!important;}',
          '#game-container{max-width:480px!important;width:100%!important;margin:0 auto!important;',
          'height:' + wrapH + 'px!important;max-height:100%!important;box-sizing:border-box!important;',
          'transform-origin:center center!important;}',
          '#game-canvas{width:100%!important;height:100%!important;}',
        ].join('');
        (doc.head || doc.documentElement).appendChild(ngst);
        gameRoot.style.transform = 'none';
        gameRoot.style.flex = '0 0 auto';
        const w = Math.max(gameRoot.offsetWidth, 320);
        const h = Math.max(gameRoot.scrollHeight, gameRoot.offsetHeight, wrapH);
        scaleElementContain(gameRoot, w, h);
        return;
      }
      const loneSvg = body && body.children.length === 1 && body.firstElementChild
        && body.firstElementChild.localName === 'svg'
        ? body.firstElementChild : null;
      if (loneSvg && !stageOnly && !frameOnly && !sceneRoot && !fixedStage) {
        unwrapFitHost();
        fitIframeRoot();
        centerBody();
        previewMeetSvg(loneSvg);
        const loneNat = svgNaturalSize(loneSvg);
        const loneFit = containFit(loneNat.w, loneNat.h);
        const ldw = Math.round(loneNat.w * loneFit);
        const ldh = Math.round(loneNat.h * loneFit);
        loneSvg.style.display = 'block';
        loneSvg.style.width = ldw + 'px';
        loneSvg.style.height = ldh + 'px';
        loneSvg.style.transform = 'none';
        loneSvg.style.setProperty('max-width', 'none', 'important');
        loneSvg.style.setProperty('max-height', 'none', 'important');
        return;
      }
      let host = doc.getElementById('pelikan-fit-host');
      if (!host) {
        host = doc.createElement('div');
        host.id = 'pelikan-fit-host';
        const bucket = doc.createElement('div');
        while (body.firstChild) bucket.appendChild(body.firstChild);
        host.appendChild(bucket);
        body.appendChild(host);
      }
      host.style.transform = 'none';
      centerBody();
      host.style.display = 'inline-block';
      host.style.lineHeight = '0';
      host.style.transformOrigin = 'center center';
      fitIframeRoot();
      optimizeDocSvgs();
      const w = Math.max(host.scrollWidth, host.offsetWidth, 1);
      const h = Math.max(host.scrollHeight, host.offsetHeight, 1);
      scaleElementContain(host, w, h);
    };
    try { resize(); } catch (e) { console.warn('pelikan fitPreview', e); }
    iframe._pelikanResize = resize;
  }

  function safeFitPreview(iframe, wrap) {
    try { fitPreview(iframe, wrap); } catch (e) { console.warn('pelikan fitPreview', e); }
  }

  function afterIframePaint(iframe, wrap, done) {
    safeFitPreview(iframe, wrap);
    const tightFit = wrap.dataset.stageOnly === '1' || wrap.dataset.frameOnly === '1';
    const sceneRootFit = wrap.dataset.sceneRoot === '1';
    const delay = tightFit ? 400 : 60;
    const finishDone = () => {
      try { done(); } catch (e) { console.warn('pelikan afterIframePaint done', e); }
    };
    setTimeout(() => {
      safeFitPreview(iframe, wrap);
      requestAnimationFrame(() => requestAnimationFrame(finishDone));
    }, delay);
    if (tightFit) [400, 900].forEach(t => setTimeout(() => safeFitPreview(iframe, wrap), t));
    if (sceneRootFit) {
      [50, 200, 600, 1600, 3200].forEach(t => setTimeout(() => safeFitPreview(iframe, wrap), t));
    }
  }

  window.addEventListener('resize', () => {
    board.querySelectorAll('.pelikan-live[data-loaded="1"]').forEach((iframe) => {
      if (typeof iframe._pelikanResize === 'function') iframe._pelikanResize();
    });
  });

  function visibleItemsInPaintOrder() {
    return [...document.querySelectorAll('#pelikan-board .pelikan-item')]
      .filter(el => !el.classList.contains('hidden'))
      .sort((a, b) => {
        const ra = a.getBoundingClientRect();
        const rb = b.getBoundingClientRect();
        if (Math.abs(ra.top - rb.top) > 8) return ra.top - rb.top;
        return ra.left - rb.left;
      });
  }

  function whenThumbsReady(items, done) {
    const thumbs = items.map(item => item.querySelector('.pelikan-thumb')).filter(Boolean);
    if (!thumbs.length) { done(); return; }
    let pending = thumbs.length;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      done();
    };
    const tick = () => { pending -= 1; if (pending <= 0) finish(); };
    setTimeout(finish, 1500);
    thumbs.forEach(img => {
      if (img.complete) tick();
      else { img.addEventListener('load', tick, { once: true }); img.addEventListener('error', tick, { once: true }); }
    });
  }

  function itemAnimationDone(item) {
    return item.dataset.animationReady === '1';
  }

  const LOAD_TIMEOUT_MS = 20000;

  function isIosLike() {
    return /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function kickPreviewAnimation(iframe) {
    try {
      const w = iframe.contentWindow;
      const d = iframe.contentDocument;
      if (!d) return;
      const bike = d.querySelector('#bicycle');
      const pelicanNode = d.querySelector('#pelican');
      if (bike && !bike.getAttribute('transform')) bike.setAttribute('transform', 'translate(0)');
      if (pelicanNode && !pelicanNode.getAttribute('transform')) pelicanNode.setAttribute('transform', 'translate(0)');
      const toggle = d.getElementById('toggle');
      if (w && typeof w.setPlaying === 'function') { w.setPlaying(true); }
      else if (w && typeof w.setPaused === 'function') { w.setPaused(false); }
      const ov = d.getElementById('pausedOverlay');
      if (ov && ov.classList.contains('show')) {
        ov.click();
      }
      if (toggle) {
        const label = (toggle.textContent || '').trim();
        if (/^play$/i.test(label)) toggle.click();
      }
      if (d.body) {
        const btnPlay = d.getElementById('toggle');
        const label = btnPlay && btnPlay.textContent ? btnPlay.textContent.trim() : '';
        if (/^pause$/i.test(label)) {
          d.body.classList.remove('paused', 'still');
          d.querySelectorAll('*').forEach((el) => { el.style.animationPlayState = 'running'; });
        } else {
          d.body.classList.remove('still');
        }
      }
      if (w && typeof w.getAnimations === 'function') {
        w.getAnimations().forEach((a) => { try { a.play(); } catch (e) {} });
      }
      d.querySelectorAll('*').forEach((el) => {
        if (typeof el.getAnimations !== 'function') return;
        el.getAnimations().forEach((a) => { try { a.play(); } catch (e) {} });
      });
    } catch (e) { /* cross-origin or sandbox */ }
  }

  function closeFs(fromPopstate) {
    if (!fsRoot || fsRoot.classList.contains('is-hidden')) return;
    fsRoot.classList.add('is-hidden');
    if (fsFrame) fsFrame.src = 'about:blank';
    if (fsMeta) fsMeta.textContent = '';
    document.body.classList.remove('pelikan-fs-open');
    if (fsHistoryPushed && !fromPopstate) {
      fsHistoryPushed = false;
      history.back();
    } else {
      fsHistoryPushed = false;
    }
  }

  function focusFsFrameForPlay() {
    if (!fsFrame || !fsRoot || fsRoot.dataset.playMode !== '1') return;
    try { fsFrame.focus({ preventScroll: true }); } catch (e) {}
    try {
      const w = fsFrame.contentWindow;
      const d = fsFrame.contentDocument;
      if (w) w.focus();
      if (d) {
        const canvas = d.querySelector('canvas');
        if (canvas && typeof canvas.focus === 'function') canvas.focus();
      }
    } catch (e) { /* sandbox */ }
  }

  function openFs(href, caption) {
    if (!fsRoot || !fsFrame || !href) return;
    if (fsMeta) fsMeta.textContent = caption || '';
    fsFrame.src = href;
    fsRoot.classList.remove('is-hidden');
    document.body.classList.add('pelikan-fs-open');
    if (!fsHistoryPushed) {
      history.pushState({ pelikanFs: true }, '');
      fsHistoryPushed = true;
    }
    const startAnim = () => {
      kickPreviewAnimation(fsFrame);
      focusFsFrameForPlay();
    };
    fsFrame.addEventListener('load', startAnim, { once: true });
    [120, 500, 1200].forEach((t) => setTimeout(startAnim, t));
  }

  if (fsClose) fsClose.addEventListener('click', () => closeFs(false));
  window.addEventListener('popstate', () => {
    if (fsHistoryPushed) closeFs(true);
  });

  function iframeDocumentReady(iframe) {
    try {
      const doc = iframe.contentDocument;
      if (!doc) return false;
      const rs = doc.readyState;
      if (rs !== 'complete' && rs !== 'interactive') return false;
      const body = doc.body;
      return !!(body && body.childNodes.length > 0);
    } catch (e) { return false; }
  }

  function startSequentialAnimations() {
    if (board.dataset.staticPreview === '1') {
      visibleItemsInPaintOrder().forEach((item) => {
        item.dataset.animationReady = '1';
      });
      return;
    }
    let ordered = visibleItemsInPaintOrder();
    let index = 0;
    let inflight = null;
    const iosLike = isIosLike();

    const revealLive = (iframe, item) => {
      if (itemAnimationDone(item)) return true;
      const wrap = item.querySelector('.pelikan-preview-wrap');
      const slot = item.querySelector('.pelikan-live-slot');
      const thumb = item.querySelector('.pelikan-thumb');
      if (!wrap || !slot || !thumb) return false;
      iframe._pelikanWrap = wrap;
      iframe.dataset.loaded = '1';
      slot.appendChild(iframe);
      iframe.classList.add('is-ready');
      thumb.classList.add('is-replaced');
      item.dataset.animationReady = '1';
      safeFitPreview(iframe, wrap);
      requestAnimationFrame(() => requestAnimationFrame(() => safeFitPreview(iframe, wrap)));
      const tightFit = wrap.dataset.stageOnly === '1' || wrap.dataset.frameOnly === '1';
      const sceneRootFit = wrap.dataset.sceneRoot === '1';
      [120, 350, 900].forEach((t) => setTimeout(() => safeFitPreview(iframe, wrap), t));
      if (tightFit) {
        [1500, 2800].forEach((t) => setTimeout(() => safeFitPreview(iframe, wrap), t));
      }
      if (sceneRootFit) {
        [50, 200, 600, 1600, 3200].forEach((t) => setTimeout(() => safeFitPreview(iframe, wrap), t));
        if (typeof ResizeObserver !== 'undefined' && !wrap._pelikanSceneRo) {
          wrap._pelikanSceneRo = new ResizeObserver(() => safeFitPreview(iframe, wrap));
          wrap._pelikanSceneRo.observe(wrap);
        }
      }
      kickPreviewAnimation(iframe);
      [80, 250, 700].forEach((t) => setTimeout(() => kickPreviewAnimation(iframe), t));
      return true;
    };

    const scheduleLoadNext = () => {
      requestAnimationFrame(() => requestAnimationFrame(loadNext));
    };

    const loadNext = () => {
      if (inflight) return;
      while (index < ordered.length) {
        const item = ordered[index];
        if (itemAnimationDone(item)) { index += 1; continue; }
        const wrap = item.querySelector('.pelikan-preview-wrap');
        const thumb = item.querySelector('.pelikan-thumb');
        if (!wrap || !thumb) { index += 1; continue; }
        const src = wrap.dataset.previewSrc;
        if (!src) { index += 1; continue; }
        const w = Math.max(wrap.clientWidth, 300);
        const h = Math.max(wrap.clientHeight, Math.round(w / 1.5));
        preloadHost.style.width = w + 'px';
        preloadHost.style.height = h + 'px';
        preloadHost.replaceChildren();
        const iframe = document.createElement('iframe');
        iframe.className = 'pelikan-live';
        iframe.title = thumb.alt || 'Pelikan-Vorschau';
        iframe.setAttribute('scrolling', 'no');
        iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin');
        iframe.style.width = '100%';
        iframe.style.height = '100%';
        iframe._pelikanWrap = wrap;
        preloadHost.appendChild(iframe);

        let settled = false;
        let loadTimer = null;
        let pollTimer = null;
        const clearTimers = () => {
          if (loadTimer) { clearTimeout(loadTimer); loadTimer = null; }
          if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
        };

        const finish = () => {
          if (settled) return;
          settled = true;
          clearTimers();
          let revealed = false;
          try {
            revealed = revealLive(iframe, item);
          } catch (e) {
            console.warn('pelikan revealLive', e);
            preloadHost.replaceChildren();
            inflight = null;
            index += 1;
            scheduleLoadNext();
            return;
          }
          preloadHost.replaceChildren();
          inflight = null;
          if (revealed) index += 1;
          scheduleLoadNext();
        };

        inflight = { item, finish };

        const stageOnly = wrap.dataset.stageOnly === '1';
        const frameOnly = wrap.dataset.frameOnly === '1';
        const sceneRoot = wrap.dataset.sceneRoot === '1';
        const tightFit = stageOnly || frameOnly;
        const timeoutMs = tightFit ? 60000 : LOAD_TIMEOUT_MS;
        loadTimer = setTimeout(finish, timeoutMs);

        const srcAt = Date.now();
        const minReadyMs = sceneRoot ? 900 : (tightFit ? 700 : (iosLike ? 350 : 0));
        const stageSceneReady = () => {
          try {
            const d = iframe.contentDocument;
            if (!d) return false;
            if (frameOnly && sceneRoot) {
              const scene = d.getElementById('scene');
              return !!(scene && scene.childNodes.length > 0);
            }
            if (frameOnly) {
              const svg = d.querySelector('.frame svg');
              return !!(svg && svg.childNodes.length > 0);
            }
            const scene = d.getElementById('scene');
            return !!(scene && scene.childNodes.length > 0);
          } catch (e) { return false; }
        };
        const tryReadyFinish = () => {
          if (settled) return;
          if (!iframeDocumentReady(iframe)) return;
          if (tightFit && !stageSceneReady()) return;
          if (Date.now() - srcAt < minReadyMs) return;
          afterIframePaint(iframe, wrap, finish);
        };

        if (iosLike || tightFit) {
          pollTimer = setInterval(tryReadyFinish, 160);
          iframe.addEventListener('load', tryReadyFinish, { once: true });
        } else {
          iframe.addEventListener('load', () => afterIframePaint(iframe, wrap, finish), { once: true });
        }
        iframe.addEventListener('error', finish, { once: true });
        const join = src.indexOf('?') >= 0 ? '&' : '?';
        iframe.src = src + join + 'pelikanGallery=1';
        return;
      }
      inflight = null;
      preloadHost.replaceChildren();
    };

    whenThumbsReady(ordered, loadNext);
  }

  function wireFullscreenClicks() {
    board.querySelectorAll('.pelikan-preview-wrap').forEach(wrap => {
      const href = wrap.dataset.fullscreen;
      if (!href) return;
      const open = () => openFs(href, fsCaptionFrom(wrap));
      wrap.addEventListener('click', open);
      wrap.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
    board.querySelectorAll('.pelikan-fullscreen[data-fs]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openFs(btn.getAttribute('data-fs'), fsCaptionFrom(btn));
      });
    });
  }

  function makeSection(groupKey, heading) {
    const section = document.createElement('section');
    section.className = 'pelikan-vendor-section';
    section.dataset.groupKey = groupKey;
    section.dataset.manufacturer = groupKey;
    section.innerHTML =
      '<h2 class="pelikan-vendor-title"></h2>' +
      '<div class="pelikan-vendor-break" aria-hidden="true"></div>' +
      '<div class="pelikan-row"></div>';
    section.querySelector('.pelikan-vendor-title').textContent = heading;
    return section;
  }

  function compareWithinManufacturer(a, b) {
    const fixedA = a.dataset.rowSlot !== undefined && a.dataset.rowSlot !== '';
    const fixedB = b.dataset.rowSlot !== undefined && b.dataset.rowSlot !== '';
    if (fixedA && fixedB) {
      const na = Number(a.dataset.rowSlot);
      const nb = Number(b.dataset.rowSlot);
      if (na !== nb) return na - nb;
      return (a.dataset.title || '').localeCompare(b.dataset.title || '', 'de');
    }
    const ra = a.dataset.release || '';
    const rb = b.dataset.release || '';
    const ua = ra ? 0 : 1;
    const ub = rb ? 0 : 1;
    if (ua !== ub) return ua - ub;
    if (ra && rb) {
      const da = Number(ra);
      const db = Number(rb);
      if (da !== db) return da - db;
      return compareReleaseTiebreak(a, b);
    }
    const sa = Number(a.dataset.strength || '50');
    const sb = Number(b.dataset.strength || '50');
    if (sa !== sb) return sa - sb;
    const ta = Number(a.dataset.mtime || '0');
    const tb = Number(b.dataset.mtime || '0');
    if (ta !== tb) return ta - tb;
    return (a.dataset.title || '').localeCompare(b.dataset.title || '', 'de');
  }

  function compareReleaseTiebreak(a, b) {
    const ga = a.dataset.modelGroup || '';
    const gb = b.dataset.modelGroup || '';
    if (ga !== gb) return ga.localeCompare(gb, 'de');
    const va = Number(a.dataset.version || '0');
    const vb = Number(b.dataset.version || '0');
    if (va !== vb) return va - vb;
    const tha = Number(a.dataset.thinking || '0');
    const thb = Number(b.dataset.thinking || '0');
    if (tha !== thb) return tha - thb;
    const ta = Number(a.dataset.mtime || '0');
    const tb = Number(b.dataset.mtime || '0');
    if (ta !== tb) return ta - tb;
    return compareByName(a, b);
  }

  const PREFERRED_VENDOR_ORDER = ['Alibaba', 'Google', 'OpenAI'];
  function vendorSortKey(name) {
    const idx = PREFERRED_VENDOR_ORDER.indexOf(name);
    return idx >= 0 ? idx : PREFERRED_VENDOR_ORDER.length;
  }

  function compareByName(a, b) {
    return (a.dataset.title || '').localeCompare(b.dataset.title || '', 'de');
  }

  function compareByRelease(a, b) {
    const miss = Number.NEGATIVE_INFINITY;
    const ra = a.dataset.release ? Number(a.dataset.release) : miss;
    const rb = b.dataset.release ? Number(b.dataset.release) : miss;
    if (ra !== rb) return rb - ra;
    return compareReleaseTiebreak(a, b);
  }

  function likeCount(item) {
    const bar = item.querySelector('.pelikan-item-votes');
    if (!bar) return 0;
    return Number(bar.dataset.like || '0') || 0;
  }

  function compareByLikes(a, b) {
    const la = likeCount(a);
    const lb = likeCount(b);
    if (lb !== la) return lb - la;
    return compareByRelease(a, b);
  }

  function refitVisibleLivePreviews() {
    const run = () => {
      board.querySelectorAll('.pelikan-item:not(.hidden) .pelikan-live[data-loaded="1"]').forEach((iframe) => {
        const wrap = iframe._pelikanWrap || iframe.closest('.pelikan-preview-wrap');
        if (!wrap || !wrap.clientWidth || !wrap.clientHeight) return;
        if (typeof iframe._pelikanResize === 'function') {
          iframe._pelikanResize();
        } else {
          fitPreview(iframe, wrap);
        }
      });
    };
    requestAnimationFrame(() => requestAnimationFrame(run));
    setTimeout(run, 120);
  }

  function apply(){
    detachPelikanSections();
    const items = pelikanAllItems;
    const m = fM ? fM.value : '';
    const modell = fModell ? fModell.value : '';
    const origin = fOrigin ? fOrigin.value : '';
    const sortMode = fSort ? fSort.value : 'release';
    items.forEach(item => {
      const okM = !m || item.dataset.manufacturer === m;
      const okModell = !modell || item.dataset.modell === modell;
      const okOrigin = !origin || item.dataset.origin === origin;
      item.classList.toggle('hidden', !(okM && okModell && okOrigin));
    });
    const visible = items.filter(el => !el.classList.contains('hidden'));

    if (sortMode === 'release' || sortMode === 'likes') {
      const cmp = sortMode === 'likes' ? compareByLikes : compareByRelease;
      const group = [...visible].sort(cmp);
      const section = makeSection('all', 'Alle Modelle');
      const row = section.querySelector('.pelikan-row');
      group.forEach(el => row.appendChild(el));
      board.appendChild(section);
      refitVisibleLivePreviews();
      return;
    }

    const buckets = new Map();
    const bucketOrder = [];
    visible.forEach(item => {
      const key = item.dataset.manufacturer || '';
      if (!buckets.has(key)) {
        buckets.set(key, []);
        bucketOrder.push(key);
      }
      buckets.get(key).push(item);
    });
    bucketOrder.sort((a, b) => {
      const da = vendorSortKey(a);
      const db = vendorSortKey(b);
      if (da !== db) return da - db;
      return a.localeCompare(b, 'de');
    });

    bucketOrder.forEach(key => {
      const group = buckets.get(key);
      if (!group || group.length === 0) return;
      group.sort(compareWithinManufacturer);
      const section = makeSection(key, key);
      const row = section.querySelector('.pelikan-row');
      group.forEach(el => row.appendChild(el));
      board.appendChild(section);
    });
    refitVisibleLivePreviews();
  }

  function resetPelikanFilters() {
    if (fM) fM.value = '';
    if (fModell) fModell.value = '';
    if (fOrigin) fOrigin.value = '';
    if (fSort) fSort.value = 'release';
    apply();
  }

  wireFullscreenClicks();
  [fM, fModell, fOrigin, fSort].forEach(el => { if (el) el.addEventListener('change', apply); });
  if (pelikanResetBtn) pelikanResetBtn.onclick = resetPelikanFilters;
  apply();
  requestAnimationFrame(() => requestAnimationFrame(startSequentialAnimations));

  (function wireGalleryVotes(){
    const voteBoard = document.getElementById('pelikan-board');
    if (!voteBoard) return;
    const gallery = voteBoard.dataset.galleryVotes;
    if (!gallery) return;
    const voteApi = voteBoard.dataset.voteApi || '';
    const exportMode = voteBoard.dataset.voteMode === 'export';
    const storageKey = 'openclaw-gallery-votes-' + gallery;

    function readStorage() {
      try { return JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch (e) { return {}; }
    }
    function writeStorage(data) {
      try { localStorage.setItem(storageKey, JSON.stringify(data)); } catch (e) { /* private mode */ }
    }
    function applyCounts(bar, like, dislike) {
      const likeBtn = bar.querySelector('.pelikan-vote-like .pelikan-vote-count');
      const dislikeBtn = bar.querySelector('.pelikan-vote-dislike .pelikan-vote-count');
      if (likeBtn) likeBtn.textContent = String(like);
      if (dislikeBtn) dislikeBtn.textContent = String(dislike);
    }
    function initBar(bar) {
      const key = bar.dataset.voteKey;
      if (!key) return;
      let like = parseInt(bar.dataset.like || '0', 10) || 0;
      let dislike = parseInt(bar.dataset.dislike || '0', 10) || 0;
      if (exportMode) {
        const store = readStorage();
        const saved = store[key] || {};
        like = Math.max(like, parseInt(saved.like || '0', 10) || 0);
        dislike = Math.max(dislike, parseInt(saved.dislike || '0', 10) || 0);
        store[key] = { like: like, dislike: dislike };
        writeStorage(store);
      }
      bar.dataset.like = String(like);
      bar.dataset.dislike = String(dislike);
      applyCounts(bar, like, dislike);
    }
    voteBoard.querySelectorAll('.pelikan-item-votes').forEach(initBar);

    voteBoard.addEventListener('click', function(ev) {
      const btn = ev.target.closest('.pelikan-vote');
      if (!btn) return;
      ev.preventDefault();
      ev.stopPropagation();
      const bar = btn.closest('.pelikan-item-votes');
      if (!bar) return;
      const key = bar.dataset.voteKey;
      const kind = btn.classList.contains('pelikan-vote-like') ? 'like' : 'dislike';
      if (exportMode || !voteApi) {
        let like = parseInt(bar.dataset.like || '0', 10) || 0;
        let dislike = parseInt(bar.dataset.dislike || '0', 10) || 0;
        if (kind === 'like') like += 1; else dislike += 1;
        bar.dataset.like = String(like);
        bar.dataset.dislike = String(dislike);
        applyCounts(bar, like, dislike);
        const store = readStorage();
        store[key] = { like: like, dislike: dislike };
        writeStorage(store);
        return;
      }
      fetch(voteApi, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: key, kind: kind }),
      }).then(function(resp) {
        if (!resp.ok) throw new Error('vote failed');
        return resp.json();
      }).then(function(data) {
        if (!data || data.error) return;
        bar.dataset.like = String(data.like);
        bar.dataset.dislike = String(data.dislike);
        applyCounts(bar, data.like, data.dislike);
      }).catch(function() { /* offline */ });
    });
  })();

});
