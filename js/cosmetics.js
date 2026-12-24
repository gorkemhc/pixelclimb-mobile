// js/cosmetics.js — Karakter Özelleştirme ve RPG-Lite Pasif Yetenek Kataloğu
const COSMETIC_SLOTS = {
  hat: 'Şapkalar',
  top: 'Üst Kıyafet',
  bottom: 'Alt Kıyafet',
  shoes: 'Ayakkabılar'
};

const COSMETICS = [
  // ŞAPKALAR (Hats)
  {
    id: 'hat_forest',
    slot: 'hat',
    name: 'Orman Şapkası',
    price: 20,
    color: '#4caf50',
    accent: '#a5d6a7',
    icon: 'cap',
    perkDesc: 'Yatay ivmelenme +%10 & yaprak izi',
    perk: { accelMult: 1.10, trailType: 'leaf' }
  },
  {
    id: 'hat_explorer',
    slot: 'hat',
    name: 'Kaşif Şapkası',
    price: 35,
    color: '#d4a359',
    accent: '#8d5524',
    icon: 'cap',
    perkDesc: 'Altın çekim mesafesi +%35',
    perk: { magnetRangeMult: 1.35 }
  },
  {
    id: 'hat_wizard',
    slot: 'hat',
    name: 'Büyücü Şapkası',
    price: 65,
    color: '#7e57c2',
    accent: '#ffd54f',
    icon: 'star',
    perkDesc: 'Çift zıplama gücü +%12 & mor yıldız izi',
    perk: { doubleJumpMult: 1.12, trailType: 'star' }
  },
  {
    id: 'hat_crown',
    slot: 'hat',
    name: 'Altın Taç',
    price: 120,
    color: '#ffd700',
    accent: '#ff5252',
    icon: 'crown',
    perkDesc: 'Her sandıktan +5 ekstra altın & kraliyet parıltısı',
    perk: { crateBonusCoins: 5, trailType: 'crown' }
  },

  // ÜST KIYAFET (Tops)
  {
    id: 'top_forest',
    slot: 'top',
    name: 'Orman Ceketi',
    price: 35,
    color: '#2e7d32',
    accent: '#81c784',
    icon: 'top',
    perkDesc: 'Dağ rüzgarı itmesine %50 direnç',
    perk: { windResist: 0.5 }
  },
  {
    id: 'top_snow',
    slot: 'top',
    name: 'Kar Kaşifi',
    price: 55,
    color: '#29b6f6',
    accent: '#e1f5fe',
    icon: 'top',
    perkDesc: 'Her oyuna 1 adet ücretsiz Kalkan ile başlar',
    perk: { startWithShield: true }
  },
  {
    id: 'top_night',
    slot: 'top',
    name: 'Gece Nöbetçisi',
    price: 80,
    color: '#311b92',
    accent: '#00e5ff',
    icon: 'wings',
    perkDesc: 'Zıplama gücü +%10 & neon pelerin',
    perk: { jumpForceMult: 1.10, scarfColor: '#00e5ff' }
  },

  // ALT KIYAFET (Bottoms)
  {
    id: 'bottom_autumn',
    slot: 'bottom',
    name: 'Sonbahar Pantolonu',
    price: 30,
    color: '#d84315',
    accent: '#ffab91',
    icon: 'bottom',
    perkDesc: 'Coyote Time (kenar toleransı) +3 kare uzar',
    perk: { bonusCoyoteFrames: 3 }
  },
  {
    id: 'bottom_night',
    slot: 'bottom',
    name: 'Gece Pantolonu',
    price: 55,
    color: '#1a237e',
    accent: '#7986cb',
    icon: 'bottom',
    perkDesc: 'Kombo süresi %30 daha yavaş azalır',
    perk: { comboDecayMult: 0.70 }
  },

  // AYAKKABILAR (Shoes)
  {
    id: 'shoes_gold',
    slot: 'shoes',
    name: 'Altın Taban',
    price: 45,
    color: '#ffb300',
    accent: '#fff8e1',
    icon: 'shoes',
    perkDesc: 'Yay zıplaması +%15 & sandıktan +2 altın',
    perk: { springMult: 1.15, crateBonusCoins: 2 }
  },
  {
    id: 'shoes_ice',
    slot: 'shoes',
    name: 'Buz Adımı',
    price: 60,
    color: '#00bcd4',
    accent: '#e0f7fa',
    icon: 'shoes',
    perkDesc: 'Buz platformlarda kaymayı %70 azaltır',
    perk: { iceGrip: 0.70, trailType: 'ice' }
  }
];

function cosmeticFor(id) {
  if (!id) return null;
  return COSMETICS.find((item) => item.id === id) || null;
}

function getEquippedPerks(equipped = {}) {
  const perks = {
    accelMult: 1.0,
    magnetRangeMult: 1.0,
    doubleJumpMult: 1.0,
    jumpForceMult: 1.0,
    springMult: 1.0,
    crateBonusCoins: 0,
    windResist: 0.0,
    startWithShield: false,
    bonusCoyoteFrames: 0,
    comboDecayMult: 1.0,
    iceGrip: 0.0,
    trailType: 'default',
    scarfColor: '#ff4757'
  };

  Object.values(equipped || {}).forEach((id) => {
    const item = cosmeticFor(id);
    if (!item || !item.perk) return;
    const p = item.perk;
    if (p.accelMult) perks.accelMult *= p.accelMult;
    if (p.magnetRangeMult) perks.magnetRangeMult *= p.magnetRangeMult;
    if (p.doubleJumpMult) perks.doubleJumpMult *= p.doubleJumpMult;
    if (p.jumpForceMult) perks.jumpForceMult *= p.jumpForceMult;
    if (p.springMult) perks.springMult *= p.springMult;
    if (p.crateBonusCoins) perks.crateBonusCoins += p.crateBonusCoins;
    if (p.windResist) perks.windResist = Math.max(perks.windResist, p.windResist);
    if (p.startWithShield) perks.startWithShield = true;
    if (p.bonusCoyoteFrames) perks.bonusCoyoteFrames += p.bonusCoyoteFrames;
    if (p.comboDecayMult) perks.comboDecayMult *= p.comboDecayMult;
    if (p.iceGrip) perks.iceGrip = Math.max(perks.iceGrip, p.iceGrip);
    if (p.trailType) perks.trailType = p.trailType;
    if (p.scarfColor) perks.scarfColor = p.scarfColor;
  });

  return perks;
}
