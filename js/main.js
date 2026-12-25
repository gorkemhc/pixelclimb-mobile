// js/main.js — Pixel Climb Mobile v2.0 Giriş Noktası ve GHC Studio Açılış İntrosu
window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) return;

  PixelIcons.mountDomIcons();

  const shop = new Shop();
  const game = new GameEngine(canvas, shop);
  window.game = game;
  window.shop = shop;

  game.init();

  const splash = document.getElementById('splash-overlay');
  const menu = document.getElementById('screen-menu');
  let started = false;

  const openMenu = () => {
    if (started) return;
    started = true;
    Sfx.init();
    Sfx.button();
    if (splash) {
      splash.classList.add('splash-exit');
      setTimeout(() => splash.classList.add('hidden'), 320);
    }
    if (menu) menu.classList.remove('hidden');
    Sfx.startMusic('menu');
  };

  if (splash) {
    splash.addEventListener('click', openMenu);
    splash.addEventListener('pointerdown', openMenu);
    // 2.1 sn sonra yumuşak geçişle ana menüye açıl
    setTimeout(openMenu, 2100);
  } else if (menu) {
    menu.classList.remove('hidden');
  }

  requestAnimationFrame(game.loop);
});
