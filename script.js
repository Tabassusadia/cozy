// Very simple CRUD for CozyHome — student style but working.
// Data stored in localStorage under 'cozy-products'.
// If not found, it will try to load products.json once.

const LS_KEY = 'cozy-products';
const productsEl = document.getElementById('products');
const form = document.getElementById('item-form');
const formTitle = document.getElementById('form-title');
const idInput = document.getElementById('item-id');
const nameInput = document.getElementById('name');
const descInput = document.getElementById('desc');
const priceInput = document.getElementById('price');
const imageInput = document.getElementById('image');
const cancelBtn = document.getElementById('cancel-btn');

let products = [];

// register service worker (silent)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(()=>{});
}

// helpers
function saveToStorage() {
  localStorage.setItem(LS_KEY, JSON.stringify(products));
}

function uid() {
  return 'id' + Date.now() + Math.floor(Math.random()*1000);
}

function placeholderImage(name) {
  return 'https://via.placeholder.com/200x120?text=' + encodeURIComponent(name || 'Item');
}

// render list
function render() {
  if (!products.length) {
    productsEl.innerHTML = '<div class="small">No products yet.</div>';
    return;
  }
  productsEl.innerHTML = '';
  products.forEach(p => {
    const wrap = document.createElement('div');
    wrap.className = 'product';
    const left = document.createElement('div');
    left.style.display = 'flex';
    left.style.gap = '8px';
    left.style.alignItems = 'center';

    const img = document.createElement('img');
    img.src = p.image || placeholderImage(p.name);
    img.alt = p.name;
    img.style.width = '80px';
    img.style.height = '50px';
    img.style.objectFit = 'cover';
    img.style.borderRadius = '4px';
    img.style.border = '1px solid #eee';

    const txt = document.createElement('div');
    txt.innerHTML = `<div><strong>${escapeHtml(p.name)}</strong></div>
                     <div class="meta">${escapeHtml(p.description)}</div>
                     <div class="small">Price: $${Number(p.price).toFixed(2)}</div>`;

    left.appendChild(img);
    left.appendChild(txt);

    const actions = document.createElement('div');

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => startEdit(p.id));

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => removeItem(p.id));

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    wrap.appendChild(left);
    wrap.appendChild(actions);

    productsEl.appendChild(wrap);
  });
}

// escape
function escapeHtml(s){ return String(s || '').replace(/[&<>\"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":\"&#39;\"})[c]); }

// load initial data
function loadData() {
  const raw = localStorage.getItem(LS_KEY);
  if (raw) {
    try {
      products = JSON.parse(raw);
      render();
      return;
    } catch (e) { products = []; }
  }

  // try to fetch products.json (best-effort)
  fetch('products.json').then(r => r.json()).then(arr => {
    // normalize items (give id, map keys)
    products = (arr || []).map(it => {
      return {
        id: it.id || uid(),
        name: it.name || it.title || 'Item',
        description: it.desc || it.description || it.short || '',
        price: (it.price != null) ? Number(it.price) : 0,
        image: it.image || ''
      };
    });
    saveToStorage();
    render();
  }).catch(() => {
    products = [];
    render();
  });
}

// create / update
form.addEventListener('submit', function(e){
  e.preventDefault();
  const id = idInput.value;
  const name = nameInput.value.trim();
  const desc = descInput.value.trim();
  const price = parseFloat(priceInput.value) || 0;
  const image = imageInput.value.trim();

  if (!name) return alert('Please give a name.');

  if (id) {
    // update
    const idx = products.findIndex(p => p.id === id);
    if (idx > -1) {
      products[idx].name = name;
      products[idx].description = desc;
      products[idx].price = price;
      products[idx].image = image;
    }
  } else {
    // create
    const item = { id: uid(), name, description: desc, price, image };
    products.unshift(item); // add top
  }

  saveToStorage();
  resetForm();
  render();
});

// cancel edit
cancelBtn.addEventListener('click', function(){
  resetForm();
});

function startEdit(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  idInput.value = p.id;
  nameInput.value = p.name;
  descInput.value = p.description;
  priceInput.value = p.price;
  imageInput.value = p.image;
  formTitle.textContent = 'Edit item';
  window.scrollTo(0,0);
}

function removeItem(id) {
  if (!confirm('Delete this item?')) return;
  products = products.filter(p => p.id !== id);
  saveToStorage();
  render();
}

function resetForm() {
  idInput.value = '';
  nameInput.value = '';
  descInput.value = '';
  priceInput.value = '';
  imageInput.value = '';
  formTitle.textContent = 'Add new item';
}

// init
loadData();
