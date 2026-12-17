(() => {
  const products = [
    {id:'bomber',name:'City Bomber',category:'Куртки',price:12900,tag:'НОВИНКА',img:'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=85',desc:'Лёгкая куртка свободного кроя с акцентом на форму и детали.'},
    {id:'hoodie',name:'Core Hoodie',category:'Верх',price:7900,tag:'БАЗОВАЯ МОДЕЛЬ',img:'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85',desc:'Плотный хлопок, мягкая изнанка и свободная посадка.'},
    {id:'cargo',name:'Utility Cargo',category:'Брюки',price:9900,tag:'',img:'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85',desc:'Практичные брюки с объёмными карманами и регулируемым низом.'},
    {id:'sling',name:'Field Sling',category:'Аксессуары',price:5900,tag:'',img:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85',desc:'Компактная сумка для вещей, которые должны быть под рукой.'},
    {id:'overshirt',name:'Studio Overshirt',category:'Верх',price:8900,tag:'LIMITED',img:'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85',desc:'Рубашка второго слоя с чёткой линией плеча.'},
    {id:'coat',name:'Longline Coat',category:'Куртки',price:18900,tag:'',img:'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=85',desc:'Лаконичное пальто для многослойных городских образов.'},
    {id:'tee',name:'Heavyweight Tee',category:'Верх',price:3900,tag:'CORE',img:'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85',desc:'Футболка из плотного хлопка с прямым силуэтом.'},
    {id:'trouser',name:'Wide Leg Trouser',category:'Брюки',price:8500,tag:'',img:'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=85',desc:'Свободные брюки с мягкой посадкой и аккуратными складками.'}
  ];
  const $ = (s, root=document) => root.querySelector(s); const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const money = n => new Intl.NumberFormat('ru-RU').format(n) + ' ₽';
  const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const knownIds = new Set(products.map(p => p.id));
  const savedCart = load('forma-clothes-cart', {}), savedIds = load('forma-clothes-saved', []);
  let cart = savedCart && typeof savedCart === 'object' && !Array.isArray(savedCart)
    ? Object.fromEntries(Object.entries(savedCart).filter(([id, q]) => knownIds.has(id) && Number.isFinite(q) && q > 0).map(([id, q]) => [id, Math.floor(q)]))
    : {};
  let saved = Array.isArray(savedIds) ? [...new Set(savedIds.filter(id => knownIds.has(id)))] : [];
  let filter = 'Все', query = '', sort = 'featured', view = 'catalog';
  const grid = $('#product-grid'); let toastTimer;
  function toast(message) { const el=$('#toast'); el.textContent=message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2100); }
  function persist(){try{localStorage.setItem('forma-clothes-cart',JSON.stringify(cart));localStorage.setItem('forma-clothes-saved',JSON.stringify(saved));}catch{/* хранилище недоступно: состояние остаётся в памяти */}}
  function visible(){let list=products.filter(p=>(filter==='Все'||p.category===filter)&&`${p.name} ${p.category} ${p.desc}`.toLowerCase().includes(query));if(sort==='low')list.sort((a,b)=>a.price-b.price);if(sort==='high')list.sort((a,b)=>b.price-a.price);return list;}
  const favLabel = on => on ? 'Убрать из избранного' : 'Добавить в избранное';
  function card(p){const on=saved.includes(p.id);return `<article class="product-card"><div class="product-image-wrap"><img src="${p.img}" alt="${p.name}" loading="lazy">${p.tag?`<span class="product-badge">${p.tag}</span>`:''}<button class="favorite-button ${on?'active':''}" data-fav="${p.id}" aria-label="${favLabel(on)}" aria-pressed="${on}">${on?'♥':'♡'}</button><button class="quick-view" data-add="${p.id}"><span class="quick-view-full">ДОБАВИТЬ В КОРЗИНУ</span><span class="quick-view-compact">В КОРЗИНУ</span> +</button></div><div class="product-meta"><div><span class="product-title">${p.name}</span><span class="product-category">${p.category} / FORMA 2026</span></div><span class="product-price">${money(p.price)}</span></div><p class="product-description">${p.desc}</p></article>`;}
  function wishCard(p){return `<article class="product-card"><div class="product-image-wrap"><img src="${p.img}" alt="${p.name}" loading="lazy"><button class="favorite-button active" data-fav="${p.id}" aria-label="${favLabel(true)}" aria-pressed="true">♥</button><button class="quick-view" data-add="${p.id}"><span class="quick-view-full">ДОБАВИТЬ В КОРЗИНУ</span><span class="quick-view-compact">В КОРЗИНУ</span> +</button></div><div class="product-meta"><b class="product-title">${p.name}</b><span>${money(p.price)}</span></div></article>`;}
  function render(){const wishlist=view==='wishlist';const list=wishlist?products.filter(p=>saved.includes(p.id)):visible();grid.innerHTML=wishlist?(list.length?list.map(wishCard).join(''):'<p>В избранном пока пусто.</p>'):list.map(card).join('');$('#empty-state').hidden=wishlist||list.length>0;$('#result-count').textContent=String(list.length).padStart(2,'0');$('#wishlist-count').textContent=saved.length;$('#wishlist-open').setAttribute('aria-label',`Избранное ${saved.length}`);}
  function updateCart(){const lines=Object.entries(cart).filter(([,q])=>q>0).map(([id,q])=>({p:products.find(x=>x.id===id),q})).filter(x=>x.p);const count=lines.reduce((s,x)=>s+x.q,0),total=lines.reduce((s,x)=>s+x.p.price*x.q,0);$('#cart-count').textContent=count;$('#cart-open').setAttribute('aria-label',`Корзина ${count}`);$('#drawer-count').textContent=`(${count})` ;$('#cart-subtotal').textContent=money(total);$('#cart-empty').style.display=lines.length?'none':'block';$('#drawer-bottom').style.display=lines.length?'block':'none';$('#cart-items').innerHTML=lines.map(({p,q})=>`<div class="cart-line"><img src="${p.img}" alt=""><div><h3>${p.name}</h3><small>${money(p.price)}</small><div class="quantity-control"><button data-qty="${p.id}" data-delta="-1">−</button><span>${q}</span><button data-qty="${p.id}" data-delta="1">+</button><button class="remove-item" data-remove="${p.id}">УБРАТЬ</button></div></div><span class="cart-line-price">${money(p.price*q)}</span></div>`).join('');persist();}
  let cartReturnFocus=null;
  function openCart(){cartReturnFocus=document.activeElement;$('#cart-drawer').inert=false;$('#cart-drawer').classList.add('open');$('#cart-drawer').setAttribute('aria-hidden','false');$('#scrim').classList.add('active');document.body.classList.add('drawer-open');$('#cart-close').focus();}
  function closeCart(){if(!$('#cart-drawer').classList.contains('open'))return;$('#cart-drawer').classList.remove('open');$('#cart-drawer').setAttribute('aria-hidden','true');$('#cart-drawer').inert=true;$('#scrim').classList.remove('active');document.body.classList.remove('drawer-open');if(cartReturnFocus&&document.contains(cartReturnFocus))cartReturnFocus.focus();}
  grid.addEventListener('click',e=>{const fav=e.target.closest('[data-fav]'),add=e.target.closest('[data-add]');if(fav){const id=fav.dataset.fav;saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];persist();render();toast(saved.includes(id)?'Добавлено в избранное':'Удалено из избранного');}if(add){const id=add.dataset.add;cart[id]=(cart[id]||0)+1;updateCart();toast(`${products.find(p=>p.id===id).name} добавлен в корзину`);}});
  $$('.filter-button').forEach(b=>b.addEventListener('click',()=>{view='catalog';$$('.filter-button').forEach(x=>x.classList.toggle('active',x===b));filter=b.dataset.filter;render();}));
  $$('[data-nav-filter]').forEach(a=>a.addEventListener('click',()=>{view='catalog';filter=a.dataset.navFilter;$$('.filter-button').forEach(b=>b.classList.toggle('active',b.dataset.filter===filter));render();}));
  $('#sort-select').addEventListener('change',e=>{view='catalog';sort=e.target.value;render();});
  $('#search-open').addEventListener('click',()=>{if(view==='wishlist'){view='catalog';render();}$('#search-bar').classList.add('open');$('#product-search').focus();});
  $('#search-close').addEventListener('click',()=>{view='catalog';$('#search-bar').classList.remove('open');$('#product-search').value='';query='';render();});
  $('#product-search').addEventListener('input',e=>{view='catalog';query=e.target.value.trim().toLowerCase();render();});
  const storeNav=$('#store-nav'),mobileMenu=$('#mobile-menu');
  const setMobileMenu=open=>{storeNav.classList.toggle('open',open);mobileMenu.setAttribute('aria-expanded',String(open));mobileMenu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');};
  mobileMenu.addEventListener('click',()=>setMobileMenu(!storeNav.classList.contains('open')));
  storeNav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMobileMenu(false)));
  document.addEventListener('click',e=>{if(storeNav.classList.contains('open')&&!e.target.closest('.store-header'))setMobileMenu(false);});
  $('#cart-open').addEventListener('click',openCart);$('#cart-close').addEventListener('click',closeCart);$('#scrim').addEventListener('click',closeCart);$('#continue-shopping').addEventListener('click',closeCart);
  $('#cart-items').addEventListener('click',e=>{const qty=e.target.closest('[data-qty]'),remove=e.target.closest('[data-remove]');if(qty){const id=qty.dataset.qty;cart[id]=Math.max(0,(cart[id]||0)+Number(qty.dataset.delta));if(!cart[id])delete cart[id];updateCart();}if(remove){delete cart[remove.dataset.remove];updateCart();}});
  $('#wishlist-open').addEventListener('click',()=>{view='wishlist';query='';$('#product-search').value='';$('#search-bar').classList.remove('open');render();document.getElementById('shop').scrollIntoView();});
  $('#newsletter-form').addEventListener('submit',e=>{e.preventDefault();const email=$('#newsletter-email').value.trim();$('#newsletter-feedback').textContent=`Спасибо! ${email} добавлен в демо-список.`;e.currentTarget.reset();});
  $('#checkout-open').addEventListener('click',()=>toast('Это демонстрация. Оформление и оплата не подключены.'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeCart();setMobileMenu(false);}});render();updateCart();
})();
