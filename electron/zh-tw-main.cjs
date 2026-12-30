'use strict';
// 進入點：先替原生選單、對話框與通知套上繁體轉換，再載入原本的 main.cjs。
const path = require('node:path');
const { app, Menu, Tray, dialog, Notification } = require('electron');
const { configure, toDisplay } = require('./zh-tw.cjs');

// 要在 main.cjs 之前註冊，建立托盤時設定才已經讀好。
void app.whenReady().then(() => configure({
  file: path.join(app.getPath('userData'), 'ui-language.json'),
  locale: app.getLocale(),
}));

const convertKeys = (object, keys) => {
  const copy = { ...object };
  for (const key of keys) {
    if (Array.isArray(copy[key])) copy[key] = copy[key].map(toDisplay);
    else if (typeof copy[key] === 'string') copy[key] = toDisplay(copy[key]);
  }
  return copy;
};
const convertMenu = items => items.map(item => {
  const copy = convertKeys(item, ['label', 'sublabel', 'toolTip']);
  if (Array.isArray(copy.submenu)) copy.submenu = convertMenu(copy.submenu);
  return copy;
});

const buildFromTemplate = Menu.buildFromTemplate.bind(Menu);
Menu.buildFromTemplate = template => buildFromTemplate(convertMenu(template));

const setToolTip = Tray.prototype.setToolTip;
Tray.prototype.setToolTip = function (text) { return setToolTip.call(this, toDisplay(text)); };

const showMessageBox = dialog.showMessageBox.bind(dialog);
dialog.showMessageBox = (...args) => {
  const options = args.pop();
  return showMessageBox(...args, convertKeys(options, ['title', 'message', 'detail', 'buttons', 'checkboxLabel']));
};
const showErrorBox = dialog.showErrorBox.bind(dialog);
dialog.showErrorBox = (title, content) => showErrorBox(toDisplay(title), toDisplay(content));

const show = Notification.prototype.show;
Notification.prototype.show = function () {
  this.title = toDisplay(this.title);
  this.body = toDisplay(this.body);
  return show.call(this);
};

require('./main.cjs');
