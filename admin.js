const ADMIN_CREDENTIALS = {
  username: "admin",
  password: "admin221"
};

function isAuthenticated() {
  return localStorage.getItem(STORAGE_KEYS.auth) === "true";
}

function setAuthenticated(value) {
  localStorage.setItem(STORAGE_KEYS.auth, value ? "true" : "false");
}

function showAdmin() {
  document.getElementById("loginView").classList.add("hidden");
  document.getElementById("adminView").classList.remove("hidden");
  renderAdmin();
}

function showLogin() {
  document.getElementById("loginView").classList.remove("hidden");
  document.getElementById("adminView").classList.add("hidden");
}

function renderStats(products, orders) {
  document.getElementById("statProducts").textContent = products.length;
  document.getElementById("statOrders").textContent = orders.length;
  document.getElementById("statAvailable").textContent = products.filter((p) => p.available).length;
}

function renderProductsTable(products) {
  const body = document.getElementById("productsTableBody");
  body.innerHTML = "";

  if (products.length === 0) {
    body.innerHTML = "<tr><td colspan='5' class='muted'>Aucun article.</td></tr>";
    return;
  }

  products.forEach((product) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${product.name}</td>
      <td>${product.price}</td>
      <td>${product.category}</td>
      <td>${product.available ? "Disponible" : "Indisponible"}</td>
      <td>
        <div class="actions">
          <button class="link-btn" type="button" data-action="edit" data-id="${product.id}">Modifier</button>
          <button class="link-btn danger" type="button" data-action="delete" data-id="${product.id}">Supprimer</button>
        </div>
      </td>
    `;
    body.appendChild(row);
  });

  body.querySelectorAll("[data-action='edit']").forEach((button) => {
    button.addEventListener("click", () => startEdit(button.dataset.id));
  });

  body.querySelectorAll("[data-action='delete']").forEach((button) => {
    button.addEventListener("click", () => deleteProduct(button.dataset.id));
  });
}

function renderOrdersTable(orders) {
  const body = document.getElementById("ordersTableBody");
  body.innerHTML = "";

  if (orders.length === 0) {
    body.innerHTML = "<tr><td colspan='6' class='muted'>Aucune commande reçue.</td></tr>";
    return;
  }

  orders.forEach((order) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${formatDate(order.date)}</td>
      <td>${order.customerName}</td>
      <td>${order.customerPhone}</td>
      <td>${order.productName}</td>
      <td>${order.quantity}</td>
      <td>${order.details || "-"}</td>
    `;
    body.appendChild(row);
  });
}

function renderAdmin() {
  const products = loadProducts();
  const orders = loadOrders();
  renderStats(products, orders);
  renderProductsTable(products);
  renderOrdersTable(orders);
}

function resetProductForm() {
  document.getElementById("productForm").reset();
  document.getElementById("productId").value = "";
  document.getElementById("productAvailable").checked = true;
  document.getElementById("formTitle").textContent = "Ajouter un article";
}

function startEdit(productId) {
  const product = loadProducts().find((item) => item.id === productId);
  if (!product) return;

  document.getElementById("productId").value = product.id;
  document.getElementById("productName").value = product.name;
  document.getElementById("productPrice").value = product.price;
  document.getElementById("productCategory").value = product.category;
  document.getElementById("productDescription").value = product.description;
  document.getElementById("productAvailable").checked = product.available;
  document.getElementById("formTitle").textContent = "Modifier l'article";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteProduct(productId) {
  const products = loadProducts().filter((item) => item.id !== productId);
  saveProducts(products);
  renderAdmin();
}

document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("loginForm")) return;

  if (isAuthenticated()) showAdmin();

  document.getElementById("loginForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      setAuthenticated(true);
      document.getElementById("loginError").textContent = "";
      showAdmin();
    } else {
      document.getElementById("loginError").textContent = "Identifiants incorrects.";
    }
  });

  document.getElementById("logoutBtn").addEventListener("click", () => {
    setAuthenticated(false);
    showLogin();
  });

  document.getElementById("cancelEditBtn").addEventListener("click", () => {
    resetProductForm();
  });

  document.getElementById("productForm").addEventListener("submit", (event) => {
    event.preventDefault();

    const products = loadProducts();
    const currentId = document.getElementById("productId").value.trim();
    const payload = {
      id: currentId || crypto.randomUUID(),
      name: document.getElementById("productName").value.trim(),
      price: document.getElementById("productPrice").value.trim(),
      category: document.getElementById("productCategory").value.trim(),
      description: document.getElementById("productDescription").value.trim(),
      available: document.getElementById("productAvailable").checked
    };

    const index = products.findIndex((item) => item.id === payload.id);
    if (index >= 0) {
      products[index] = payload;
    } else {
      products.unshift(payload);
    }

    saveProducts(products);
    resetProductForm();
    renderAdmin();
    renderPublicProducts();
  });

  document.getElementById("clearOrdersBtn").addEventListener("click", () => {
    saveOrders([]);
    renderAdmin();
  });
});
