const DEFAULTS = {
  enabled: true,
  scrollbarWidth: 16,
  thumbColor: '#888888',
  trackColor: '#f1f1f1',
};

const $ = (id) => document.getElementById(id);

const els = {
  enabled: $('enabled'),
  widthSlider: $('widthSlider'),
  widthNumber: $('widthNumber'),
  thumbColor: $('thumbColor'),
  thumbColorText: $('thumbColorText'),
  trackColor: $('trackColor'),
  trackColorText: $('trackColorText'),
  previewBox: $('previewBox'),
  resetBtn: $('resetBtn'),
};

// --- 設定の読み込み ---
chrome.storage.sync.get(DEFAULTS, (settings) => {
  applyToUI(settings);
  updatePreview(settings);
  updateDisabledState(settings.enabled);
});

// --- UI に設定を反映 ---
function applyToUI(s) {
  els.enabled.checked = s.enabled;
  els.widthSlider.value = s.scrollbarWidth;
  els.widthNumber.value = s.scrollbarWidth;
  els.thumbColor.value = s.thumbColor;
  els.thumbColorText.value = s.thumbColor.toUpperCase();
  els.trackColor.value = s.trackColor;
  els.trackColorText.value = s.trackColor.toUpperCase();
}

// --- プレビュー更新 ---
function updatePreview(s) {
  const style = document.createElement('style');
  style.textContent = `
    .preview-box::-webkit-scrollbar {
      width: ${s.scrollbarWidth}px;
      height: ${s.scrollbarWidth}px;
    }
    .preview-box::-webkit-scrollbar-thumb {
      background: ${s.thumbColor};
      border-radius: ${Math.round(s.scrollbarWidth / 2)}px;
    }
    .preview-box::-webkit-scrollbar-thumb:hover {
      background: ${adjustBrightness(s.thumbColor, -20)};
    }
    .preview-box::-webkit-scrollbar-track {
      background: ${s.trackColor};
      border-radius: ${Math.round(s.scrollbarWidth / 2)}px;
    }
  `;

  const existing = document.getElementById('preview-style');
  if (existing) existing.remove();
  style.id = 'preview-style';
  document.head.appendChild(style);
}

// --- 無効状態の切り替え ---
function updateDisabledState(enabled) {
  document.querySelector('.container').classList.toggle('disabled', !enabled);
}

// --- 設定を保存 ---
function saveSettings() {
  const settings = {
    enabled: els.enabled.checked,
    scrollbarWidth: parseInt(els.widthSlider.value, 10),
    thumbColor: els.thumbColor.value,
    trackColor: els.trackColor.value,
  };
  chrome.storage.sync.set(settings);
  updatePreview(settings);
}

// --- 色の明るさ調整 ---
function adjustBrightness(hex, amount) {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

// --- hex バリデーション ---
function isValidHex(value) {
  return /^#[0-9A-Fa-f]{6}$/.test(value);
}

// --- イベントリスナー ---

// 有効 / 無効
els.enabled.addEventListener('change', () => {
  updateDisabledState(els.enabled.checked);
  saveSettings();
});

// スライダー → 数値同期
els.widthSlider.addEventListener('input', () => {
  els.widthNumber.value = els.widthSlider.value;
  saveSettings();
});

// 数値 → スライダー同期
els.widthNumber.addEventListener('input', () => {
  let v = parseInt(els.widthNumber.value, 10);
  if (isNaN(v)) return;
  v = Math.max(8, Math.min(40, v));
  els.widthSlider.value = v;
  saveSettings();
});

els.widthNumber.addEventListener('change', () => {
  let v = parseInt(els.widthNumber.value, 10);
  if (isNaN(v)) v = DEFAULTS.scrollbarWidth;
  v = Math.max(8, Math.min(40, v));
  els.widthNumber.value = v;
  els.widthSlider.value = v;
  saveSettings();
});

// つまみの色
els.thumbColor.addEventListener('input', () => {
  els.thumbColorText.value = els.thumbColor.value.toUpperCase();
  saveSettings();
});

els.thumbColorText.addEventListener('input', () => {
  const val = els.thumbColorText.value;
  if (isValidHex(val)) {
    els.thumbColor.value = val;
    saveSettings();
  }
});

// 背景の色
els.trackColor.addEventListener('input', () => {
  els.trackColorText.value = els.trackColor.value.toUpperCase();
  saveSettings();
});

els.trackColorText.addEventListener('input', () => {
  const val = els.trackColorText.value;
  if (isValidHex(val)) {
    els.trackColor.value = val;
    saveSettings();
  }
});

// リセット
els.resetBtn.addEventListener('click', () => {
  chrome.storage.sync.set(DEFAULTS, () => {
    applyToUI(DEFAULTS);
    updatePreview(DEFAULTS);
    updateDisabledState(DEFAULTS.enabled);
  });
});
