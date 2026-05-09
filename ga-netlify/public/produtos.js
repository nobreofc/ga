function normalizeAdminProducts(items){
  if(!Array.isArray(items)) return [];
  return items.map(item => {
    const name = item.name || item.nome || 'Produto';
    return {
      name,
      price: Number(item.price ?? item.preco ?? 0),
      image: item.image || '',
      emoji: item.emoji || '🛍️',
      cat: item.cat || item.categoria || 'vestuario',
      hasSize: item.hasSize === true || item.hasSize === 'true',
      colors: Array.isArray(item.colors) && item.colors.length ? item.colors : ['#FFFFFF'],
      desc: item.desc || item.descricao || '',
      badge: item.badge || item.destaque || ''
    };
  }).filter(p => p.name && p.price != null);
}

function getStoreProducts(){
  const raw = localStorage.getItem('ga_produtos');
  if(!raw) return [];
  try {
    const stored = JSON.parse(raw);
    return normalizeAdminProducts(stored);
  } catch (err) {
    console.error('Erro ao ler produtos do localStorage:', err);
    return [];
  }
}

function renderStoreProducts(products){
  const grid = document.getElementById('storeGrid');
  if(!grid) return;
  if(!products || !products.length){
    grid.innerHTML = '<div class="store-empty"><p>Não há produtos cadastrados.</p></div>';
    return;
  }
  grid.innerHTML = products.map((prod,index)=>{
    const badgeClass = prod.badge?.toLowerCase()==='popular' ? 'popular' : prod.badge?.toLowerCase()==='novo' ? 'new' : '';
    const badgeHtml = prod.badge ? `<span class="prod-badge ${badgeClass}">${prod.badge.toUpperCase()}</span>` : '';
    const priceText = `R$ ${prod.price.toFixed(2).replace('.',',')}`;
    const safePayload = JSON.stringify(prod).replace(/"/g,'&quot;');
    return `
      <div class="product-card reveal delay-${(index % 3) + 1}" data-cat="${prod.cat}">
        <div class="prod-img-wrap">${prod.image ? `<img src="${prod.image}" class="prod-image" alt="${prod.name}">` : `<div class="prod-emoji">${prod.emoji}</div>`}${badgeHtml}
          <button class="prod-wishlist" onclick="toggleWish(this)">🤍</button></div>
        <div class="prod-body">
          <div class="prod-category">${prod.cat.toUpperCase()}</div>
          <div class="prod-name">${prod.name}</div>
          <p class="prod-desc">${prod.desc}</p>
          <div class="prod-footer">
            <div class="prod-price">${priceText}<small>EM ESTOQUE</small></div>
            <button class="btn-cart" onclick="openVariant(${safePayload})">+ ENCOMENDA</button>
          </div>
        </div>
      </div>`;
  }).join('');
  if(typeof revealAll === 'function') revealAll();
}

function loadStoreProducts(){
  renderStoreProducts(getStoreProducts());
}
