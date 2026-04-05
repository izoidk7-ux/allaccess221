const STORAGE_KEYS = {
  products: "aa221_products",
  orders: "aa221_orders",
  auth: "aa221_admin_auth"
};

const defaultProducts = [
  {
    id: "p1",
    name: "Service Starter",
    price: "5 000 FCFA",
    category: "Service",
    description: "Offre simple pour démarrer avec un accompagnement de base.",
    available: true
  },
  {
    id: "p2",
    name: "Service Premium",
    price: "15 000 FCFA",
    category: "Service",
    description: "Offre complète avec assistance renforcée et suivi prioritaire.",
    available: true
  },
  {
    id: "p3",
    name: "Pack Annuel",
    price: "20 000 FCFA / an",
    category: "Abonnement",
    description: "Formule longue durée avec tarif avantageux pour vos services autorisés.",
    available: false
  }
];

function loadProducts() {
  const stored = localStorage.getItem(STORAGE_KEYS.products);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(defaultProducts));
    return defaultProducts;
  }
  try {
    return JSON.parse(stored);
  } catch (error) {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(defaultProducts));
    return defaultProducts;
  }
}

function saveProducts(products) {
  localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
}

function loadOrders() {
  const stored = localStorage.getItem(STORAGE_KEYS.orders);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch (error) {
    return [];
  }
}

function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return isNaN(date.getTime()) ? "-" : date.toLocaleString("fr-FR");
}

function renderPublicProducts() {
  const grid = document.getElementById("productGrid");
  const select = document.getElementById("productSelect");
  if (!grid || !select) return;

  const products = loadProducts();
  grid.innerHTML = "";
  select.innerHTML = "<option value=''>Sélectionner un article</option>";

  if (products.length === 0) {
    grid.innerHTML = "<div class='empty-box'>Aucun article disponible pour le moment.</div>";
    return;
  }

  products.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <span class="pill">${product.category}</span>
      <h3>${product.name}</h3>
      <p class="price">${product.price}</p>
      <p class="muted">${product.description}</p>
      <div class="product-meta">
        <span class="${product.available ? "status-ok" : "status-off"}">
          ${product.available ? "Disponible" : "Indisponible"}
        </span>
        <button class="link-btn" type="button" ${product.available ? "" : "disabled"} data-id="${product.id}">
          Choisir
        </button>
      </div>
    `;
    grid.appendChild(card);

    if (product.available) {
      const option = document.createElement("option");
      option.value = product.id;
      option.textContent = `${product.name} - ${product.price}`;
      select.appendChild(option);
    }
  });

  grid.querySelectorAll("[data-id]").forEach((button) => {
    button.addEventListener("click", () => {
      select.value = button.dataset.id;
      document.getElementById("commande").scrollIntoView({ behavior: "smooth" });
    });
  });
}

function setupOrderForm() {
  const form = document.getElementById("orderForm");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const products = loadProducts();
    const productId = document.getElementById("productSelect").value;
    const product = products.find((item) => item.id === productId);

    if (!product) {
      document.getElementById("orderMessage").textContent = "Choisissez un article disponible.";
      return;
    }

    const orders = loadOrders();
    orders.unshift({
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      customerName: document.getElementById("customerName").value.trim(),
      customerPhone: document.getElementById("customerPhone").value.trim(),
      productId: product.id,
      productName: product.name,
      quantity: document.getElementById("quantity").value,
      details: document.getElementById("orderDetails").value.trim()
    });

    saveOrders(orders);
    form.reset();
    document.getElementById("quantity").value = 1;
    document.getElementById("orderMessage").textContent = "Commande enregistrée avec succès.";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderPublicProducts();
  setupOrderForm();
});
