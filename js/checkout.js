// Apple E-Commerce - Checkout System

class CheckoutManager {
    constructor() {
        this.cart = new ShoppingCart();
        this.initializeCheckout();
        this.bindEvents();
    }

    initializeCheckout() {
        this.renderOrderSummary();
        this.setupFormValidation();
    }

    renderOrderSummary() {
        const orderSummary = document.querySelector('.order-summary');
        if (!orderSummary) return;

        const items = this.cart.items;
        const total = this.cart.getTotal();
        const tax = total * 0.08; // 8% tax
        const shipping = total > 100 ? 0 : 9.99; // Free shipping over $100
        const finalTotal = total + tax + shipping;

        orderSummary.innerHTML = `
            <h3>Order Summary</h3>
            <div class="order-items">
                ${items.map(item => `
                    <div class="order-item">
                        <span>${item.name} × ${item.quantity}</span>
                        <span>$${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                `).join('')}
            </div>
            <div class="order-totals">
                <div class="order-line">
                    <span>Subtotal:</span>
                    <span>$${total.toFixed(2)}</span>
                </div>
                <div class="order-line">
                    <span>Tax:</span>
                    <span>$${tax.toFixed(2)}</span>
                </div>
                <div class="order-line">
                    <span>Shipping:</span>
                    <span>${shipping === 0 ? 'Free' : '$' + shipping.toFixed(2)}</span>
                </div>
                <div class="order-line total">
                    <span><strong>Total:</strong></span>
                    <span><strong>$${finalTotal.toFixed(2)}</strong></span>
                </div>
            </div>
        `;
    }

    setupFormValidation() {
        const form = document.querySelector('.checkout-form form');
        if (!form) return;

        // Real-time validation
        const inputs = form.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });

        // Credit card formatting
        const cardNumber = document.getElementById('cardNumber');
        if (cardNumber) {
            cardNumber.addEventListener('input', this.formatCardNumber);
        }

        const expiryDate = document.getElementById('expiryDate');
        if (expiryDate) {
            expiryDate.addEventListener('input', this.formatExpiryDate);
        }
    }

    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        // Remove existing error
        this.clearFieldError(field);

        switch (field.type) {
            case 'email':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid email address';
                }
                break;

            case 'tel':
                const phoneRegex = /^\(\d{3}\) \d{3}-\d{4}$/;
                if (!phoneRegex.test(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid phone number';
                }
                break;

            default:
                if (field.hasAttribute('required') && !value) {
                    isValid = false;
                    errorMessage = 'This field is required';
                }
                break;
        }

        // Special validation for specific fields
        if (field.id === 'cardNumber') {
            const cardRegex = /^\d{4} \d{4} \d{4} \d{4}$/;
            if (!cardRegex.test(value)) {
                isValid = false;
                errorMessage = 'Please enter a valid card number';
            }
        }

        if (field.id === 'expiryDate') {
            const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
            if (!expiryRegex.test(value)) {
                isValid = false;
                errorMessage = 'Please enter a valid expiry date (MM/YY)';
            } else {
                // Check if date is not in the past
                const [month, year] = value.split('/');
                const expiry = new Date(2000 + parseInt(year), parseInt(month) - 1);
                const now = new Date();
                if (expiry < now) {
                    isValid = false;
                    errorMessage = 'Card has expired';
                }
            }
        }

        if (field.id === 'cvv') {
            const cvvRegex = /^\d{3,4}$/;
            if (!cvvRegex.test(value)) {
                isValid = false;
                errorMessage = 'Please enter a valid CVV';
            }
        }

        if (field.id === 'zipCode') {
            const zipRegex = /^\d{5}(-\d{4})?$/;
            if (!zipRegex.test(value)) {
                isValid = false;
                errorMessage = 'Please enter a valid ZIP code';
            }
        }

        if (!isValid) {
            this.showFieldError(field, errorMessage);
        }

        return isValid;
    }

    showFieldError(field, message) {
        field.classList.add('error');
        
        let errorElement = field.parentNode.querySelector('.field-error');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'field-error';
            field.parentNode.appendChild(errorElement);
        }
        
        errorElement.textContent = message;
    }

    clearFieldError(field) {
        field.classList.remove('error');
        const errorElement = field.parentNode.querySelector('.field-error');
        if (errorElement) {
            errorElement.remove();
        }
    }

    formatCardNumber(e) {
        let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
        let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
        if (formattedValue.length > 19) formattedValue = formattedValue.substr(0, 19);
        e.target.value = formattedValue;
    }

    formatExpiryDate(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        e.target.value = value;
    }

    formatPhoneNumber(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 6) {
            value = `(${value.substring(0, 3)}) ${value.substring(3, 6)}-${value.substring(6, 10)}`;
        } else if (value.length >= 3) {
            value = `(${value.substring(0, 3)}) ${value.substring(3)}`;
        }
        e.target.value = value;
    }

    validateForm() {
        const form = document.querySelector('.checkout-form form');
        const inputs = form.querySelectorAll('input[required], select[required]');
        let isValid = true;

        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });

        return isValid;
    }

    processOrder(formData) {
        // Simulate order processing
        return new Promise((resolve) => {
            setTimeout(() => {
                // Generate order number
                const orderNumber = 'APL' + Date.now().toString().slice(-6);
                resolve({ success: true, orderNumber });
            }, 2000);
        });
    }

    showOrderConfirmation(orderNumber) {
        const checkoutContainer = document.querySelector('.checkout-container');
        checkoutContainer.innerHTML = `
            <div class="order-confirmation">
                <div style="text-align: center; padding: 50px;">
                    <div style="font-size: 4rem; margin-bottom: 20px;">✅</div>
                    <h1>Order Confirmed!</h1>
                    <p style="font-size: 1.2rem; color: var(--medium-gray); margin: 20px 0;">
                        Thank you for your purchase. Your order has been confirmed.
                    </p>
                    <div style="background: var(--light-gray); padding: 20px; border-radius: var(--border-radius); margin: 30px 0;">
                        <strong>Order Number: ${orderNumber}</strong>
                    </div>
                    <p style="color: var(--medium-gray); margin-bottom: 30px;">
                        You will receive a confirmation email shortly with tracking information.
                    </p>
                    <a href="index.html" class="cta-button">Continue Shopping</a>
                </div>
            </div>
        `;

        // Clear cart
        this.cart.clearCart();
    }

    bindEvents() {
        const form = document.querySelector('.checkout-form form');
        if (!form) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            if (!this.validateForm()) {
                this.showError('Please correct the errors above');
                return;
            }

            if (this.cart.items.length === 0) {
                this.showError('Your cart is empty');
                return;
            }

            // Show loading state
            const submitButton = form.querySelector('button[type="submit"]');
            const originalText = submitButton.textContent;
            submitButton.textContent = 'Processing...';
            submitButton.disabled = true;

            try {
                const formData = new FormData(form);
                const result = await this.processOrder(formData);

                if (result.success) {
                    this.showOrderConfirmation(result.orderNumber);
                } else {
                    this.showError('There was an error processing your order. Please try again.');
                }
            } catch (error) {
                this.showError('There was an error processing your order. Please try again.');
            } finally {
                submitButton.textContent = originalText;
                submitButton.disabled = false;
            }
        });

        // Phone number formatting
        const phoneInput = document.getElementById('phone');
        if (phoneInput) {
            phoneInput.addEventListener('input', this.formatPhoneNumber);
        }
    }

    showError(message) {
        // Remove existing error
        const existingError = document.querySelector('.checkout-error');
        if (existingError) {
            existingError.remove();
        }

        // Create new error
        const error = document.createElement('div');
        error.className = 'checkout-error error-message';
        error.textContent = message;
        
        const form = document.querySelector('.checkout-form');
        form.insertBefore(error, form.firstChild);

        // Scroll to error
        error.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// Initialize checkout when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.checkout-form')) {
        new CheckoutManager();
    }
});

// Add CSS for form validation
const style = document.createElement('style');
style.textContent = `
    .form-group input.error,
    .form-group select.error {
        border-color: #FF3B30;
        box-shadow: 0 0 0 3px rgba(255, 59, 48, 0.1);
    }

    .field-error {
        color: #FF3B30;
        font-size: 14px;
        margin-top: 5px;
    }

    .order-summary {
        background: var(--light-gray);
        padding: 30px;
        border-radius: var(--border-radius);
        margin-bottom: 30px;
    }

    .order-summary h3 {
        margin-bottom: 20px;
        color: var(--text-color);
    }

    .order-item {
        display: flex;
        justify-content: space-between;
        margin-bottom: 10px;
        padding-bottom: 10px;
        border-bottom: 1px solid rgba(0, 0, 0, 0.1);
    }

    .order-totals {
        margin-top: 20px;
        padding-top: 20px;
        border-top: 2px solid rgba(0, 0, 0, 0.1);
    }

    .order-line {
        display: flex;
        justify-content: space-between;
        margin-bottom: 10px;
    }

    .order-line.total {
        font-size: 1.2rem;
        margin-top: 15px;
        padding-top: 15px;
        border-top: 1px solid rgba(0, 0, 0, 0.2);
    }

    .order-confirmation {
        text-align: center;
        padding: 50px 20px;
    }
`;
document.head.appendChild(style);