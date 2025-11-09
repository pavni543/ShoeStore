let products = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// ================= LOAD PRODUCTS (FROM BACKEND) =================
async function loadProducts() {
  const container = document.getElementById("product-list");
  if (!container) return;

  try {
    const response = await fetch("http://localhost:5000/products");
    products = await response.json();

    container.innerHTML = products.map(p => `
      <div class="product">
        <img src="${p.image}" alt="${p.name}">
        <h3>${p.name}</h3>
        <p>$${p.price}</p>
        <button onclick="addToCart(${p.id})">Add to Cart</button>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = "<p>Failed to load products. Make sure backend is running.</p>";
    console.error(err);
  }
}

// ================= CART FUNCTIONS =================
function addToCart(id) {
  const item = products.find(p => p.id === id);
  cart.push(item);
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  alert(`${item.name} added to cart!`);
}

function displayCart() {
  const cartContainer = document.getElementById("cart-items");
  const totalDisplay = document.getElementById("total-price");
  if (!cartContainer) return;

  if (cart.length === 0) {
    cartContainer.innerHTML = "<p>Your cart is empty.</p>";
    totalDisplay.innerText = "Total: $0";
    return;
  }

  let total = 0;
  cartContainer.innerHTML = cart.map((item, index) => {
    total += Number(item.price);

    return `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div>
          <h3>${item.name}</h3>
          <p>$${item.price}</p>
          <button onclick="removeFromCart(${index})">Remove</button>
        </div>
      </div>
    `;
  }).join('');

  totalDisplay.innerText = `Total: $${total}`;
}

function removeFromCart(index) {
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  displayCart();
  updateCartCount();
}
async function checkout() {
  if (cart.length === 0) return alert("Your cart is empty!");

  const total = cart.reduce((sum, item) => sum + Number(item.price), 0);

  try {
    const response = await fetch("http://localhost:5000/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cart, total }),
    });

    const data = await response.json();
    alert(data.message || "Checkout successful!");

    cart = [];
    localStorage.removeItem("cart");
    displayCart();
    updateCartCount();
  } catch (error) {
    alert("Checkout failed! Please try again.");
    console.error(error);
  }
}


// ================= CART COUNT DISPLAY =================
function updateCartCount() {
  const countSpan = document.getElementById("cart-count");
  if (countSpan) countSpan.textContent = cart.length;
}

// ================= EVENT LISTENERS =================
document.addEventListener("DOMContentLoaded", () => {
  loadProducts();
  displayCart();
  updateCartCount();

  const checkoutBtn = document.getElementById("checkout-btn");
  if (checkoutBtn) checkoutBtn.addEventListener("click", checkout);
});
