const { Menu } = require('electron');

function applyAppMenu() {
  Menu.setApplicationMenu(null);
}

module.exports = { applyAppMenu };
