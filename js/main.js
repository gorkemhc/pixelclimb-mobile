// js/main.js — Pixel Climb Mobile v2.2 Giriş Noktası ve GHC Studio Açılış İntrosu
window.addEventListener('DOMContentLoaded', () => {
  const splash = document.getElementById('splash-overlay');
  const menu = document.getElementById('screen-menu');
  let started = false;

  const openMenu = (e) => {
    if (e && e.cancelable && (e.type === 'touchend' || e.type === 'pointerdown')) {
      try { e.preventDefault(); } catch (_) {}
    }
    if (started) return;
    started = true;
    try { Sfx.init(); } catch (_) {}
    try { Sfx.button(); } catch (_) {}
    if (splash) {
      splash.classList.add('splash-exit');
      setTimeout(() => splash.classList.add('hidden'), 320);
    }
    if (menu) menu.classList.remove('hidden');
    try { Sfx.startMusic('menu'); } catch (_) {}
  };

  // Splash dokunma ve otomatik geçişi oyun başlatmadan ÖNCE bağla (mobil güvenliği)
  if (splash) {
    splash.addEventListener('click', openMenu);
    splash.addEventListener('pointerdown', openMenu, { passive: false });
    splash.addEventListener('touchend', openMenu, { passive: false });
    setTimeout(() => openMenu(), 2100);
  } else if (menu) {
    menu.classList.remove('hidden');
  }

  const canvas = document.getElementById('gameCanvas');
  if (!canvas) return;

  try { PixelIcons.mountDomIcons(); } catch (err) { console.error('Icons error:', err); }

  try {
    const shop = new Shop();
    const game = new GameEngine(canvas, shop);
    window.game = game;
    window.shop = shop;

    game.init();
    requestAnimationFrame(game.loop);
  } catch (err) {
    console.error('Boot error:', err);
  }
});
