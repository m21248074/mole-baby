'use strict';
// 簡體 → 台灣繁體，只在顯示時轉換；原始資料與存檔維持原樣。
const fs = require('node:fs');
const { Converter } = require('opencc-js/cn2t');
const TERMS = require('./zh-tw-terms.json');

const LANGUAGES = ['auto', 'zh-CN', 'zh-TW'];
const base = Converter({ from: 'cn', to: 'twp' });
const toTaiwan = text => TERMS.reduce((result, [from, to]) => result.split(from).join(to), base(text));
const usesTaiwan = (preference, locale) => preference === 'zh-TW'
  || (preference === 'auto' && /^zh[-_](TW|HK|MO|Hant)/i.test(locale || ''));

let preference = 'auto';
let systemLocale = '';
let settingsFile = null;

function configure({ file, locale }) {
  settingsFile = file;
  systemLocale = locale;
  try {
    const saved = JSON.parse(fs.readFileSync(file, 'utf8')).language;
    if (LANGUAGES.includes(saved)) preference = saved;
  } catch { /* 沒有設定檔時跟隨系統。 */ }
}

// 回傳是否改變，讓主程序決定要不要重畫托盤選單。
function setLanguage(value) {
  if (!LANGUAGES.includes(value)) throw new TypeError('Unknown language');
  if (value === preference) return false;
  preference = value;
  if (settingsFile) fs.writeFileSync(settingsFile, JSON.stringify({ language: value }));
  return true;
}

const toDisplay = text => typeof text === 'string' && usesTaiwan(preference, systemLocale) ? toTaiwan(text) : text;

module.exports = { configure, setLanguage, toDisplay, toTaiwan, usesTaiwan };
