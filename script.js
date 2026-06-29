const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwSj6ZmnpQLsublQVA5YqtDrbTS2qntgih2HDM8k4xKlBltjdHCOHOWbO-iHpwwoiud/exec";
let currentUser = null;
let currentCategory = 'all';
let cart = [];
const inventory = [
    { id: 1, name: 'Blue Ink Pens (Box)', category: 'supplies', stock: 15, icon: '🖊️', price: 180.00 },
    { id: 2, name: 'Legal Pads (3-Pack)', category: 'supplies', stock: 20, icon: '🗒️', price: 250.00 },
    { id: 3, name: 'Sticky Notes', category: 'supplies', stock: 45, icon: '📝', price: 65.00 },
    { id: 4, name: 'Stapler', category: 'equipment', stock: 5, icon: '🖇️', price: 220.00 },
    { id: 5, name: 'USB-C Cable', category: 'electronics', stock: 12, icon: '🔌', price: 350.00 },
    { id: 6, name: 'Wireless Mouse', category: 'electronics', stock: 3, icon: '🖱️', price: 850.00 },
    { id: 7, name: 'Granola Bar', category: 'snacks', stock: 30, icon: '🍫', price: 45.00 },
    { id: 8, name: 'Bottled Water', category: 'snacks', stock: 25, icon: '💧', price: 25.00 },
];

const categories = [
    { id: 'all', name: 'All Supplies' },
    { id: 'supplies', name: 'Office Supplies' },
    { id: 'equipment', name: 'Desk Equipment' },
    { id: 'electronics', name: 'Electronics' },
    { id: 'snacks', name: 'Snacks & Drinks' }
];
const loginScreen = document.getElementById('login-screen');
const kioskScreen = document.getElementById('kiosk-screen');
const userIdInput = document.getElementById('user-id-input');
const loginBtn = document.getElementById('login-btn');
const loginError = document.getElementById('login-error');
const displayUserId = document.getElementById('display-user-id');
const logoutBtn = document.getElementById('logout-btn');
const categoryList = document.getElementById('category-list');
const currentCategoryTitle = document.getElementById('current-category-title');
const productGrid = document.getElementById('product-grid');
const cartItemsContainer = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const cartTotalQty = document.getElementById('cart-total-qty');
const cartTotalPrice = document.getElementById('cart-total-price');
const checkoutBtn = document.getElementById('checkout-btn');
const checkoutStatus = document.getElementById('checkout-status');
const handleLogin = function () {
    const userId = userIdInput.value.trim();
    if (userId.length < 3) {
        loginError.style.display = 'block';
        return;
    }
    currentUser = userId;
    displayUserId.textContent = currentUser;
    loginError.style.display = 'none';

    loginScreen.classList.remove('active');
    kioskScreen.classList.add('active');
    renderCategories();
    renderProducts();
};
const handleLogout = function () {
    currentUser = null;
    cart = [];
    userIdInput.value = '';

    updateCartUI();

    kioskScreen.classList.remove('active');
    loginScreen.classList.add('active');
};
const renderCategories = function () {
    categoryList.innerHTML = '';

    categories.forEach(function (cat) {
        const li = document.createElement('li');
        li.className = `category-item ${cat.id === currentCategory ? 'active' : ''}`;
        li.textContent = cat.name;
        li.addEventListener('click', function () {
            currentCategory = cat.id;
            currentCategoryTitle.textContent = cat.name;
            renderCategories();
            renderProducts();
        });

        categoryList.appendChild(li);
    });
};
const renderProducts = function () {
    productGrid.innerHTML = '';
    const filteredInventory = inventory.filter(function (item) {
        if (currentCategory === 'all') return true;
        return item.category === currentCategory;
    });
    filteredInventory.forEach(function (item) {
        const cartItem = cart.find(function (c) { return c.id === item.id; });
        const inCartQty = cartItem ? cartItem.quantity : 0;
        const availableStock = item.stock - inCartQty;

        const card = document.createElement('div');
        card.className = `product-card ${availableStock <= 0 ? 'out-of-stock' : ''}`;

        card.innerHTML = `
            <div class="product-icon">${item.icon}</div>
            <div class="product-name">${item.name}</div>
            <div class="product-price">₱${item.price.toFixed(2)}</div>
            <div class="product-stock">${availableStock > 0 ? availableStock + ' available' : 'Out of Stock'}</div>
        `;

        if (availableStock > 0) {
            card.addEventListener('click', function () { addToCart(item); });
        }

        productGrid.appendChild(card);
    });
};
const addToCart = function (product) {
    const existingItem = cart.find(function (item) { return item.id === product.id; });

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCartUI();
    renderProducts();
};
const removeFromCart = function (productId) {
    cart = cart.filter(function (item) { return item.id !== productId; });
    updateCartUI();
    renderProducts();
};
const updateCartUI = function () {
    cartItemsContainer.innerHTML = '';
    const totalItems = cart.reduce(function (total, item) { return total + item.quantity; }, 0);
    const totalPrice = cart.reduce(function (total, item) { return total + (item.price * item.quantity); }, 0);

    cartCount.textContent = totalItems;
    cartTotalQty.textContent = totalItems;
    if (cartTotalPrice) cartTotalPrice.textContent = `₱${totalPrice.toFixed(2)}`;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="empty-cart-msg">No items selected</div>';
        checkoutBtn.disabled = true;
        return;
    }

    checkoutBtn.disabled = false;

    cart.forEach(function (item) {
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div class="cart-item-info">
                <span class="cart-item-name">${item.name}</span>
                <span class="cart-item-qty">Qty: ${item.quantity}</span>
            </div>
            <div class="cart-item-price">₱${(item.price * item.quantity).toFixed(2)}</div>
            <button class="remove-btn">Remove</button>
        `;
        div.querySelector('.remove-btn').addEventListener('click', function () { removeFromCart(item.id); });
        cartItemsContainer.appendChild(div);
    });
};
const processCheckout = async function () {
    if (cart.length === 0) return;

    checkoutBtn.disabled = true;
    checkoutBtn.textContent = "Processing...";
    checkoutStatus.textContent = "";
    const itemString = cart.map(function (item) { return `${item.quantity}x ${item.name} [${item.category}] - ₱${(item.price * item.quantity).toFixed(2)}`; }).join(', ');
    const totalQty = cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);
    const totalPrice = cart.reduce(function (sum, item) { return sum + (item.price * item.quantity); }, 0);
    const formData = new URLSearchParams();
    formData.append('userId', currentUser);
    formData.append('items', itemString);
    formData.append('totalQty', totalQty);
    formData.append('totalPrice', totalPrice.toFixed(2));


    try {
        const response = await fetch(APPS_SCRIPT_URL, {
            method: 'POST',
            body: formData,
        });
        const resultText = await response.text();

        if (resultText === 'Success') {
            cart.forEach(function (cartItem) {
                const inventoryItem = inventory.find(function (i) { return i.id === cartItem.id; });
                if (inventoryItem) {
                    inventoryItem.stock -= cartItem.quantity;
                }
            });

            checkoutStatus.className = 'status-success';
            checkoutStatus.textContent = "Transaction Logged Successfully!";
            cart = [];
            updateCartUI();
            renderProducts();

            setTimeout(function () { checkoutStatus.textContent = ""; }, 3000);
        } else {
            throw new Error("Server returned an error");
        }

    } catch (error) {
        console.error("Checkout Error:", error);
        checkoutStatus.className = 'status-error';
        checkoutStatus.textContent = "Failed to connect to Google Sheets.";
    } finally {
        checkoutBtn.disabled = false;
        checkoutBtn.textContent = "Complete Transaction";
    }
};
loginBtn.addEventListener('click', handleLogin);
userIdInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') handleLogin();
});
logoutBtn.addEventListener('click', handleLogout);
checkoutBtn.addEventListener('click', processCheckout);
