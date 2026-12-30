import {readLanguage,saveLanguage,type Language} from '../zh-tw';

export default function LanguageSettings(){
 return <label className="settings-row"><span>显示语言</span>
  <select aria-label="显示语言" data-no-convert defaultValue={readLanguage()} onChange={e=>void saveLanguage(e.target.value as Language)}>
   <option value="auto">跟随系统 / 跟隨系統</option>
   <option value="zh-CN">简体中文</option>
   <option value="zh-TW">繁體中文</option>
  </select>
 </label>;
}
