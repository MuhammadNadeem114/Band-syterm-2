class PaymentProcessor {
    constructor() {
        // Initialize stripe as null - will be set after fetching config
        this.stripe = null;
        
        // Initialize on DOM load
        document.addEventListener('DOMContentLoaded', () => {
            this.init();
        });
    }

    async init() {
        try {
            console.log('🔎 Initializing PaymentProcessor...');

            // Try to get Stripe publishable key from server (if available)
            let config = null;
            try {
                config = await this.getStripeConfig();
                console.log('📡 Fetched config from /api/config:', config);
            } catch (err) {
                console.warn('⚠️ Could not fetch /api/config:', err.message || err);
            }

            // Fallback to meta tag if server config is not available
            const metaKey = document.querySelector('meta[name="stripe-publishable-key"]')?.content;
            const publishableKey = (config && config.publishableKey) ? config.publishableKey : metaKey;

            if (!publishableKey || publishableKey.includes('YOUR_PUBLISHABLE_KEY')) {
                throw new Error('Stripe publishable key not configured. Add a valid publishable key to a server config or the meta tag.');
            }

            if (typeof Stripe === 'undefined') {
                throw new Error('Stripe.js not loaded. Ensure <script src="https://js.stripe.com/v3/"></script> is present.');
            }

            // Initialize Stripe with the key
            console.log('🔐 Initializing Stripe with publishable key (first 8 chars):', publishableKey.substring(0,8));
            this.stripe = Stripe(publishableKey);
            
            // Now initialize everything else
            this.initializeElements();
            this.setupEventListeners();
            this.updateCurrencyDisplay();
            
            console.log('✅ Payment processor initialized');
            
        } catch (error) {
            console.error('❌ Failed to initialize:', error);
            this.showError('Payment system is unavailable. Please refresh the page.');
        }
    }

    async getStripeConfig() {
        try {
            const response = await fetch('/api/config');

            if (!response.ok) {
                const text = await response.text().catch(() => '');
                throw new Error('Failed to fetch Stripe config: ' + (text || response.status));
            }

            const config = await response.json();
            return config;
        } catch (error) {
            console.error('Error fetching Stripe config:', error);
            throw error;
        }
    }

    initializeElements() {
        // Initialize DOM elements
        this.amountInput = document.getElementById('amount');
        this.currencySelect = document.getElementById('currency');
        this.currencyDisplay = document.getElementById('currency-display');
        this.payButton = document.getElementById('pay-button');
        this.buttonAmount = document.getElementById('button-amount');
        this.processingState = document.getElementById('processing-state');
        this.resultArea = document.getElementById('result-area');
        this.successCard = document.getElementById('success-card');
        this.errorCard = document.getElementById('error-card');
        this.transactionId = document.getElementById('transaction-id');
        this.transactionAmount = document.getElementById('transaction-amount');
        this.errorMessage = document.getElementById('error-message');
        this.cardErrors = document.getElementById('card-errors');
        
        // Initialize Stripe Elements
        this.setupStripeElements();
    }

    setupStripeElements() {
        if (!this.stripe) {
            console.error('❌ Stripe not initialized');
            return;
        }
        
        try {
            console.log('🔧 Starting Stripe card setup...');
            
            // Create elements
            this.elements = this.stripe.elements();
            console.log('✅ Elements instance created');
            
            // Get container
            const container = document.getElementById('card-element');
            if (!container) {
                console.error('❌ Card container not found');
                return;
            }
            console.log('✅ Card container found');
            // Make container focusable/clickable for keyboard users
            try { container.setAttribute('tabindex', '0'); } catch (e) {}
            
            // Create card
            const style = {
                base: {
                    color: '#1f2937',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '16px',
                    '::placeholder': { color: '#d1d5db' }
                },
                invalid: {
                    color: '#ef4444',
                    iconColor: '#ef4444'
                }
            };
            
            // Create the card element (use a single card element containing number/expiry/cvc)
            this.cardElement = this.elements.create('card', { style });
            console.log('✅ Card element created');

            // Mount the element into the container selector
            try {
                this.cardElement.mount('#card-element');
                console.log('✅ Card element mounted - READY FOR INPUT');
                // Try to focus the element so typing works immediately
                try {
                    if (this.cardElement && typeof this.cardElement.focus === 'function') {
                        this.cardElement.focus();
                        console.log('🔦 Card element focused programmatically');
                    }
                } catch (focusErr) {
                    console.warn('⚠️ Could not focus card element:', focusErr);
                }
            } catch (mountErr) {
                console.error('❌ Failed to mount card element:', mountErr);
                this.showError('Unable to render card input. See console for details.');
                return;
            }
            
            // Listen for changes
            this.cardElement.addEventListener('change', (event) => {
                console.log('🔄 Card changed:', {
                    complete: event.complete,
                    brand: event.brand || 'unknown',
                    error: event.error?.message || 'none'
                });
                this.handleCardValidation(event);
            });
            
        } catch (error) {
            console.error('❌ Stripe error during setup:', error);
            this.showError('Card setup failed. Check console for details.');
        }
    }

    setupEventListeners() {
        // Amount input
        this.amountInput.addEventListener('input', (e) => {
            this.formatAmountInput(e);
            this.updatePayButton();
        });

        // Currency change
        this.currencySelect.addEventListener('change', () => {
            this.updateCurrencyDisplay();
            this.updatePayButton();
        });

        // Payment method buttons
        document.querySelectorAll('.payment-method').forEach(button => {
            button.addEventListener('click', (e) => {
                this.selectPaymentMethod(e.target.closest('.payment-method'));
            });
        });

        // Pay button
        this.payButton.addEventListener('click', () => this.handlePayment());

        // New payment button
        document.getElementById('new-payment').addEventListener('click', () => {
            this.resetPaymentForm();
        });

        // Retry button
        document.getElementById('retry-payment').addEventListener('click', () => {
            this.resetPaymentForm();
        });
    }

    formatAmountInput(e) {
        let value = e.target.value;
        
        // Remove non-numeric characters except decimal point
        value = value.replace(/[^\d.]/g, '');
        
        // Ensure only one decimal point
        const parts = value.split('.');
        if (parts.length > 2) {
            value = parts[0] + '.' + parts.slice(1).join('');
        }
        
        // Limit to 2 decimal places
        if (parts.length === 2 && parts[1].length > 2) {
            value = parts[0] + '.' + parts[1].substring(0, 2);
        }
        
        e.target.value = value;
        this.updatePayButton();
    }

    updateCurrencyDisplay() {
        const currency = this.currencySelect.value;
        const symbols = {
            usd: '$',
            eur: '€',
            gbp: '£',
            aud: 'A$',
            cad: 'C$'
        };
        this.currencyDisplay.textContent = symbols[currency] || '$';
        this.updateAmountDisplay();
    }

    updateAmountDisplay() {
        const amount = parseFloat(this.amountInput.value) || 0;
        this.buttonAmount.textContent = `${this.currencyDisplay.textContent}${amount.toFixed(2)}`;
    }

    updatePayButton() {
        const amount = parseFloat(this.amountInput.value) || 0;
        const minAmount = 0.50;
        
        this.payButton.disabled = !(amount >= minAmount);
        this.updateAmountDisplay();
    }

    selectPaymentMethod(button) {
        // Update active state
        document.querySelectorAll('.payment-method').forEach(btn => {
            btn.classList.remove('active');
        });
        button.classList.add('active');
    }

    handleCardValidation(event) {
        if (event.error) {
            this.cardErrors.textContent = event.error.message;
            this.cardErrors.style.display = 'block';
        } else {
            this.cardErrors.textContent = '';
            this.cardErrors.style.display = 'none';
        }
    }

    async handlePayment() {
        const amount = parseFloat(this.amountInput.value);
        const currency = this.currencySelect.value;
        const minAmount = 0.50;
        
        // Validate amount
        if (isNaN(amount) || amount < minAmount) {
            this.showError(`Please enter a valid amount (minimum $${minAmount})`);
            return;
        }
        
        // Convert to cents
        const amountInCents = Math.round(amount * 100);
        
        // Show processing
        this.showProcessing();
        
        try {
            // 1. Create payment intent
            const paymentIntent = await this.createPaymentIntent(amountInCents, currency);
            
            // 2. Confirm payment
            const result = await this.stripe.confirmCardPayment(
                paymentIntent.client_secret,
                {
                    payment_method: {
                        card: this.cardElement
                    }
                }
            );
            
            // 3. Handle result
            if (result.error) {
                throw new Error(result.error.message);
            } else if (result.paymentIntent.status === 'succeeded') {
                this.showSuccess(result.paymentIntent);
            } else {
                throw new Error('Payment processing failed');
            }
        } catch (error) {
            console.error('Payment error:', error);
            this.showError(error.message || 'Payment failed. Please try again.');
        }
    }

    async createPaymentIntent(amount, currency) {
        const response = await fetch('/api/create-payment-intent', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                amount: amount,
                currency: currency
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to create payment');
        }
        
        return await response.json();
    }

    showProcessing() {
        this.payButton.disabled = true;
        this.processingState.classList.add('active');
        this.resultArea.classList.add('hidden');
    }

    showSuccess(paymentIntent) {
        this.processingState.classList.remove('active');
        this.resultArea.classList.remove('hidden');
        this.successCard.classList.remove('hidden');
        this.errorCard.classList.add('hidden');
        
        // Display transaction details
        this.transactionId.textContent = paymentIntent.id.substring(0, 8) + '...';
        this.transactionAmount.textContent = 
            `${(paymentIntent.amount / 100).toFixed(2)} ${paymentIntent.currency.toUpperCase()}`;
        
        // Hide payment form
        document.querySelector('.payment-card').classList.add('hidden');
    }

    showError(message) {
        this.processingState.classList.remove('active');
        this.resultArea.classList.remove('hidden');
        this.successCard.classList.add('hidden');
        this.errorCard.classList.remove('hidden');
        this.errorMessage.textContent = message;
        this.payButton.disabled = false;
    }

    resetPaymentForm() {
        // Reset form
        this.amountInput.value = '';
        this.currencySelect.value = 'usd';
        if (this.cardElement) {
            this.cardElement.clear();
        }
        
        // Reset UI
        this.resultArea.classList.add('hidden');
        document.querySelector('.payment-card').classList.remove('hidden');
        this.processingState.classList.remove('active');
        this.cardErrors.textContent = '';
        this.cardErrors.style.display = 'none';
        
        // Reset payment method
        const cardButton = document.querySelector('.payment-method[data-method="card"]');
        if (cardButton) {
            this.selectPaymentMethod(cardButton);
        }
        
        // Update displays
        this.updateCurrencyDisplay();
        this.updatePayButton();
        
        // Focus on amount
        this.amountInput.focus();
    }
}

// Initialize the payment processor
const paymentProcessor = new PaymentProcessor();