import { Converter } from 'opencc-js/cn2t';
import TERMS from '../electron/zh-tw-terms.json';

// 簡體 → 台灣繁體，只在畫面上轉換；React 狀態、存檔與比對用字串維持原樣。
const base = Converter({ from: 'cn', to: 'twp' });
const toTaiwan = (text: string) =>
  TERMS.reduce((result, [from, to]) => result.split(from).join(to), base(text));

export type Language = 'auto' | 'zh-CN' | 'zh-TW';
const STORAGE_KEY = 'mole-ui-language';

export const usesTaiwan = (language: Language, locale: string) =>
  language === 'zh-TW' || (language === 'auto' && /^zh[-_](TW|HK|MO|Hant)/i.test(locale));

export function readLanguage(): Language {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === 'zh-CN' || saved === 'zh-TW' ? saved : 'auto';
}

// 重新載入畫面即可套用，不需要把已轉換的文字轉回簡體。
export async function saveLanguage(language: Language) {
  localStorage.setItem(STORAGE_KEY, language);
  await window.desktop?.setLanguage?.(language).catch(() => {});
  location.reload();
}

// aria-label 不轉換：畫面上看不到，且程式會拿它當選取器。
const ATTRIBUTES = ['title', 'placeholder', 'alt'];
const SKIP = 'script, style, textarea, [contenteditable="true"], [data-no-convert]';
const HAN = /[\u3400-\u9fff]/;
const converted = new WeakMap<Text, string>();

function convertText(node: Text) {
  const value = node.nodeValue ?? '';
  if (!HAN.test(value) || converted.get(node) === value || node.parentElement?.closest(SKIP)) return;
  const next = toTaiwan(value);
  converted.set(node, next);
  if (next !== value) node.nodeValue = next;
}

function convertAttributes(element: Element) {
  for (const name of ATTRIBUTES) {
    const value = element.getAttribute(name);
    if (!value || !HAN.test(value)) continue;
    const next = toTaiwan(value);
    if (next !== value) element.setAttribute(name, next);
  }
}

function convertTree(root: Node) {
  if (root instanceof Text) return convertText(root);
  if (!(root instanceof Element)) return;
  convertAttributes(root);
  root.querySelectorAll('[title], [placeholder], [alt]').forEach(convertAttributes);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) convertText(node as Text);
}

export function installLanguage() {
  const language = readLanguage();
  // 讓托盤選單與畫面使用同一個設定。非主視窗會被主程序拒絕，忽略即可。
  void window.desktop?.setLanguage?.(language).catch(() => {});
  window.addEventListener('storage', event => { if (event.key === STORAGE_KEY) location.reload(); });
  if (!usesTaiwan(language, navigator.language)) return;
  document.documentElement.lang = 'zh-Hant-TW';
  new MutationObserver(mutations => {
    for (const mutation of mutations) {
      if (mutation.type === 'characterData') convertText(mutation.target as Text);
      else if (mutation.type === 'attributes') convertAttributes(mutation.target as Element);
      else mutation.addedNodes.forEach(convertTree);
    }
  }).observe(document.documentElement, {
    subtree: true, childList: true, characterData: true,
    attributes: true, attributeFilter: ATTRIBUTES,
  });
  convertTree(document.documentElement);
}
