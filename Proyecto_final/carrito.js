/* ══════════════════════════════════════
   CARRITO DE COMPRAS – carrito.js
   Karasu Sports · Carrito compartido
   entre basquetbol, voley y futbol
══════════════════════════════════════ */

const CART_KEY = 'karasu_cart';

/* ─── Utilidades de almacenamiento ─── */
function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

/* ─── Agregar producto ─── */
function addToCart(id, name, price, img, sport) {
  const cart = getCart();
  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price, img, sport, qty: 1 });
  }
  saveCart(cart);
  updateBadge();
  showAddedFeedback(id);
}

/* ─── Cambiar cantidad ─── */
function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart(cart);
  renderCartItems();
  updateBadge();
}

/* ─── Eliminar item ─── */
function removeItem(id) {
  const cart = getCart().filter(i => i.id !== id);
  saveCart(cart);
  renderCartItems();
  updateBadge();
}

/* ─── Vaciar carrito ─── */
function clearCart() {
  saveCart([]);
  renderCartItems();
  updateBadge();
}

/* ─── Badge del botón flotante ─── */
function updateBadge() {
  const cart = getCart();
  const total = cart.reduce((s, i) => s + i.qty, 0);
  const badge = document.querySelector('.cart-badge');
  if (!badge) return;
  badge.textContent = total;
  badge.classList.toggle('visible', total > 0);
}

/* ─── Feedback visual al agregar ─── */
function showAddedFeedback(id) {
  const btn = document.querySelector(`[data-id="${id}"]`);
  if (!btn) return;
  const orig = btn.textContent;
  btn.textContent = '✓ Agregado';
  btn.style.background = '#1e8c45';
  setTimeout(() => {
    btn.textContent = orig;
    btn.style.background = '';
  }, 1400);
}

/* ─── Formatear precio ─── */
function fmt(n) {
  return '$' + Number(n).toLocaleString('es-CO');
}

/* ─── Renderizar items del panel ─── */
function renderCartItems() {
  const cart = getCart();
  const container = document.querySelector('.cart-items');
  const footer = document.querySelector('.cart-footer');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <i class="fa-solid fa-cart-shopping"></i>
        Tu carrito está vacío.<br>¡Agrega productos para comenzar!
      </div>`;
    if (footer) footer.style.display = 'none';
    return;
  }

  if (footer) footer.style.display = 'block';

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/72x72?text=Producto'">
      <div class="cart-item-info">
        <div class="item-sport">${item.sport}</div>
        <h4>${item.name}</h4>
        <div class="cart-item-price">${fmt(item.price * item.qty)}</div>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="changeQty('${item.id}', -1)">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
        </div>
      </div>
      <button class="cart-item-remove" onclick="removeItem('${item.id}')" title="Eliminar">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>
  `).join('');

  // Total
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const totalEl = document.querySelector('.cart-total strong');
  if (totalEl) totalEl.textContent = fmt(total);
}

/* ─── Abrir / cerrar panel ─── */
function openCart() {
  renderCartItems();
  document.querySelector('.cart-overlay').classList.add('open');
  document.querySelector('.cart-panel').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  document.querySelector('.cart-overlay').classList.remove('open');
  document.querySelector('.cart-panel').classList.remove('open');
  document.body.style.overflow = '';
}

/* ─── Abrir formulario de compra ─── */
function openCheckout() {
  const cart = getCart();
  if (cart.length === 0) return;

  // Llenar resumen de orden
  const summaryEl = document.querySelector('.summary-items');
  if (summaryEl) {
    summaryEl.innerHTML = cart.map(i =>
      `<div class="summary-item"><span>${i.name} ×${i.qty}</span><span>${fmt(i.price * i.qty)}</span></div>`
    ).join('');
  }
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const summaryTotalEl = document.querySelector('.summary-total span:last-child');
  if (summaryTotalEl) summaryTotalEl.textContent = fmt(total);

  closeCart();
  setTimeout(() => {
    document.querySelector('.checkout-overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  }, 200);
}

function closeCheckout() {
  document.querySelector('.checkout-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

/* ─── Selección de método de pago ─── */
function selectPayment(el) {
  document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  el.querySelector('input').checked = true;
}

/* ─── Enviar formulario ─── */
function submitOrder(e) {
  e.preventDefault();

  const form = document.getElementById('checkout-form');
  const nombre = form.querySelector('[name="nombre"]').value.trim();
  const paymentSelected = form.querySelector('.payment-option.selected');

  if (!nombre) {
    alert('Por favor ingresa tu nombre completo.');
    return;
  }
  if (!paymentSelected) {
    alert('Por favor selecciona un método de pago.');
    return;
  }

  // Cerrar formulario y mostrar éxito
  closeCheckout();
  setTimeout(() => {
    clearCart();
    const successName = document.querySelector('.success-name');
    if (successName) successName.textContent = nombre;
    document.querySelector('.success-overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  }, 250);
}

function closeSuccess() {
  document.querySelector('.success-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

/* ─── Inyectar HTML del carrito en el DOM ─── */
function injectCartHTML() {
  const html = `
  <!-- Botón flotante -->
  <button class="cart-float" onclick="openCart()" title="Ver carrito">
    <i class="fa-solid fa-cart-shopping"></i>
    <span class="cart-badge">0</span>
  </button>

  <!-- Overlay + Panel lateral -->
  <div class="cart-overlay" onclick="closeCart()"></div>
  <div class="cart-panel">
    <div class="cart-header">
      <h2>🛒 Mi Carrito</h2>
      <button class="cart-close" onclick="closeCart()">×</button>
    </div>
    <div class="cart-items"></div>
    <div class="cart-footer" style="display:none">
      <div class="cart-total">
        <span>Total</span>
        <strong>$0</strong>
      </div>
      <button class="btn-checkout" onclick="openCheckout()">Proceder al pago</button>
      <button class="btn-clear-cart" onclick="clearCart()">Vaciar carrito</button>
    </div>
  </div>

  <!-- Modal formulario de compra -->
  <div class="checkout-overlay">
    <div class="checkout-modal">
      <h2>Finalizar compra</h2>
      <p class="checkout-subtitle">Completa tus datos para procesar el pedido</p>

      <form id="checkout-form" onsubmit="submitOrder(event)">

        <!-- Datos personales -->
        <div class="form-section">
          <h3>Datos personales</h3>
          <div class="form-row">
            <div class="form-group">
              <label>Nombre completo *</label>
              <input type="text" name="nombre" placeholder="Tu nombre" required>
            </div>
            <div class="form-group">
              <label>Teléfono *</label>
              <input type="tel" name="telefono" placeholder="3XX XXX XXXX" required>
            </div>
          </div>
          <div class="form-row full">
            <div class="form-group">
              <label>Correo electrónico *</label>
              <input type="email" name="email" placeholder="correo@ejemplo.com" required>
            </div>
          </div>
        </div>

        <!-- Datos de envío -->
        <div class="form-section">
          <h3>Dirección de envío</h3>
          <div class="form-row full">
            <div class="form-group">
              <label>Dirección *</label>
              <input type="text" name="direccion" placeholder="Calle, carrera, número" required>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Ciudad *</label>
              <input type="text" name="ciudad" placeholder="Ciudad" required>
            </div>
            <div class="form-group">
              <label>Departamento</label>
              <input type="text" name="departamento" placeholder="Departamento">
            </div>
          </div>
          <div class="form-row full">
            <div class="form-group">
              <label>Nota para el pedido</label>
              <textarea name="nota" placeholder="Instrucciones especiales, referencia de la dirección..."></textarea>
            </div>
          </div>
        </div>

        <!-- Método de pago -->
        <div class="form-section">
          <h3>Método de pago</h3>
          <div class="payment-options">
            <label class="payment-option" onclick="selectPayment(this)">
              <input type="radio" name="pago" value="contraentrega">
              <i class="fa-solid fa-box"></i>
              Contra entrega
            </label>
            <label class="payment-option" onclick="selectPayment(this)">
              <input type="radio" name="pago" value="transferencia">
              <i class="fa-solid fa-building-columns"></i>
              Transferencia
            </label>
            <label class="payment-option" onclick="selectPayment(this)">
              <input type="radio" name="pago" value="pse">
              <i class="fa-solid fa-globe"></i>
              PSE
            </label>
            <label class="payment-option" onclick="selectPayment(this)">
              <input type="radio" name="pago" value="nequi">
              <i class="fa-solid fa-mobile-screen"></i>
              Nequi
            </label>
            <label class="payment-option" onclick="selectPayment(this)">
              <input type="radio" name="pago" value="daviplata">
              <i class="fa-solid fa-wallet"></i>
              Daviplata
            </label>
            <label class="payment-option" onclick="selectPayment(this)">
              <input type="radio" name="pago" value="tarjeta">
              <i class="fa-regular fa-credit-card"></i>
              Tarjeta
            </label>
          </div>
        </div>

        <!-- Resumen de orden -->
        <div class="order-summary">
          <h3>Resumen del pedido</h3>
          <div class="summary-items"></div>
          <div class="summary-total">
            <span>Total a pagar</span>
            <span>$0</span>
          </div>
        </div>

        <button type="submit" class="btn-submit">Confirmar pedido</button>
        <button type="button" class="btn-back-cart" onclick="closeCheckout(); setTimeout(openCart, 200)">
          ← Volver al carrito
        </button>
      </form>
    </div>
  </div>

  <!-- Modal de éxito -->
  <div class="success-overlay">
    <div class="success-modal">
      <div class="success-icon">
        <i class="fa-solid fa-check"></i>
      </div>
      <h2>Pedido finalizada con éxito!</h2>
      <p>
        Gracias, <strong class="success-name"></strong>.<br>
        Pedido realizado con éxito, nos pondremos en contacto para confirmar método de pago y realizarlo. 🎉
      </p>
      <button class="btn-success-close" onclick="closeSuccess()">¡Listo!</button>
    </div>
  </div>
  `;

  document.body.insertAdjacentHTML('beforeend', html);
  updateBadge();
}

/* ─── Init ─── */
document.addEventListener('DOMContentLoaded', () => {
  injectCartHTML();
  updateBadge();
});
