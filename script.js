
// @ts-nocheck

// =====================================
// ACCOUNT SYSTEM
// =====================================

let accounts = JSON.parse(
    localStorage.getItem("shoppingAccounts") || "[]"
);

let currentUser = localStorage.getItem("currentUser");

let cart = currentUser
    ? JSON.parse(localStorage.getItem("cart_" + currentUser) || "[]")
    : [];

// =====================================
// PRODUCTS
// =====================================

const products = [
    {
        id: 1,
        name: "T-Shirt",
        price: 250,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500"
    },
    {
        id: 2,
        name: "Women's Dress",
        price: 450,
        image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=500"
    },
    {
        id: 3,
        name: "Shoes",
        price: 850,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"
    },
    {
        id: 4,
        name: "Handbag",
        price: 550,
        image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500"
    },
    {
        id: 5,
        name: "Watch",
        price: 650,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
    },
    {
        id: 6,
        name: "Sunglasses",
        price: 300,
        image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500"
    }
];

// =====================================
// SHOW LOGIN
// =====================================

function showLogin() {
    document.getElementById("loginSection").classList.remove("hidden");
    document.getElementById("registerSection").classList.add("hidden");
    document.getElementById("shopSection").classList.add("hidden");
}

// =====================================
// SHOW REGISTER
// =====================================

function showRegister() {
    document.getElementById("loginSection").classList.add("hidden");
    document.getElementById("registerSection").classList.remove("hidden");
    document.getElementById("shopSection").classList.add("hidden");
}

// =====================================
// REGISTER ACCOUNT
// =====================================

function register() {
    let username = document.getElementById("newUsername").value.trim();
    let password = document.getElementById("newPassword").value;
    let confirm = document.getElementById("confirmPassword").value;

    let message = document.getElementById("registerMessage");

    if (!username || !password || !confirm) {
        message.textContent = "Please fill in all fields!";
        return;
    }

    if (password !== confirm) {
        message.textContent = "Passwords do not match!";
        return;
    }

    let existing = accounts.find(
        account => account.username === username
    );

    if (existing) {
        message.textContent = "Username already exists!";
        return;
    }

    accounts.push({
        username: username,
        password: password
    });

    localStorage.setItem(
        "shoppingAccounts",
        JSON.stringify(accounts)
    );

    alert("Account created successfully!");

    document.getElementById("newUsername").value = "";
    document.getElementById("newPassword").value = "";
    document.getElementById("confirmPassword").value = "";

    message.textContent = "";

    showLogin();
}

// =====================================
// LOGIN ACCOUNT
// =====================================

function login() {
    let username = document.getElementById("loginUsername").value.trim();
    let password = document.getElementById("loginPassword").value;

    let account = accounts.find(
        acc => acc.username === username &&
               acc.password === password
    );

    if (account) {
        currentUser = username;

        localStorage.setItem("currentUser", username);

        cart = JSON.parse(
            localStorage.getItem("cart_" + username) || "[]"
        );

        document.getElementById("loginUsername").value = "";
        document.getElementById("loginPassword").value = "";
        document.getElementById("loginMessage").textContent = "";

        document.getElementById("loginSection").classList.add("hidden");
        document.getElementById("registerSection").classList.add("hidden");
        document.getElementById("shopSection").classList.remove("hidden");

        displayProducts();
        updateCart();
        displayOrders();

        showPage("home");

    } else {
        document.getElementById("loginMessage").textContent =
            "Invalid username or password!";
    }
}

// =====================================
// LOGOUT
// =====================================

function logout() {
    localStorage.removeItem("currentUser");

    currentUser = null;
    cart = [];

    showLogin();
}

// =====================================
// SHOW PAGES
// =====================================

function showPage(page) {

    const pages = [
        "homePage",
        "productsPage",
        "cartPage",
        "ordersPage"
    ];

    pages.forEach(pageId => {
        document.getElementById(pageId).classList.add("hidden");
    });

    let selectedPage = document.getElementById(page + "Page");

    if (selectedPage) {
        selectedPage.classList.remove("hidden");
    }

    if (page === "cart") {
        updateCart();
    }

    if (page === "orders") {
        displayOrders();
    }
}

// =====================================
// DISPLAY PRODUCTS
// =====================================

function displayProducts() {

    let productList = document.getElementById("productList");

    let searchInput = document.getElementById("searchInput");

    let search = searchInput
        ? searchInput.value.toLowerCase()
        : "";

    productList.innerHTML = "";

    let filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(search)
    );

    if (filteredProducts.length === 0) {
        productList.innerHTML = "<p>No products found!</p>";
        return;
    }

    productList.innerHTML = filteredProducts.map(product => `
        <div class="product-card">

            <img
                src="${product.image}"
                alt="${product.name}"
                onerror="this.src='https://placehold.co/300x250?text=No+Image'"
            >

            <h3>${product.name}</h3>

            <p>₱${product.price.toFixed(2)}</p>

            <button onclick="addToCart(${product.id})">
                ADD TO CART
            </button>

        </div>
    `).join("");
}

// =====================================
// ADD TO CART
// =====================================

function addToCart(id) {

    if (!currentUser) {
        alert("Please login first!");
        return;
    }

    let product = products.find(p => p.id === id);

    if (!product) return;

    let item = cart.find(p => p.id === id);

    if (item) {
        item.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }

    saveCart();
    updateCart();

    alert(product.name + " added to cart!");
}

// =====================================
// SAVE CART
// =====================================

function saveCart() {

    if (currentUser) {
        localStorage.setItem(
            "cart_" + currentUser,
            JSON.stringify(cart)
        );
    }
}

// =====================================
// UPDATE CART
// =====================================

function updateCart() {

    let cartItems = document.getElementById("cartItems");

    if (!cartItems) return;

    let total = 0;
    let count = 0;

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.innerHTML = "<p>Your shopping cart is empty!</p>";

    } else {

        cart.forEach(item => {

            total += item.price * item.quantity;
            count += item.quantity;

            cartItems.innerHTML += `
                <div class="cart-item">

                    <h3>${item.name}</h3>

                    <p>Price: ₱${item.price.toFixed(2)}</p>

                    <p>Quantity: ${item.quantity}</p>

                    <button onclick="changeQuantity(${item.id}, -1)">
                        -
                    </button>

                    <button onclick="changeQuantity(${item.id}, 1)">
                        +
                    </button>

                    <button onclick="removeItem(${item.id})">
                        Remove
                    </button>

                </div>
            `;
        });
    }

    document.getElementById("totalPrice").textContent =
        total.toFixed(2);

    document.getElementById("cartCount").textContent =
        count;
}

// =====================================
// CHANGE QUANTITY
// =====================================

function changeQuantity(id, amount) {

    let item = cart.find(p => p.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(p => p.id !== id);
    }

    saveCart();
    updateCart();
}

// =====================================
// REMOVE ITEM
// =====================================

function removeItem(id) {

    cart = cart.filter(p => p.id !== id);

    saveCart();
    updateCart();
}

// =====================================
// CHECKOUT
// =====================================

function checkout() {

    if (!currentUser) {
        alert("Please login first!");
        return;
    }

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    let orders = JSON.parse(
        localStorage.getItem("orders_" + currentUser) || "[]"
    );

    let newOrder = {

        items: cart.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),

        total: cart.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        ),

        date: new Date().toLocaleString(),

        status: "Order Placed"
    };

    orders.push(newOrder);

    localStorage.setItem(
        "orders_" + currentUser,
        JSON.stringify(orders)
    );

    // CLEAR SHOPPING CART

    cart = [];

    saveCart();

    updateCart();

    // DISPLAY ORDER HISTORY

    displayOrders();

    alert("Your order has been placed successfully!");

    showPage("orders");
}

// =====================================
// DISPLAY ORDER HISTORY
// =====================================

function displayOrders() {

    let orderHistory = document.getElementById("orderHistory");

    if (!orderHistory || !currentUser) return;

    let orders = JSON.parse(
        localStorage.getItem("orders_" + currentUser) || "[]"
    );

    orderHistory.innerHTML = "";

    if (orders.length === 0) {

        orderHistory.innerHTML = "<p>You have no orders yet.</p>";

        return;
    }

    orders.slice().reverse().forEach((order, index) => {

        let orderNumber = orders.length - index;

        orderHistory.innerHTML += `

            <div class="order-card">

                <h3>Order #${orderNumber}</h3>

                <p>Date: ${order.date}</p>

                <p>Status: ${order.status}</p>

                <h4>Ordered Products:</h4>

                ${order.items.map(item => `

                    <p>
                        ${item.name}
                        - ₱${item.price.toFixed(2)}
                        x ${item.quantity}
                    </p>

                `).join("")}

                <h3>Total: ₱${order.total.toFixed(2)}</h3>

            </div>

            <hr>

        `;
    });
}

// =====================================
// SEARCH PRODUCTS
// =====================================

function searchProducts() {
    displayProducts();
}

// =====================================
// CHECK LOGIN STATUS
// =====================================

window.onload = function() {

    if (currentUser) {

        cart = JSON.parse(
            localStorage.getItem("cart_" + currentUser) || "[]"
        );

        document.getElementById("loginSection").classList.add("hidden");
        document.getElementById("registerSection").classList.add("hidden");
        document.getElementById("shopSection").classList.remove("hidden");

        displayProducts();
        updateCart();
        displayOrders();

        showPage("home");

    } else {

        showLogin();

    }
};
