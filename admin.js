/* ============================================================
   AMRTM Admin — admin.js
   Full product management logic
   ============================================================ */

// ---- Password Auth ----
const loginScreen = document.getElementById('loginScreen');
const dashboard   = document.getElementById('dashboard');
const loginForm   = document.getElementById('loginForm');
const adminPass   = document.getElementById('adminPass');
const loginError  = document.getElementById('loginError');
const logoutBtn   = document.getElementById('logoutBtn');
const passToggle  = document.getElementById('passToggle');

// Check session
if (sessionStorage.getItem('amrtm_auth') === '1') {
  showDashboard();
}

loginForm.addEventListener('submit', e => {
  e.preventDefault();
  const val = adminPass.value.trim();
  if (val === getPassword()) {
    sessionStorage.setItem('amrtm_auth', '1');
    loginError.classList.remove('show');
    loginScreen.style.animation = 'fadeOut .4s ease forwards';
    setTimeout(showDashboard, 400);
  } else {
    loginError.classList.add('show');
    adminPass.value = '';
    adminPass.focus();
  }
});

logoutBtn.addEventListener('click', () => {
  sessionStorage.removeItem('amrtm_auth');
  location.reload();
});

// Password show/hide
passToggle.addEventListener('click', () => {
  const isPass = adminPass.type === 'password';
  adminPass.type = isPass ? 'text' : 'password';
  document.getElementById('eyeIcon').innerHTML = isPass
    ? '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>'
    : '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>';
});

// Fade-out animation
const fadeOutStyle = document.createElement('style');
fadeOutStyle.textContent = '@keyframes fadeOut{to{opacity:0;transform:scale(.98)}}';
document.head.appendChild(fadeOutStyle);

function showDashboard() {
  loginScreen.style.display = 'none';
  dashboard.style.display   = 'grid';
  initDashboard();
}

// ---- Navigation ----
const views = { products: 'viewProducts', settings: 'viewSettings' };
document.querySelectorAll('.sb-link[data-view]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const view = link.dataset.view;
    document.querySelectorAll('.sb-link').forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    Object.values(views).forEach(v => document.getElementById(v).style.display = 'none');
    document.getElementById(views[view]).style.display = 'block';
    if (view === 'products') renderTable();
  });
});

// ---- Init ----
function initDashboard() {
  renderTable();
  updateStats();
  initSettings();
}

// ---- Products State ----
let products = getProducts();
let deleteTargetId = null;
let editingId = null;

// ---- Render Table ----
function renderTable() {
  products = getProducts();
  updateStats();

  const searchVal = (document.getElementById('searchInput').value || '').toLowerCase();
  const sortVal   = document.getElementById('sortSelect').value;

  let filtered = products.filter(p =>
    p.name.toLowerCase().includes(searchVal) ||
    (p.type || '').toLowerCase().includes(searchVal) ||
    (p.badge || '').toLowerCase().includes(searchVal)
  );

  if (sortVal === 'price-asc')  filtered.sort((a,b) => a.price - b.price);
  if (sortVal === 'price-desc') filtered.sort((a,b) => b.price - a.price);
  if (sortVal === 'name')       filtered.sort((a,b) => a.name.localeCompare(b.name));
  if (sortVal === 'order')      filtered.sort((a,b) => a.order - b.order);

  const tbody       = document.getElementById('productsBody');
  const emptyState  = document.getElementById('emptyState');
  tbody.innerHTML   = '';

  if (filtered.length === 0) {
    emptyState.style.display = 'flex';
    return;
  }
  emptyState.style.display = 'none';

  filtered.forEach((p, idx) => {
    const tr = document.createElement('tr');
    tr.dataset.id = p.id;
    tr.innerHTML = `
      <td><span class="drag-handle" title="Drag to reorder">⠿</span></td>
      <td class="td-name">${escHtml(p.name)}</td>
      <td>${escHtml(p.size || '—')}</td>
      <td>${escHtml(p.type || '—')}</td>
      <td>${badgePill(p.badge)}</td>
      <td class="td-price">₹${p.price}</td>
      <td>
        <label class="toggle-switch">
          <input type="checkbox" class="toggle-featured" data-id="${p.id}" ${p.featured ? 'checked' : ''}>
          <span class="toggle-track"></span>
          <span class="toggle-thumb"></span>
        </label>
      </td>
      <td>
        <label class="toggle-switch">
          <input type="checkbox" class="toggle-visible" data-id="${p.id}" ${p.visible ? 'checked' : ''}>
          <span class="toggle-track"></span>
          <span class="toggle-thumb"></span>
        </label>
      </td>
      <td>
        <div class="action-btns">
          <button class="act-btn edit-btn" data-id="${p.id}" title="Edit">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="act-btn delete delete-btn" data-id="${p.id}" data-name="${escHtml(p.name)}" title="Delete">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Events
  tbody.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', () => openEditModal(btn.dataset.id));
  });
  tbody.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => openDeleteModal(btn.dataset.id, btn.dataset.name));
  });
  tbody.querySelectorAll('.toggle-featured').forEach(chk => {
    chk.addEventListener('change', () => {
      toggleField(chk.dataset.id, 'featured', chk.checked);
    });
  });
  tbody.querySelectorAll('.toggle-visible').forEach(chk => {
    chk.addEventListener('change', () => {
      toggleField(chk.dataset.id, 'visible', chk.checked);
    });
  });
}

function badgePill(badge) {
  if (!badge) return '<span class="badge-none">—</span>';
  const lower = badge.toLowerCase();
  let cls = 'badge-custom';
  if (lower.includes('best') || lower.includes('sell')) cls = 'badge-best';
  else if (lower.includes('prem')) cls = 'badge-prem';
  else if (lower.includes('new') || lower.includes('limit')) cls = 'badge-new';
  return `<span class="badge-pill ${cls}">${escHtml(badge)}</span>`;
}

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function toggleField(id, field, val) {
  products = getProducts();
  const p = products.find(x => x.id === id);
  if (p) { p[field] = val; saveProducts(products); updateStats(); showToast(`${p.name} updated`); }
}

// ---- Stats ----
function updateStats() {
  products = getProducts();
  const visible   = products.filter(p => p.visible);
  const featured  = products.filter(p => p.featured);
  const avg       = visible.length ? Math.round(visible.reduce((s,p) => s + p.price, 0) / visible.length) : 0;
  const lastRaw   = localStorage.getItem('amrtm_last_updated');
  const lastDate  = lastRaw ? new Date(lastRaw).toLocaleDateString('en-IN', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' }) : '—';

  document.getElementById('statTotal').textContent   = visible.length;
  document.getElementById('statFeatured').textContent = featured.length;
  document.getElementById('statAvg').textContent     = '₹' + avg;
  document.getElementById('statDate').textContent    = lastDate;
}

// ---- Search & Sort ----
document.getElementById('searchInput').addEventListener('input', renderTable);
document.getElementById('sortSelect').addEventListener('change', renderTable);

// ---- Add / Edit Modal ----
const modalOverlay  = document.getElementById('modalOverlay');
const productModal  = document.getElementById('productModal');
const modalTitle    = document.getElementById('modalTitle');
const productForm   = document.getElementById('productForm');
const btnSaveText   = document.getElementById('btnSaveText');

document.getElementById('btnAddProduct').addEventListener('click', openAddModal);
document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('btnCancel').addEventListener('click', closeModal);
modalOverlay.addEventListener('click', e => { if(e.target === modalOverlay) closeModal(); });

function openAddModal() {
  editingId = null;
  modalTitle.textContent  = 'Add New Bottle';
  btnSaveText.textContent = 'Save Product';
  productForm.reset();
  document.getElementById('fVisible').checked = true;
  document.getElementById('fFeatured').checked = false;
  openModal();
}

function openEditModal(id) {
  products = getProducts();
  const p = products.find(x => x.id === id);
  if (!p) return;
  editingId = id;
  modalTitle.textContent  = 'Edit Bottle';
  btnSaveText.textContent = 'Update Product';
  document.getElementById('fName').value      = p.name || '';
  document.getElementById('fPrice').value     = p.price || '';
  document.getElementById('fSize').value      = p.size || '';
  document.getElementById('fType').value      = p.type || 'Still';
  document.getElementById('fDesc').value      = p.desc || '';
  document.getElementById('fBadge').value     = p.badge || '';
  document.getElementById('fSub').value       = p.sub || '';
  document.getElementById('fFeatured').checked = !!p.featured;
  document.getElementById('fVisible').checked  = !!p.visible;
  openModal();
}

function openModal() {
  modalOverlay.style.display = 'flex';
  setTimeout(() => document.getElementById('fName').focus(), 80);
}

function closeModal() {
  modalOverlay.style.display = 'none';
  productForm.reset();
  editingId = null;
}

productForm.addEventListener('submit', e => {
  e.preventDefault();
  const entry = {
    name:     document.getElementById('fName').value.trim(),
    price:    parseFloat(document.getElementById('fPrice').value) || 0,
    size:     document.getElementById('fSize').value.trim(),
    type:     document.getElementById('fType').value,
    desc:     document.getElementById('fDesc').value.trim(),
    badge:    document.getElementById('fBadge').value.trim(),
    sub:      document.getElementById('fSub').value.trim(),
    featured: document.getElementById('fFeatured').checked,
    visible:  document.getElementById('fVisible').checked,
  };

  if (!entry.name || !entry.price) return;
  products = getProducts();

  if (editingId) {
    const idx = products.findIndex(p => p.id === editingId);
    if (idx > -1) { products[idx] = { ...products[idx], ...entry }; }
    showToast('✓ ' + entry.name + ' updated');
  } else {
    const maxOrder = products.length ? Math.max(...products.map(p => p.order || 0)) + 1 : 0;
    products.push({ id: generateId(), order: maxOrder, ...entry });
    showToast('✓ ' + entry.name + ' added');
  }

  saveProducts(products);
  closeModal();
  renderTable();
});

// ---- Delete Modal ----
const deleteOverlay    = document.getElementById('deleteOverlay');
const deleteBody       = document.getElementById('deleteBody');
const deleteCancelBtn  = document.getElementById('deleteCancelBtn');
const deleteConfirmBtn = document.getElementById('deleteConfirmBtn');

function openDeleteModal(id, name) {
  deleteTargetId = id;
  deleteBody.textContent = `"${name}" will be permanently removed from your catalogue.`;
  deleteOverlay.style.display = 'flex';
}

deleteCancelBtn.addEventListener('click',  () => { deleteOverlay.style.display = 'none'; });
deleteOverlay.addEventListener('click', e => { if(e.target === deleteOverlay) deleteOverlay.style.display = 'none'; });

deleteConfirmBtn.addEventListener('click', () => {
  if (!deleteTargetId) return;
  products = getProducts();
  const name = (products.find(p => p.id === deleteTargetId) || {}).name || 'Product';
  products = products.filter(p => p.id !== deleteTargetId);
  saveProducts(products);
  deleteTargetId = null;
  deleteOverlay.style.display = 'none';
  renderTable();
  showToast('🗑 ' + name + ' deleted');
});

// ---- Settings ----
function initSettings() {
  document.getElementById('changePassForm').addEventListener('submit', e => {
    e.preventDefault();
    const cur  = document.getElementById('curPass').value;
    const nw   = document.getElementById('newPass').value;
    const conf = document.getElementById('confirmPass').value;
    const err  = document.getElementById('passError');
    const suc  = document.getElementById('passSuccess');
    err.classList.remove('show'); suc.classList.remove('show');

    if (cur !== getPassword()) { err.textContent = 'Current password is incorrect.'; err.classList.add('show'); return; }
    if (nw.length < 6) { err.textContent = 'New password must be at least 6 characters.'; err.classList.add('show'); return; }
    if (nw !== conf)   { err.textContent = 'Passwords do not match.'; err.classList.add('show'); return; }

    setPassword(nw);
    suc.textContent = 'Password updated successfully.';
    suc.classList.add('show');
    document.getElementById('changePassForm').reset();
    showToast('✓ Password changed');
  });

  document.getElementById('btnExport').addEventListener('click', () => {
    const data = JSON.stringify(getProducts(), null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'amrtm-products.json'; a.click();
    URL.revokeObjectURL(url);
    showToast('📥 Products exported');
  });

  document.getElementById('btnReset').addEventListener('click', () => {
    if (confirm('Reset all products to defaults? This cannot be undone.')) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('amrtm_last_updated');
      products = getProducts();
      renderTable();
      showToast('↺ Products reset to defaults');
    }
  });
}

// ---- Toast ----
function showToast(msg) {
  const toast = document.getElementById('adminToast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2600);
}

// ---- Keyboard Shortcuts ----
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (modalOverlay.style.display !== 'none')  closeModal();
    if (deleteOverlay.style.display !== 'none') deleteOverlay.style.display = 'none';
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
    e.preventDefault(); openAddModal();
  }
});

console.log('%c AMRTM Admin Portal ', 'background:#fff;color:#0e0e12;font-size:13px;font-weight:bold;padding:6px 14px;border-radius:4px;');
console.log('Shortcut: Ctrl+N → Add new product | Esc → Close modal');
