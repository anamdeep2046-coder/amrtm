/* ============================================================
   AMRTM — Shared Product Data Store
   Products are stored in localStorage so the admin panel
   and the live site stay in sync automatically.
   ============================================================ */

const STORAGE_KEY   = 'amrtm_products';
const PASS_KEY      = 'amrtm_admin_pass';
const DEFAULT_PASS  = 'amrtm2026';

const DEFAULT_PRODUCTS = [
  {
    id:       'p1',
    name:     'AMRTM Essence',
    size:     '500ml',
    type:     'Still',
    desc:     'The classic expression. Served in the finest hotels, requested by those who know.',
    sub:      'Daily Ritual',
    badge:    'Best Seller',
    price:    149,
    featured: false,
    visible:  true,
    order:    0
  },
  {
    id:       'p2',
    name:     'AMRTM Nectar',
    size:     '1L',
    type:     'Still',
    desc:     'The pinnacle. Enhanced with every trace mineral nature buried in these mountains.',
    sub:      '84 Minerals',
    badge:    'Premium',
    price:    249,
    featured: true,
    visible:  true,
    order:    1
  },
  {
    id:       'p3',
    name:     'AMRTM Divine',
    size:     '330ml',
    type:     'Sparkling',
    desc:     'Mountain-born effervescence. The divine fizz of glaciers, bottled in pure elegance.',
    sub:      'Effervescent',
    badge:    '',
    price:    189,
    featured: false,
    visible:  true,
    order:    2
  }
];

function getProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
    return JSON.parse(raw);
  } catch { return JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)); }
}

function saveProducts(products) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  localStorage.setItem('amrtm_last_updated', new Date().toISOString());
}

function getPassword() {
  return localStorage.getItem(PASS_KEY) || DEFAULT_PASS;
}

function setPassword(pass) {
  localStorage.setItem(PASS_KEY, pass);
}

function generateId() {
  return 'p' + Date.now() + Math.floor(Math.random() * 1000);
}
