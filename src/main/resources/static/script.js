/* ---------- CONFIG ---------- */
const API_BASE = "http://localhost:3399/api";

/* ---------- STATE ---------- */
let categories = [];
let products = [];
let cart = JSON.parse(localStorage.getItem("simple_cart") || "[]");

/* ---------- UI HELPERS ---------- */
function $(id){ return document.getElementById(id) }

/* ---------- INIT HOME ---------- */
async function initHome(){
  bindUI();
  await loadCategories();
  await loadProducts(); // loads all, will show featured
  renderCartCount();
}

/* ---------- BIND UI ---------- */
function bindUI(){
  const searchBtn = $('searchBtn');
  if(searchBtn) searchBtn.addEventListener('click', doSearch);
  const searchInput = $('searchInput');
  if(searchInput) searchInput.addEventListener('keyup', (e)=> { if(e.key==='Enter') doSearch() });

  const cartToggle = $('cartToggle');
  cartToggle && cartToggle.addEventListener('click', toggleCart);
}

/* ---------- LOAD CATEGORIES ---------- */
async function loadCategories(){
  try{
    const res = await fetch(`${API_BASE}/categories`);
    categories = await res.json();
    renderCategories();
    populateCategoryFilter();
  }catch(err){
    console.error("Failed loading categories", err);
    document.querySelector('#categoryGrid').innerHTML = '<p class="muted">Cannot load categories.</p>';
  }
}

/* ---------- RENDER CATEGORIES ---------- */
function renderCategories(){
  const grid = document.querySelector('#categoryGrid');
  if(!grid) return;
  grid.innerHTML = '';
  categories.forEach(cat => {
    const card = document.createElement('div');
    card.className = 'cat-card';
    card.innerHTML = `
      <img src="${placeholderImageFor(cat)}" alt="${escapeHTML(cat.name)}">
      <h3>${escapeHTML(cat.name)}</h3>
      <small class="muted">View products</small>
    `;
    card.onclick = ()=> showByCategory(cat.id, cat.name);
    grid.appendChild(card);
  });
}

/* ---------- PLACEHOLDER IMAGE CHOOSER ---------- */
function placeholderImageFor(cat){
  const key = (cat.name||'').toLowerCase();
  if(key.includes('elect')) return 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop';
  if(key.includes('book')) return 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=800&auto=format&fit=crop';
  if(key.includes('fashion')||key.includes('clothes')) return 'https://images.unsplash.com/photo-1521334884684-d80222895322?q=80&w=800&auto=format&fit=crop';
  if(key.includes('home')) return 'https://images.unsplash.com/photo-1586201375761-83865001e77b?q=80&w=800&auto=format&fit=crop';
  return 'https://images.unsplash.com/photo-1542293787938-c9e299b8802f?q=80&w=800&auto=format&fit=crop';
}

/* ---------- LOAD PRODUCTS ---------- */
async function loadProducts(){
  try{
    const res = await fetch(`${API_BASE}/products`);
    products = await res.json();
    renderProducts(products);
  }catch(err){
    console.error("Failed loading products", err);
    document.querySelector('#productGrid').innerHTML = '<p class="muted">Cannot load products.</p>';
  }
}

/* ---------- RENDER PRODUCTS ---------- */
function renderProducts(list){
  const grid = document.querySelector('#productGrid');
  const noP = $('noProducts');
  grid.innerHTML = '';
  if(!list || list.length===0){
    noP.style.display='block'; return;
  } else { noP.style.display='none' }

  list.forEach(p => {
    const el = document.createElement('div');
    el.className = 'product-card';
    el.innerHTML = `
      <img src="${p.imageUrl || placeholderImageFor(p.category||{})}" alt="${escapeHTML(p.name)}">
      <h3>${escapeHTML(p.name)}</h3>
      <p class="muted">${escapeHTML(truncate(p.description||'', 80))}</p>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
        <div class="price">₹${Number(p.price||0).toLocaleString()}</div>
        <div style="display:flex;gap:8px">
          <button class="btn ghost" onclick='openModal(${p.id})'>View</button>
          <button class="btn primary" onclick='addToCart(${p.id})'>Add</button>
        </div>
      </div>
    `;
    grid.appendChild(el);
  });
}

/* ---------- SHOW BY CATEGORY (click category) ---------- */
function showByCategory(catId, name){
  // Filter products client-side: product.category.id
  const filtered = products.filter(p => p.category && p.category.id == catId);
  renderProducts(filtered);
  window.scrollTo({top:600,behavior:'smooth'});
}

/* ---------- SEARCH ---------- */
function doSearch(){
  const q = ( $('searchInput').value || '' ).trim().toLowerCase();
  if(!q){ renderProducts(products); return; }
  const filtered = products.filter(p =>
    (p.name||'').toLowerCase().includes(q) || (p.description||'').toLowerCase().includes(q)
  );
  renderProducts(filtered);
}

/* ---------- MODAL ---------- */
function openModal(productId){
  const p = products.find(x => x.id == productId);
  if(!p) return alert('Product not found');
  $('productModal').classList.add('open');
  $('modalBody').innerHTML = `
    <div style="display:flex;gap:18px;align-items:flex-start">
      <div style="flex:1"><img src="${p.imageUrl || placeholderImageFor(p.category||{})}" style="width:100%;border-radius:10px"/></div>
      <div style="flex:1">
        <h2>${escapeHTML(p.name)}</h2>
        <p class="muted">${escapeHTML(p.description||'')}</p>
        <div style="margin-top:12px;font-size:20px;color:var(--accent)">₹${Number(p.price||0).toLocaleString()}</div>
        <div style="margin-top:18px;display:flex;gap:10px">
          <button class="btn primary" onclick="addToCart(${p.id}); closeModal()">Add to Cart</button>
          <button class="btn ghost" onclick="closeModal()">Close</button>
        </div>
      </div>
    </div>
  `;
}
function closeModal(){ $('productModal').classList.remove('open') }

/* ---------- CART ---------- */
function renderCartCount(){ $('cartCount').innerText = cart.length; }
function toggleCart(){ const cs = $('cartSidebar'); cs.classList.toggle('open') }
function addToCart(productId){
  const p = products.find(x => x.id == productId);
  if(!p) return alert('Product Missing');
  // simple cart item: id, name, price, qty
  const existing = cart.find(i => i.id==productId);
  if(existing) existing.qty += 1;
  else cart.push({ id: p.id, name: p.name, price: p.price, imageUrl: p.imageUrl || '', qty: 1 });
  saveCart();
  renderCart();
  renderCartCount();
  alert('Added to cart');
}
function saveCart(){ localStorage.setItem('simple_cart', JSON.stringify(cart)) }
function clearCart(){ cart = []; saveCart(); renderCart(); renderCartCount() }
function renderCart(){
  const el = $('cartItems'); el.innerHTML = '';
  if(cart.length===0){ el.innerHTML = '<p class="muted">Cart is empty</p>'; $('cartTotal').innerText = 0; return; }
  let total = 0;
  cart.forEach(item => {
    total += (item.price || 0) * (item.qty || 1);
    const div = document.createElement('div'); div.className = 'cart-item';
    div.innerHTML = `
      <img src="${item.imageUrl || 'https://via.placeholder.com/64'}" alt="${escapeHTML(item.name)}">
      <div style="flex:1">
        <div style="font-weight:600">${escapeHTML(item.name)}</div>
        <div class="muted">₹${Number(item.price||0).toLocaleString()} × ${item.qty}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <button onclick='changeQty(${item.id},1)' class="btn">＋</button>
        <button onclick='changeQty(${item.id},-1)' class="btn ghost">−</button>
      </div>
    `;
    el.appendChild(div);
  });
  $('cartTotal').innerText = Math.round(total);
}
function changeQty(id, delta){
  const it = cart.find(x=>x.id==id);
  if(!it) return;
  it.qty += delta;
  if(it.qty <= 0) cart = cart.filter(x=>x.id!=id);
  saveCart(); renderCart(); renderCartCount();
}
function checkout(){
  if(cart.length===0) return alert('Cart is empty');
  // For demo: just clear and show thanks
  alert('Checkout demo — thank you! (This demo does not process payments)');
  clearCart();
  toggleCart();
}

/* ---------- ADMIN: addCategory / addProduct (used by admin.html) ---------- */
async function adminAddCategory(name){
  try{
    const res = await fetch(`${API_BASE}/categories`, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ name })
    });
    if(!res.ok) throw new Error('Failed');
    const created = await res.json();
    alert('Category created: '+created.name);
    await loadCategories();
  }catch(e){ alert('Error creating category'); console.error(e) }
}

async function adminAddProduct({ name, description, price, imageUrl, categoryId }){
  try{
    const payload = { name, description, price: Number(price), imageUrl, category: { id: Number(categoryId) } };
    const res = await fetch(`${API_BASE}/products`, {
      method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)
    });
    if(!res.ok) {
      const text = await res.text(); throw new Error(text || 'Failed');
    }
    const p = await res.json();
    alert('Product added: ' + p.name);
    await loadProducts();
  }catch(e){ alert('Error adding product'); console.error(e) }
}

/* ---------- UTILS ---------- */
function escapeHTML(s){ return String(s).replace(/[&<>"']/g, c=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) }
function truncate(s,n){ return s.length>n? s.slice(0,n-1)+'…':s }
function renderCartIfOpen(){ if($('cartSidebar').classList.contains('open')) renderCart() }

/* ---------- SMALL HELPERS FOR admin.html ------- */
function populateCategoryFilter(){
  const sel = $('filterCategory');
  if(!sel) return;
  sel.innerHTML = `<option value="">All Categories</option>`;
  categories.forEach(c => sel.innerHTML += `<option value="${c.id}">${escapeHTML(c.name)}</option>`);
}

/* ---------- ONLOADS ---------- */
window.addEventListener('load', ()=> {
  // ensure cart UI matches storage
  renderCart();
  renderCartCount();
});
