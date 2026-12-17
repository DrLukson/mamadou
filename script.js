/* ==========================================================
   Or Fashion — logique du site
   Produits, filtres, panier (sauvegardé), menu mobile
   ========================================================== */

const IMG = (id, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

/* Produits imaginaires (prix en dirhams) */
const PRODUCTS = [
  { id: 1,  name: "Robe fluide sable",       cat: "femme",       price: 890,  img: "1496747611176-843222e1e57c", badge: "Nouveau" },
  { id: 2,  name: "Blazer structuré",        cat: "femme",       price: 1290, img: "1485968579580-b6d095142e6e" },
  { id: 3,  name: "Manteau long en laine",   cat: "femme",       price: 1490, old: 1890, img: "1539109136881-3be0616acf4b", badge: "-20 %" },
  { id: 4,  name: "Ensemble en lin",         cat: "femme",       price: 1150, img: "1469334031218-e382a71b716b" },
  { id: 5,  name: "Chemise en popeline",     cat: "homme",       price: 490,  img: "1596755094514-f87e34085b2c" },
  { id: 6,  name: "Costume bleu nuit",       cat: "homme",       price: 2490, img: "1594938298603-c8148c4dae35", badge: "Nouveau" },
  { id: 7,  name: "Veste en cuir noir",      cat: "homme",       price: 1750, old: 2190, img: "1551028719-00167b16eac5", badge: "-20 %" },
  { id: 8,  name: "T-shirt coton premium",   cat: "homme",       price: 190,  img: "1521572163474-6864f9cf17ab" },
  { id: 9,  name: "Sac cabas en cuir",       cat: "accessoires", price: 1450, img: "1548036328-c9fa89d128fa" },
  { id: 10, name: "Sac à main structuré",    cat: "accessoires", price: 1250, img: "1584917865442-de89df76afd3", badge: "Nouveau" },
  { id: 11, name: "Montre dorée",            cat: "accessoires", price: 1690, img: "1523170335258-f5ed11844a49" },
  { id: 12, name: "Lunettes de soleil",      cat: "accessoires", price: 390,  img: "1572635196237-14b3f281503f" }
];

const CAT_LABEL = { femme: "Femme", homme: "Homme", accessoires: "Accessoires" };
const STORAGE_KEY = "orfashion-cart";

/* ---------- Utilitaires ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const formatPrice = (n) => `${n.toLocaleString("fr-FR")} DH`;

/* Image de secours si une photo ne se charge pas */
const FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#e8d48a"/><stop offset=".5" stop-color="#c9a227"/><stop offset="1" stop-color="#8a6a12"/>
      </linearGradient></defs>
      <rect width="300" height="400" fill="#2b1015"/>
      <text x="150" y="225" text-anchor="middle" font-family="Georgia,serif" font-size="110" font-weight="700" fill="url(#g)">Or</text>
    </svg>`
  );

function protectImages(root = document) {
  $$("img", root).forEach((img) => {
    img.addEventListener("error", () => {
      if (img.src !== FALLBACK) img.src = FALLBACK;
    }, { once: true });
  });
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-show"), 2600);
}

/* ---------- Panier ---------- */
let cart = [];

function loadCart() {
  try {
    cart = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    cart = [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    /* stockage indisponible : le panier reste en mémoire */
  }
}

function addToCart(id) {
  const line = cart.find((l) => l.id === id);
  if (line) line.qty += 1;
  else cart.push({ id, qty: 1 });
  saveCart();
  renderCart();
  const product = PRODUCTS.find((p) => p.id === id);
  toast(`${product.name} ajouté au panier`);
}

function changeQty(id, delta) {
  const line = cart.find((l) => l.id === id);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) cart = cart.filter((l) => l.id !== id);
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter((l) => l.id !== id);
  saveCart();
  renderCart();
}

function renderCart() {
  const body = $("#cartBody");
  const foot = $("#cartFoot");
  const count = cart.reduce((sum, l) => sum + l.qty, 0);
  const total = cart.reduce((sum, l) => {
    const p = PRODUCTS.find((x) => x.id === l.id);
    return sum + (p ? p.price * l.qty : 0);
  }, 0);

  $("#cartCount").textContent = count;
  $("#cartTotal").textContent = formatPrice(total);

  if (!cart.length) {
    body.innerHTML = `<p class="drawer__empty">Votre panier est vide. Ajoutez une pièce de la collection pour commencer.</p>`;
    foot.hidden = true;
    return;
  }

  foot.hidden = false;
  body.innerHTML = cart
    .map((l) => {
      const p = PRODUCTS.find((x) => x.id === l.id);
      if (!p) return "";
      return `
        <div class="line">
          <img src="${IMG(p.img, 300)}" alt="${p.name}" />
          <div>
            <h3>${p.name}</h3>
            <div class="line__price">${formatPrice(p.price)}</div>
            <div class="qty">
              <button data-act="minus" data-id="${p.id}" aria-label="Retirer un exemplaire">−</button>
              <span aria-live="polite">${l.qty}</span>
              <button data-act="plus" data-id="${p.id}" aria-label="Ajouter un exemplaire">+</button>
            </div>
          </div>
          <button class="line__remove" data-act="remove" data-id="${p.id}">Retirer</button>
        </div>`;
    })
    .join("");
  protectImages(body);
}

function openCart() {
  $("#drawer").classList.add("is-open");
  $("#overlay").classList.add("is-open");
  $("#drawer").setAttribute("aria-hidden", "false");
  $("#closeCart").focus();
}

function closeCart() {
  $("#drawer").classList.remove("is-open");
  $("#overlay").classList.remove("is-open");
  $("#drawer").setAttribute("aria-hidden", "true");
  $("#cartBtn").focus();
}

/* ---------- Produits ---------- */
function renderProducts(filter = "tout") {
  const list = PRODUCTS.filter((p) => filter === "tout" || p.cat === filter);
  const grid = $("#products");

  if (!list.length) {
    grid.innerHTML = `<p class="empty">Aucun produit dans cette catégorie pour le moment.</p>`;
    return;
  }

  grid.innerHTML = list
    .map(
      (p) => `
      <article class="card">
        <div class="card__media">
          <img src="${IMG(p.img)}" alt="${p.name}" loading="lazy" />
          ${p.badge ? `<span class="badge ${p.old ? "badge--sale" : ""}">${p.badge}</span>` : ""}
          <button class="card__add" data-add="${p.id}">Ajouter au panier</button>
        </div>
        <div class="card__info">
          <h3>${p.name}</h3>
          <div class="card__cat">${CAT_LABEL[p.cat]}</div>
          <div class="price">${formatPrice(p.price)}${p.old ? `<s>${formatPrice(p.old)}</s>` : ""}</div>
        </div>
      </article>`
    )
    .join("");
  protectImages(grid);
}

function setFilter(value) {
  $$(".filter").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === value)));
  renderProducts(value);
}

/* ---------- Événements ---------- */
function bindEvents() {
  // Filtres
  $("#filters").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter");
    if (btn) setFilter(btn.dataset.filter);
  });

  // Liens vers une catégorie (cartes + pied de page)
  $$("[data-go]").forEach((a) =>
    a.addEventListener("click", () => setFilter(a.dataset.go))
  );

  // Ajout au panier
  $("#products").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (btn) addToCart(Number(btn.dataset.add));
  });

  // Actions dans le panier
  $("#cartBody").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    if (btn.dataset.act === "plus") changeQty(id, 1);
    if (btn.dataset.act === "minus") changeQty(id, -1);
    if (btn.dataset.act === "remove") removeFromCart(id);
  });

  $("#cartBtn").addEventListener("click", openCart);
  $("#closeCart").addEventListener("click", closeCart);
  $("#overlay").addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $("#drawer").classList.contains("is-open")) closeCart();
  });

  $("#checkoutBtn").addEventListener("click", () =>
    toast("Site fictif : la commande n'est pas disponible")
  );

  // Menu mobile
  const menuBtn = $("#menuBtn");
  const nav = $("#nav");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  });
  $$("a", nav).forEach((a) =>
    a.addEventListener("click", () => {
      nav.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
    })
  );

  // Newsletter
  $("#newsletterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#email");
    if (!input.checkValidity() || !input.value.trim()) {
      toast("Entrez une adresse e-mail valide");
      input.focus();
      return;
    }
    input.value = "";
    toast("Merci ! Votre code de 10 % arrive par e-mail");
  });
}

/* ---------- Démarrage ---------- */
document.addEventListener("DOMContentLoaded", () => {
  $("#year").textContent = new Date().getFullYear();
  loadCart();
  renderProducts();
  renderCart();
  bindEvents();
  protectImages();
});