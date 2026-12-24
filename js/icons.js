// js/icons.js — Prosedürel Piksel İkon Çizici (Harici Resim Kullanmadan)
const PixelIcons = (() => {
  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function draw(ctx, kind, x = 0, y = 0, size = 24, color = '#e7f5ff') {
    ctx.save();
    const u = size / 8;

    switch (kind) {
      case 'coin':
        px(ctx, x + 2 * u, y + 1 * u, 4 * u, 6 * u, '#ffd700');
        px(ctx, x + 1 * u, y + 2 * u, 6 * u, 4 * u, '#ffd700');
        px(ctx, x + 3 * u, y + 2 * u, 1.5 * u, 4 * u, '#fff59d');
        break;
      case 'gem':
        px(ctx, x + 2 * u, y + 1 * u, 4 * u, 2 * u, color || '#00e5ff');
        px(ctx, x + 1 * u, y + 3 * u, 6 * u, 2 * u, color || '#00e5ff');
        px(ctx, x + 2.5 * u, y + 5 * u, 3 * u, 2 * u, color || '#00e5ff');
        px(ctx, x + 3 * u, y + 2 * u, 2 * u, 2 * u, '#ffffff');
        break;
      case 'shield':
        px(ctx, x + 1.5 * u, y + 1 * u, 5 * u, 4 * u, '#4fc3f7');
        px(ctx, x + 2.5 * u, y + 5 * u, 3 * u, 2 * u, '#0288d1');
        px(ctx, x + 3 * u, y + 2 * u, 2 * u, 2 * u, '#e1f5fe');
        break;
      case 'magnet':
        px(ctx, x + 1.5 * u, y + 1.5 * u, 2 * u, 5 * u, '#ff5252');
        px(ctx, x + 4.5 * u, y + 1.5 * u, 2 * u, 5 * u, '#448aff');
        px(ctx, x + 1.5 * u, y + 5 * u, 5 * u, 2 * u, '#cfd8dc');
        px(ctx, x + 1.5 * u, y + 1 * u, 2 * u, 1.2 * u, '#ffffff');
        px(ctx, x + 4.5 * u, y + 1 * u, 2 * u, 1.2 * u, '#ffffff');
        break;
      case 'rocket':
      case 'jetpack':
        px(ctx, x + 2.5 * u, y + 1 * u, 3 * u, 4.5 * u, '#ff7043');
        px(ctx, x + 1.5 * u, y + 3.5 * u, 5 * u, 2 * u, '#90a4ae');
        px(ctx, x + 3 * u, y + 5.5 * u, 2 * u, 2 * u, '#ffd54f');
        break;
      case 'spring':
        px(ctx, x + 1 * u, y + 2 * u, 6 * u, 1.5 * u, '#ffca28');
        px(ctx, x + 2 * u, y + 3.5 * u, 4 * u, 2 * u, '#9e9e9e');
        px(ctx, x + 1 * u, y + 5.5 * u, 6 * u, 1.5 * u, '#ff5722');
        break;
      case 'crown':
        px(ctx, x + 1 * u, y + 4 * u, 6 * u, 2.5 * u, '#ffd700');
        px(ctx, x + 1 * u, y + 2 * u, 1.5 * u, 2 * u, '#ffd700');
        px(ctx, x + 3.25 * u, y + 1.5 * u, 1.5 * u, 2.5 * u, '#ffd700');
        px(ctx, x + 5.5 * u, y + 2 * u, 1.5 * u, 2 * u, '#ffd700');
        px(ctx, x + 3.5 * u, y + 4.5 * u, 1 * u, 1 * u, '#ff1744');
        break;
      case 'cap':
        px(ctx, x + 1.5 * u, y + 2.5 * u, 4.5 * u, 2.5 * u, color);
        px(ctx, x + 1 * u, y + 4.5 * u, 6 * u, 1.2 * u, color);
        px(ctx, x + 2.5 * u, y + 3 * u, 2 * u, 1 * u, '#ffffff');
        break;
      case 'star':
        px(ctx, x + 3 * u, y + 1 * u, 2 * u, 6 * u, color || '#ffd54f');
        px(ctx, x + 1 * u, y + 3 * u, 6 * u, 2 * u, color || '#ffd54f');
        px(ctx, x + 2 * u, y + 2 * u, 4 * u, 4 * u, '#fff9c4');
        break;
      case 'wings':
      case 'top':
        px(ctx, x + 2 * u, y + 1.5 * u, 4 * u, 5 * u, color);
        px(ctx, x + 0.8 * u, y + 2 * u, 1.5 * u, 3 * u, color);
        px(ctx, x + 5.7 * u, y + 2 * u, 1.5 * u, 3 * u, color);
        px(ctx, x + 3 * u, y + 2 * u, 2 * u, 1.5 * u, '#ffffff');
        break;
      case 'bottom':
        px(ctx, x + 2 * u, y + 1.5 * u, 4 * u, 2 * u, color);
        px(ctx, x + 2 * u, y + 3.5 * u, 1.7 * u, 3.2 * u, color);
        px(ctx, x + 4.3 * u, y + 3.5 * u, 1.7 * u, 3.2 * u, color);
        break;
      case 'shoes':
        px(ctx, x + 1 * u, y + 3.5 * u, 2.5 * u, 2.5 * u, color);
        px(ctx, x + 4.5 * u, y + 3.5 * u, 2.5 * u, 2.5 * u, color);
        px(ctx, x + 0.8 * u, y + 5.5 * u, 3 * u, 1.2 * u, '#ffffff');
        px(ctx, x + 4.3 * u, y + 5.5 * u, 3 * u, 1.2 * u, '#ffffff');
        break;
      case 'trophy':
        px(ctx, x + 2 * u, y + 1.5 * u, 4 * u, 3 * u, '#ffd700');
        px(ctx, x + 3.2 * u, y + 4.5 * u, 1.6 * u, 1.5 * u, '#ffb300');
        px(ctx, x + 2 * u, y + 6 * u, 4 * u, 1 * u, '#ffe082');
        break;
      case 'heart':
        px(ctx, x + 1.5 * u, y + 2 * u, 2 * u, 2 * u, '#ff1744');
        px(ctx, x + 4.5 * u, y + 2 * u, 2 * u, 2 * u, '#ff1744');
        px(ctx, x + 1 * u, y + 3 * u, 6 * u, 2 * u, '#ff1744');
        px(ctx, x + 2 * u, y + 5 * u, 4 * u, 1.5 * u, '#d50000');
        px(ctx, x + 3 * u, y + 6.2 * u, 2 * u, 1 * u, '#d50000');
        break;
      default:
        px(ctx, x + 2 * u, y + 2 * u, 4 * u, 4 * u, color);
        break;
    }
    ctx.restore();
  }

  function mountDomIcons() {
    document.querySelectorAll('[data-pixel-icon]').forEach((node) => {
      const kind = node.getAttribute('data-pixel-icon');
      const color = node.getAttribute('data-icon-color') || '#ffd700';
      const c = document.createElement('canvas');
      c.width = 24;
      c.height = 24;
      c.style.width = '20px';
      c.style.height = '20px';
      c.style.verticalAlign = 'middle';
      draw(c.getContext('2d'), kind, 0, 0, 24, color);
      node.innerHTML = '';
      node.appendChild(c);
    });
  }

  return { draw, mountDomIcons };
})();
