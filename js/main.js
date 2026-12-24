// js/main.js — Giriş Noktası ve Başlatma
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
  if (splash) {
    let started = false;
    splash.addEventListener('click', () => {
      if (started) return;
      started = true;
      Sfx.init();
      Sfx.button();
      splash.classList.add('hidden');
      const menu = document.getElementById('screen-menu');
      if (menu) menu.classList.remove('hidden');
      Sfx.startMusic('menu');
    });
  }

  requestAnimationFrame(game.loop);
});
