// Apple E-Commerce - Cart Management System

class ShoppingCart {
    constructor() {
        this.items = this.loadCart();
        this.updateCartDisplay();
        this.bindEvents();
    }

    // Load cart from localStorage
    loadCart() {
        const savedCart = localStorage.getItem('appleCart');
        return savedCart ? JSON.parse(savedCart) : [];
    }

    // Save cart to localStorage
    saveCart() {
        localStorage.setItem('appleCart', JSON.stringify(this.items));
    }

    // Add item to cart
    addItem(product) {
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push({
                ...product,
                quantity: 1
            });
        }
        
        this.saveCart();
        this.updateCartDisplay();
        this.showNotification(`${product.name} added to cart!`);
    }

    // Remove item from cart
    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartDisplay();
        this.renderCartPage();
    }

    // Update item quantity
    updateQuantity(productId, newQuantity) {
        if (newQuantity <= 0) {
            this.removeItem(productId);
            return;
        }

        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity = newQuantity;
            this.saveCart();
            this.updateCartDisplay();
            this.renderCartPage();
        }
    }

    // Get cart total
    getTotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    // Get total items count
    getTotalItems() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    // Update cart display in header
    updateCartDisplay() {
        const cartCount = document.querySelector('.cart-count');
        const totalItems = this.getTotalItems();
        
        if (cartCount) {
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    }

    // Show notification
    showNotification(message) {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create new notification
        const notification = document.createElement('div');
        notification.className = 'notification success-message';
        notification.textContent = message;
        notification.style.position = 'fixed';
        notification.style.top = '80px';
        notification.style.right = '20px';
        notification.style.zIndex = '1001';
        notification.style.minWidth = '250px';
        
        document.body.appendChild(notification);

        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // Render cart page
    renderCartPage() {
        const cartContainer = document.querySelector('.cart-items');
        const cartSummary = document.querySelector('.cart-summary');
        
        if (!cartContainer) return;

        if (this.items.length === 0) {
            cartContainer.innerHTML = `
                <div style="text-align: center; padding: 50px;">
                    <h2>Your cart is empty</h2>
                    <p style="color: var(--medium-gray); margin: 20px 0;">Add some amazing Apple products to get started!</p>
                    <a href="products.html" class="cta-button">Shop Now</a>
                </div>
            `;
            if (cartSummary) cartSummary.style.display = 'none';
            return;
        }

        cartContainer.innerHTML = this.items.map(item => `
            <div class="cart-item">
                <div class="cart-item-image">${item.emoji}</div>
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="cart.updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
                        <span style="margin: 0 10px; font-weight: 600;">${item.quantity}</span>
                        <button class="quantity-btn" onclick="cart.updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
                    </div>
                </div>
                <button class="remove-item" onclick="cart.removeItem('${item.id}')">Remove</button>
            </div>
        `).join('');

        if (cartSummary) {
            cartSummary.style.display = 'block';
            cartSummary.innerHTML = `
                <div class="cart-total">
                    Total: $${this.getTotal().toFixed(2)}
                </div>
                <a href="checkout.html" class="cta-button" style="width: 100%; text-align: center;">Proceed to Checkout</a>
            `;
        }
    }

    // Bind events
    bindEvents() {
        // Add to cart buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('add-to-cart')) {
                const productCard = e.target.closest('.product-card');
                if (productCard) {
                    const product = {
                        id: productCard.dataset.id,
                        name: productCard.querySelector('.product-title').textContent,
                        price: parseFloat(productCard.querySelector('.product-price').textContent.replace('$', '')),
                        emoji: productCard.querySelector('.product-image').textContent
                    };
                    this.addItem(product);
                }
            }
        });

        // Cart icon click
        const cartIcon = document.querySelector('.cart-icon');
        if (cartIcon) {
            cartIcon.addEventListener('click', () => {
                window.location.href = 'cart.html';
            });
        }
    }

    // Clear cart
    clearCart() {
        this.items = [];
        this.saveCart();
        this.updateCartDisplay();
        this.renderCartPage();
    }
}

// Initialize cart
const cart = new ShoppingCart();

// Product data
const products = {
    airpods: [
        {
            id: 'airpods-pro-2',
            name: 'AirPods Pro (2nd generation)',
            price: 249.00,
            description: 'Active Noise Cancellation, Transparency mode, Spatial Audio',
            emoji: '🎧'
        },
        {
            id: 'airpods-3',
            name: 'AirPods (3rd generation)',
            price: 179.00,
            description: 'Spatial Audio, sweat and water resistant',
            emoji: '🎧'
        },
        {
            id: 'airpods-max',
            name: 'AirPods Max',
            price: 549.00,
            description: 'Over-ear headphones with Active Noise Cancellation',
            emoji: '🎧'
        }
    ],
    iphones: [
        {
            id: 'iphone-15-pro',
            name: 'iPhone 15 Pro',
            price: 999.00,
            description: 'Titanium design, A17 Pro chip, Pro camera system',
            emoji: '📱'
        },
        {
            id: 'iphone-15',
            name: 'iPhone 15',
            price: 799.00,
            description: 'Dynamic Island, 48MP Main camera, USB-C',
            emoji: '📱'
        },
        {
            id: 'iphone-14',
            name: 'iPhone 14',
            price: 699.00,
            description: 'Advanced dual-camera system, Crash Detection',
            emoji: '📱'
        }
    ]
};

// Render products on page load
document.addEventListener('DOMContentLoaded', () => {
    const productsGrid = document.querySelector('.products-grid');
    const pageType = document.body.dataset.page;
    
    if (productsGrid && pageType) {
        let productsToShow = [];
        
        if (pageType === 'home') {
            // Show featured products on homepage
            productsToShow = [...products.airpods.slice(0, 2), ...products.iphones.slice(0, 2)];
        } else if (pageType === 'airpods') {
            productsToShow = products.airpods;
        } else if (pageType === 'iphones') {
            productsToShow = products.iphones;
        } else if (pageType === 'products') {
            productsToShow = [...products.airpods, ...products.iphones];
        }
        
        productsGrid.innerHTML = productsToShow.map(product => `
            <div class="product-card fade-in-up" data-id="${product.id}">
                <div class="product-image">${product.emoji}</div>
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <button class="add-to-cart">Add to Cart</button>
            </div>
        `).join('');
    }
    
    // Render cart page if we're on cart page
    if (document.querySelector('.cart-items')) {
        cart.renderCartPage();
    }
});