const menuButton = document.querySelector('.menu-toggle');
const categoryNav = document.querySelector('.category-nav');
const cartKey = 'sriMuruganFoodsCart';
const whatsappNumber = '919030403491';
const money = new Intl.NumberFormat('en-IN', {style: 'currency', currency: 'INR', maximumFractionDigits: 0});

if (menuButton && categoryNav) {
  menuButton.addEventListener('click', () => {
    const isOpen = categoryNav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });
  categoryNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      categoryNav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open menu');
    });
  });
}

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey) || '[]');
    return Array.isArray(saved) ? saved.filter((item) => item && typeof item.name === 'string' && Number.isFinite(item.price) && Number.isInteger(item.quantity) && item.quantity > 0) : [];
  } catch {
    return [];
  }
}

let cart = readCart();
const overlay = document.createElement('div');
overlay.className = 'cart-overlay';
overlay.hidden = true;
overlay.innerHTML = '<aside class="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title"><div class="cart-head"><div><span class="section-eyebrow">YOUR ORDER</span><h2 id="cart-title" data-cart-title>Shopping cart</h2></div><button class="cart-close" type="button" data-cart-close aria-label="Close cart">×</button></div><div class="cart-view" data-cart-view><div class="cart-items" data-cart-items></div><div class="cart-empty" data-cart-empty>Your cart is empty. Add products and quantities to build your order.</div><div class="cart-bottom"><div class="cart-total"><span>Estimated total</span><strong data-cart-total>₹0</strong></div><p>Review your quantities, then send your order to Sri Murugan Foods on WhatsApp.</p><button class="checkout-button" type="button" data-cart-checkout disabled>Order on WhatsApp <span>↗</span></button><button class="upi-secondary" type="button" data-upi-open disabled>Pay with UPI QR <span>▦</span></button></div></div><section class="upi-panel" data-upi-panel hidden><button class="upi-back" type="button" data-upi-back>← Back to cart</button><span class="section-eyebrow">UPI PAYMENT</span><h3>Scan to pay</h3><p>Confirm your order with us on WhatsApp first. Then scan and enter the amount we agreed.</p><div class="upi-qr"><img src="upi-payment-qr-card.jpeg" alt="UPI QR code for Karthik Kumar"></div><div class="upi-payee"><b>Karthik Kumar</b><span>UPI ID: karthikku2-5@oksbi</span><small>Check that your UPI app shows Karthik Kumar before you approve payment.</small><strong>Cart estimate: <span data-upi-total>₹0</span></strong></div></section></aside>';
document.body.append(overlay);

const itemsContainer = overlay.querySelector('[data-cart-items]');
const emptyMessage = overlay.querySelector('[data-cart-empty]');
const totalElement = overlay.querySelector('[data-cart-total]');
const checkoutButton = overlay.querySelector('[data-cart-checkout]');
const upiOpenButton = overlay.querySelector('[data-upi-open]');
const upiPanel = overlay.querySelector('[data-upi-panel]');
const cartView = overlay.querySelector('[data-cart-view]');
const cartTitle = overlay.querySelector('[data-cart-title]');

function saveCart() {
  try { localStorage.setItem(cartKey, JSON.stringify(cart)); } catch { /* Keep the current order available for this page view. */ }
}

function renderCart() {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll('[data-cart-count]').forEach((count) => { count.textContent = String(itemCount); });
  document.querySelectorAll('[data-cart-open]').forEach((button) => { button.setAttribute('aria-label', `Open cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`); });
  itemsContainer.replaceChildren();
  emptyMessage.hidden = cart.length > 0;
  cart.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = 'cart-line';
    const info = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'cart-line-title';
    title.textContent = item.name;
    const price = document.createElement('div');
    price.className = 'cart-line-price';
    price.textContent = `${money.format(item.price)} each · ${money.format(item.price * item.quantity)} total`;
    info.append(title, price);
    const controls = document.createElement('div');
    controls.className = 'cart-line-actions';
    const minus = document.createElement('button');
    minus.type = 'button'; minus.textContent = '−'; minus.setAttribute('aria-label', `Decrease ${item.name} quantity`);
    minus.addEventListener('click', () => changeQuantity(index, -1));
    const quantity = document.createElement('output');
    quantity.textContent = String(item.quantity);
    const plus = document.createElement('button');
    plus.type = 'button'; plus.textContent = '+'; plus.setAttribute('aria-label', `Increase ${item.name} quantity`);
    plus.addEventListener('click', () => changeQuantity(index, 1));
    controls.append(minus, quantity, plus);
    const remove = document.createElement('button');
    remove.type = 'button'; remove.className = 'cart-remove'; remove.textContent = 'Remove';
    remove.addEventListener('click', () => { cart.splice(index, 1); saveCart(); renderCart(); });
    row.append(info, controls, remove);
    itemsContainer.append(row);
  });
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  totalElement.textContent = money.format(total);
  overlay.querySelector('[data-upi-total]').textContent = money.format(total);
  checkoutButton.disabled = cart.length === 0;
  upiOpenButton.disabled = cart.length === 0;
}

function changeQuantity(index, amount) {
  if (!cart[index]) return;
  cart[index].quantity += amount;
  if (cart[index].quantity < 1) cart.splice(index, 1);
  saveCart();
  renderCart();
}

function openCart() {
  overlay.hidden = false;
  cartView.hidden = false;
  upiPanel.hidden = true;
  cartTitle.textContent = 'Shopping cart';
  document.body.classList.add('cart-open');
  overlay.querySelector('[data-cart-close]').focus();
}

function closeCart() {
  overlay.hidden = true;
  document.body.classList.remove('cart-open');
}

document.querySelectorAll('[data-cart-open]').forEach((button) => button.addEventListener('click', openCart));
overlay.querySelector('[data-cart-close]').addEventListener('click', closeCart);
upiOpenButton.addEventListener('click', () => {
  if (!cart.length) return;
  cartView.hidden = true;
  upiPanel.hidden = false;
  cartTitle.textContent = 'UPI payment';
  upiPanel.querySelector('[data-upi-back]').focus();
});
upiPanel.querySelector('[data-upi-back]').addEventListener('click', () => {
  upiPanel.hidden = true;
  cartView.hidden = false;
  cartTitle.textContent = 'Shopping cart';
});
overlay.addEventListener('click', (event) => { if (event.target === overlay) closeCart(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !overlay.hidden) closeCart(); });

document.querySelectorAll('.product-card').forEach((card) => {
  const addLink = card.querySelector('.product-buy a');
  const heading = card.querySelector('h3');
  const priceText = card.querySelector('.product-buy>b')?.textContent || '';
  if (!addLink || !heading) return;
  const price = Number(priceText.replace(/[^\d]/g, ''));
  if (!Number.isFinite(price) || price <= 0) return;
  const detail = card.querySelector('.product-detail');
  let name = heading.textContent.trim();
  if (detail) {
    const detailText = detail.textContent.replace(/\s+/g, ' ').replace(/^net quantity\s*/i, '').trim();
    if (!name.toLowerCase().includes(detailText.toLowerCase())) name += ` · ${detailText}`;
  }
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Add to cart +';
  button.setAttribute('aria-label', `Add ${name} to cart`);
  button.addEventListener('click', () => {
    const existing = cart.find((item) => item.name === name && item.price === price);
    if (existing) existing.quantity += 1;
    else cart.push({name, price, quantity: 1});
    saveCart();
    renderCart();
    button.textContent = 'Added ✓';
    window.setTimeout(() => { button.textContent = 'Add to cart +'; }, 1200);
  });
  addLink.replaceWith(button);
  card.querySelector('.catalog-product .product-image')?.removeAttribute('href');
});

checkoutButton.addEventListener('click', () => {
  if (!cart.length) return;
  const lines = cart.map((item) => `• ${item.name} × ${item.quantity} = ${money.format(item.price * item.quantity)}`);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const message = `Hello Sri Murugan Foods, I’d like to place this order:\n\n${lines.join('\n')}\n\nEstimated total: ${money.format(total)}\nPlease confirm availability and delivery details.`;
  window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
});

renderCart();
