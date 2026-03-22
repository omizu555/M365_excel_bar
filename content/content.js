(function () {
  'use strict';

  const DEFAULTS = {
    enabled: true,
    scrollbarWidth: 16,
    thumbColor: '#888888',
    trackColor: '#f1f1f1',
  };

  const STYLE_ID = 'excel-scrollbar-plus-style';

  // CSS を生成
  function buildCSS(settings) {
    const w = settings.scrollbarWidth;
    const r = Math.round(w / 2);
    return `
      /* Excel Scrollbar+ */
      *::-webkit-scrollbar {
        width: ${w}px !important;
        height: ${w}px !important;
      }
      *::-webkit-scrollbar-thumb {
        background: ${settings.thumbColor} !important;
        border-radius: ${r}px !important;
        border: 2px solid transparent !important;
        background-clip: content-box !important;
      }
      *::-webkit-scrollbar-thumb:hover {
        background: ${adjustBrightness(settings.thumbColor, -20)} !important;
        background-clip: content-box !important;
      }
      *::-webkit-scrollbar-track {
        background: ${settings.trackColor} !important;
        border-radius: ${r}px !important;
      }
      *::-webkit-scrollbar-corner {
        background: ${settings.trackColor} !important;
      }
    `;
  }

  // 色の明るさ調整
  function adjustBrightness(hex, amount) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + amount));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
    const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
  }

  // style 要素を注入 / 更新
  function applyStyle(settings) {
    // 無効の場合は削除
    if (!settings.enabled) {
      removeStyle();
      return;
    }

    let styleEl = document.getElementById(STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(styleEl);
    }
    styleEl.textContent = buildCSS(settings);
  }

  // style 要素を削除
  function removeStyle() {
    const el = document.getElementById(STYLE_ID);
    if (el) el.remove();
  }

  // 初期適用
  chrome.storage.sync.get(DEFAULTS, (settings) => {
    applyStyle(settings);
  });

  // 設定変更の監視
  chrome.storage.onChanged.addListener((changes) => {
    chrome.storage.sync.get(DEFAULTS, (settings) => {
      applyStyle(settings);
    });
  });

  // DOM の準備ができたらもう一度適用（document_start で実行されるため）
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      chrome.storage.sync.get(DEFAULTS, (settings) => {
        applyStyle(settings);
      });
    });
  }
})();
