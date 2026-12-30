import {createRequire} from 'node:module';
import {describe,expect,it} from 'vitest';
import {usesTaiwan} from './zh-tw';

const native=createRequire(import.meta.url)('../electron/zh-tw.cjs');

describe('显示语言',()=>{
 it.each([
  ['auto','zh-TW',true],['auto','zh-HK',true],['auto','zh-Hant-TW',true],
  ['auto','zh-CN',false],['auto','en-US',false],
  ['zh-CN','zh-TW',false],['zh-TW','zh-CN',true],
 ] as const)('%s + %s',(language,locale,expected)=>{
  expect(usesTaiwan(language,locale)).toBe(expected);
  expect(native.usesTaiwan(language,locale)).toBe(expected);
 });

 it('converts to Taiwan wording',()=>{
  expect(native.toTaiwan('领养一只拉姆')).toBe('領養一隻拉姆');
  expect(native.toTaiwan('当前设置')).toBe('目前設定');
 });

 it('keeps the original text unless Traditional Chinese is selected',()=>{
  expect(native.toDisplay('设置')).toBe('设置');
  native.setLanguage('zh-TW');
  expect(native.toDisplay('设置')).toBe('設定');
  expect(()=>native.setLanguage('fr')).toThrow();
 });
});
