// Product list — update image paths to match your images folder
const PRODUCTS = [
  {id:1,title:'Classic White Sneakers',category:'Footwear',price:2499,rating:4.5,image:'shoes.jpg'},
  {id:2,title:'Travel Backpack 35L',category:'Bags',price:3499,rating:4.2,image:'TRA.webp'},
  {id:3,title:'Wireless Earbuds',category:'Electronics',price:1999,rating:4.1,image:'buds.jpg'},
  {id:4,title:'Smartwatch Series 6',category:'Electronics',price:8999,rating:4.6,image:'watch.jpg'},
  {id:5,title:'Denim Jacket',category:'Apparel',price:2999,rating:4.0,image:'jacket.jpg'},
  {id:6,title:'Formal Leather Shoes',category:'Footwear',price:3999,rating:4.3,image:'formal.jpg'},
  {id:7,title:'Sports Running Shorts',category:'Apparel',price:799,rating:3.8,image:'sports.webp'},
  {id:8,title:'Designer Handbag',category:'Bags',price:5599,rating:4.4,image:'handbag.jpg'},
  {id:9,title:'Bluetooth Speaker',category:'Electronics',price:1299,rating:4.2,image:'bluetooth.jpg'},
  {id:10,title:'Casual Loafers',category:'Footwear',price:1799,rating:3.9,image:'lofers.jpg'},
  {id:11,title:'Graphic T-Shirt',category:'Apparel',price:499,rating:4.0,image:'t-shits.avif'},
  {id:12,title:'Laptop Sleeve',category:'Bags',price:699,rating:4.1,image:'laptop.webp'}
];

let state = { q:'', category:null, minPrice:0, maxPrice:Infinity, minRating:0, sort:'relevance', perPage:6, page:1 };

const grid = document.getElementById ? document.getElementById('productGrid') : null;
const categoriesEl = document.getElementById('categoryFilter');
const countEl = document.getElementById('productCount');
const qInput = document.getElementById('searchInput');
const minPriceEl = document.getElementById('minPrice');
const maxPriceEl = document.getElementById('maxPrice');
const minRatingEl = document.getElementById('minRating');
const sortEl = document.getElementById('sortSelect');
const perPageEl = document.getElementById('perPage');
const paginationEl = document.getElementById('pagination');
const clearBtn = document.getElementById('clearFilters');

function init(){
  if(!grid) return; // only init on projects page
  renderCategories();
  qInput.addEventListener('input',debounce(e=>{ state.q = e.target.value.trim(); state.page=1; update(); },200));
  minPriceEl.addEventListener('change',()=>{ state.minPrice = Number(minPriceEl.value||0); state.page=1; update(); });
  maxPriceEl.addEventListener('change',()=>{ state.maxPrice = Number(maxPriceEl.value||Infinity); state.page=1; update(); });
  minRatingEl.addEventListener('change',()=>{ state.minRating = Number(minRatingEl.value||0); state.page=1; update(); });
  sortEl.addEventListener('change',()=>{ state.sort = sortEl.value; update(); });
  perPageEl.addEventListener('change',()=>{ state.perPage = Number(perPageEl.value); state.page=1; update(); });
  clearBtn.addEventListener('click',clearFilters);
  perPageEl.value = state.perPage;
  update();
}

function renderCategories(){
  const cats = Array.from(new Set(PRODUCTS.map(p=>p.category)));
  categoriesEl.innerHTML = '';
  const allBtn = document.createElement('button'); allBtn.className='btn'; allBtn.textContent='All';
  allBtn.addEventListener('click',()=>{ state.category=null; state.page=1; update(); updateCategoryButtons(); });
  categoriesEl.appendChild(allBtn);
  cats.forEach(c=>{ const b = document.createElement('button'); b.className='btn'; b.textContent=c; b.addEventListener('click',()=>{ state.category = c; state.page=1; update(); updateCategoryButtons(); }); categoriesEl.appendChild(b); });
  updateCategoryButtons();
}

function updateCategoryButtons(){
  document.querySelectorAll('#categoryFilter .btn').forEach(btn=>{ btn.classList.remove('active'); if(state.category===null && btn.textContent==='All') btn.classList.add('active'); if(state.category && btn.textContent===state.category) btn.classList.add('active'); });
}

function filterProducts(){
  return PRODUCTS.filter(p=>{
    if(state.category && p.category!==state.category) return false;
    if(p.price < state.minPrice) return false;
    if(p.price > state.maxPrice) return false;
    if(p.rating < state.minRating) return false;
    if(state.q){
      const q = state.q.toLowerCase();
      if(!(p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))) return false;
    }
    return true;
  });
}

function sortProducts(arr){
  const a = [...arr];
  switch(state.sort){
    case 'price-asc': return a.sort((x,y)=>x.price-y.price);
    case 'price-desc': return a.sort((x,y)=>y.price-x.price);
    case 'rating-desc': return a.sort((x,y)=>y.rating - x.rating || x.price - y.price);
    case 'title-asc': return a.sort((x,y)=>x.title.localeCompare(y.title));
    default: return a;
  }
}

function paginate(arr){
  const per = state.perPage; const page = state.page;
  const total = arr.length; const pages = Math.max(1,Math.ceil(total/per));
  if(page>pages) state.page = pages;
  const start = (state.page-1)*per; const end = start+per;
  return {data:arr.slice(start,end), total, pages};
}

function renderGrid(list){
  grid.innerHTML='';
  if(list.length===0){ grid.innerHTML = '<div style="padding:18px;color:var(--muted)">No products found.</div>'; return; }
  list.forEach(p=>{
    const card = document.createElement('article'); card.className='card';
    card.innerHTML = `
      <div class="imgwrap"><img loading="lazy" alt="${escapeHTML(p.title)}" src="${p.image}"/></div>
      <div><h4 class="title">${escapeHTML(p.title)}</h4>
      <div class="meta"><div class="rating">⭐ ${p.rating.toFixed(1)}</div><div class="price">₹${p.price}</div></div></div>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div class="meta">${escapeHTML(p.category)}</div>
        <div class="actions">
          <button class="btn view" onclick="viewProduct(${p.id})">View</button>
          <button class="btn add" onclick="addToCart(${p.id})">Add</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

function renderPagination(pages,total){
  paginationEl.innerHTML='';
  if(pages<=1) return;
  const createBtn = (label,pageNum,active=false)=>{ const b=document.createElement('button'); b.className='page-btn'+(active? ' active':''); b.textContent=label; b.addEventListener('click',()=>{ state.page = pageNum; update(); }); return b; }
  const start = Math.max(1,state.page-2); const end = Math.min(pages,start+4);
  if(state.page>1) paginationEl.appendChild(createBtn('Prev',state.page-1));
  for(let i=start;i<=end;i++) paginationEl.appendChild(createBtn(i,i,i===state.page));
  if(state.page<pages) paginationEl.appendChild(createBtn('Next',state.page+1));
}

function update(){
  let results = filterProducts();
  results = sortProducts(results);
  const pag = paginate(results);
  renderGrid(pag.data);
  renderPagination(pag.pages,pag.total);
  if(countEl) countEl.textContent = `${pag.total} products`;
  updateCategoryButtons();
}

function clearFilters(){
  state = {...state, q:'', category:null, minPrice:0, maxPrice:Infinity, minRating:0, page:1};
  if(qInput) qInput.value=''; if(minPriceEl) minPriceEl.value=''; if(maxPriceEl) maxPriceEl.value=''; if(minRatingEl) minRatingEl.value='0'; if(sortEl) sortEl.value='relevance'; if(perPageEl) perPageEl.value='6'; state.perPage=6;
  update();
}

function debounce(fn,ms=200){let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a),ms); }}
function escapeHTML(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}

window.viewProduct = function(id){ const p = PRODUCTS.find(x=>x.id===id); alert(p.title + "\\nPrice: ₹"+p.price); }
window.addToCart = function(id){ const p = PRODUCTS.find(x=>x.id===id); alert('Added to cart: '+p.title); }

document.addEventListener('DOMContentLoaded', init);
