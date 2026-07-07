// ==UserScript==
// @name         Zen Image Scout
// @namespace    zen-mods
// @version      1.0.0
// @description  Hold Ctrl + hover an image to see its render size and original size, either as a popup that follows the cursor or a fixed top-right panel.
// @match        *://*/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

/**
 * Zen Image Scout
 * ----------------
 * Reference: https://github.com/RCNMT/image-scout (hover-driven image inspection).
 *
 * Behaviour:
 *  - Ctrl + hover over an <img> shows a size overlay.
 *  - Release Ctrl, or move the mouse off the image, hides it.
 *  - Two display modes (see CONFIG.mode below):
 *      "popup"  -> small tooltip that follows the mouse, shows render + original size
 *      "corner" -> fixed panel top-right, shows original size only
 *  - Toggle between modes at runtime with Ctrl+Alt+M (persisted in localStorage).
 */
(function () {
  'use strict';

  // ---- one instance per document ----
  if (window.__zenImageScoutLoaded) return;
  window.__zenImageScoutLoaded = true;

  const STORAGE_KEY = 'zenImageScout.mode';

  const CONFIG = {
    // "popup" (follows mouse, render + original size) or "corner" (fixed top-right, original size)
    mode: (function () {
      try {
        return localStorage.getItem(STORAGE_KEY) || 'popup';
      } catch (e) {
        return 'popup';
      }
    })(),
    popupOffset: 16, // px distance from cursor for popup mode
  };

  let ctrlDown = false;
  let activeImg = null;
  let overlayEl = null;
  let lastMouseEvt = null;

  // ---------- helpers ----------

  function fileNameOf(img) {
    try {
      const src = img.currentSrc || img.src;
      if (!src) return '';
      const u = new URL(src, location.href);
      return decodeURIComponent(u.pathname.split('/').filter(Boolean).pop() || u.hostname);
    } catch (e) {
      return '';
    }
  }

  function ensureOverlay() {
    if (overlayEl && overlayEl.isConnected) return overlayEl;
    overlayEl = document.createElement('div');
    overlayEl.id = 'zen-image-scout-overlay';
    (document.documentElement || document.body).appendChild(overlayEl);
    return overlayEl;
  }

  function applyModeClass() {
    if (!overlayEl) return;
    overlayEl.classList.remove('zis-popup', 'zis-corner');
    overlayEl.classList.add(CONFIG.mode === 'corner' ? 'zis-corner' : 'zis-popup');
  }

  function buildContent(img) {
    const rect = img.getBoundingClientRect();
    const renderW = Math.round(rect.width);
    const renderH = Math.round(rect.height);
    const natW = img.naturalWidth || 0;
    const natH = img.naturalHeight || 0;
    const name = fileNameOf(img);

    if (CONFIG.mode === 'corner') {
      // Corner mode: original size only, as requested.
      return `
        <div class="zis-title" title="${name}">${name || 'image'}</div>
        <div class="zis-row">
          <span class="zis-label">Original</span>
          <span class="zis-val">${natW} × ${natH}px</span>
        </div>
      `;
    }

    // Popup mode: render size + original size.
    const scale = renderW ? (natW / renderW).toFixed(2) : '—';
    return `
      <div class="zis-title" title="${name}">${name || 'image'}</div>
      <div class="zis-row">
        <span class="zis-label">Render</span>
        <span class="zis-val">${renderW} × ${renderH}px</span>
      </div>
      <div class="zis-row">
        <span class="zis-label">Original</span>
        <span class="zis-val">${natW} × ${natH}px</span>
      </div>
      <div class="zis-row zis-scale">
        <span class="zis-label">Scale</span>
        <span class="zis-val">${scale}×</span>
      </div>
    `;
  }

  function positionPopup(evt) {
    if (!overlayEl || CONFIG.mode !== 'popup' || !evt) return;
    const offset = CONFIG.popupOffset;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = overlayEl.getBoundingClientRect();

    let x = evt.clientX + offset;
    let y = evt.clientY + offset;
    if (x + rect.width > vw) x = evt.clientX - rect.width - offset;
    if (y + rect.height > vh) y = evt.clientY - rect.height - offset;
    x = Math.max(4, x);
    y = Math.max(4, y);

    overlayEl.style.left = `${x}px`;
    overlayEl.style.top = `${y}px`;
  }

  function showOverlay(img, evt) {
    const el = ensureOverlay();
    applyModeClass();
    el.innerHTML = buildContent(img);
    el.classList.add('zis-visible');
    if (CONFIG.mode === 'popup') positionPopup(evt || lastMouseEvt);
  }

  function refreshOverlay(evt) {
    if (!activeImg || !overlayEl) return;
    overlayEl.innerHTML = buildContent(activeImg);
    if (CONFIG.mode === 'popup') positionPopup(evt || lastMouseEvt);
  }

  function hideOverlay() {
    if (overlayEl) overlayEl.classList.remove('zis-visible');
  }

  // ---------- event handlers ----------

  function onMouseOver(e) {
    const img = e.target && e.target.closest && e.target.closest('img');
    if (!img) return;
    activeImg = img;
    if (ctrlDown) showOverlay(img, e);
  }

  function onMouseOut(e) {
    const img = e.target && e.target.closest && e.target.closest('img');
    if (!img) return;
    // ignore moving between an img and its own descendants (shouldn't happen for <img>, kept for safety)
    if (activeImg === img) {
      activeImg = null;
      hideOverlay();
    }
  }

  function onMouseMove(e) {
    lastMouseEvt = e;
    if (activeImg && ctrlDown) {
      if (img_naturalReady(activeImg)) refreshOverlay(e);
      else if (CONFIG.mode === 'popup') positionPopup(e);
    }
  }

  function img_naturalReady(img) {
    return img.complete && img.naturalWidth > 0;
  }

  function onKeyDown(e) {
    if (e.key !== 'Control' || e.repeat) {
      // Runtime mode toggle: Ctrl+Alt+M
      if (e.ctrlKey && e.altKey && (e.key === 'm' || e.key === 'M')) {
        toggleMode();
      }
      return;
    }
    ctrlDown = true;
    if (activeImg) showOverlay(activeImg, lastMouseEvt);
  }

  function onKeyUp(e) {
    if (e.key !== 'Control') return;
    ctrlDown = false;
    hideOverlay();
  }

  function onWindowBlur() {
    ctrlDown = false;
    hideOverlay();
  }

  function toggleMode() {
    CONFIG.mode = CONFIG.mode === 'popup' ? 'corner' : 'popup';
    try {
      localStorage.setItem(STORAGE_KEY, CONFIG.mode);
    } catch (e) {}
    if (activeImg && ctrlDown) showOverlay(activeImg, lastMouseEvt);
  }

  // ---------- wire up ----------

  document.addEventListener('mouseover', onMouseOver, true);
  document.addEventListener('mouseout', onMouseOut, true);
  document.addEventListener('mousemove', onMouseMove, true);
  document.addEventListener('keydown', onKeyDown, true);
  document.addEventListener('keyup', onKeyUp, true);
  window.addEventListener('blur', onWindowBlur);
})();
