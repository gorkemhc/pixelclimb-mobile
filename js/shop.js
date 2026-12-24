// js/shop.js — Kahraman Mağazası, Canlı Önizleme ve RPG-Lite Pasif Yetenek Yönetimi
class Shop {
  constructor() {
    this.activeSlot = 'hat';
    this.bound = false;
  }

  bind() {
    if (this.bound) return;
    this.bound = true;

    document.querySelectorAll('[data-shop-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeSlot = btn.getAttribute('data-shop-slot') || 'hat';
        Sfx.button();
        this.render();
      });
    });

    const grid = document.getElementById('shop-grid');
    if (grid) {
      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-item-action]');
        if (!btn) return;
        const itemId = btn.getAttribute('data-item-id');
        const item = cosmeticFor(itemId);
        if (!item) return;

        const prof = Storage.profile();
        const isOwned = prof.owned.includes(item.id);

        if (!isOwned) {
          const res = Storage.purchase(item.id, item.price);
          if (!res.ok) {
            Sfx.hit();
            this.message(res.reason || 'Yetersiz altın!');
          } else {
            Storage.equip(item.slot, item.id);
            Sfx.powerup();
            this.message(`${item.name} satın alındı ve kuşanıldı! (${item.perkDesc})`);
          }
        } else {
          Storage.equip(item.slot, item.id);
          Sfx.button();
          const updated = Storage.profile();
          const nowEquipped = updated.equipped[item.slot] === item.id;
          this.message(
            nowEquipped
              ? `${item.name} kuşanıldı: ${item.perkDesc}`
              : `${item.name} çıkarıldı.`
          );
        }

        if (window.game && window.game.player) {
          window.game.player.syncEquipment();
        }
        this.render();
      });
    }
  }

  open() {
    this.bind();
    const el = document.getElementById('screen-shop');
    if (el) el.classList.remove('hidden');
    this.message('Pasif yetenekli ekipmanları kuşanarak parkur gücünü artır!');
    this.render();
  }

  close() {
    const el = document.getElementById('screen-shop');
    if (el) el.classList.add('hidden');
  }

  message(text) {
    const msgEl = document.getElementById('shop-message');
    if (msgEl) msgEl.textContent = text;
  }

  renderPreview() {
    const canvas = document.getElementById('shop-preview-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Hafif sahne kaidesi
    ctx.fillStyle = 'rgba(76, 201, 240, 0.25)';
    ctx.beginPath();
    ctx.ellipse(canvas.width / 2, canvas.height - 14, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (typeof Player === 'function') {
      const preview = new Player(0, 0);
      preview.angle = 0;
      preview.scaleX = 1.1;
      preview.scaleY = 1.1;
      preview.drawSprite(ctx, canvas.width / 2, canvas.height / 2 + 4, 0, false);
    }
  }

  render() {
    const prof = Storage.profile();
    const coinsEl = document.getElementById('shop-coins-value');
    if (coinsEl) coinsEl.textContent = String(prof.coins || 0);

    document.querySelectorAll('[data-shop-slot]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-shop-slot') === this.activeSlot);
    });

    this.renderPreview();

    const grid = document.getElementById('shop-grid');
    if (!grid) return;

    const items = COSMETICS.filter((c) => c.slot === this.activeSlot);
    grid.innerHTML = items
      .map((item) => {
        const isOwned = prof.owned.includes(item.id);
        const isEquipped = prof.equipped && prof.equipped[item.slot] === item.id;
        let btnLabel = `${item.price} ALTIN`;
        let btnClass = 'btn-buy';
        if (isEquipped) {
          btnLabel = 'KUŞANILDI (ÇIKAR)';
          btnClass = 'btn-equipped';
        } else if (isOwned) {
          btnLabel = 'KUŞAN';
          btnClass = 'btn-equip';
        }

        return `
          <div class="shop-card ${isEquipped ? 'equipped' : ''}">
            <div class="shop-card-header">
              <canvas class="shop-item-canvas" data-render-icon="${item.icon}" data-render-color="${item.color}" width="36" height="36"></canvas>
              <div class="shop-card-title-wrap">
                <div class="shop-item-name">${item.name}</div>
                <div class="shop-item-slot">${COSMETIC_SLOTS[item.slot]}</div>
              </div>
            </div>
            <div class="shop-item-perk">⚡ ${item.perkDesc}</div>
            <button type="button" class="shop-action-btn ${btnClass}" data-item-action="true" data-item-id="${item.id}">
              ${btnLabel}
            </button>
          </div>
        `;
      })
      .join('');

    grid.querySelectorAll('.shop-item-canvas').forEach((c) => {
      const icon = c.getAttribute('data-render-icon') || 'cap';
      const color = c.getAttribute('data-render-color') || '#ffd700';
      PixelIcons.draw(c.getContext('2d'), icon, 4, 4, 28, color);
    });
  }
}
