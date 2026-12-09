class CartManager {
    constructor() {
        this.API_BASE = 'http://localhost:8080/api/v1';
        this.cartItems = [];
        this.init();
    }

    async init() {
        // Hide loading overlay on page load (fixes back button issue)
        this.hideLoading();
        await this.fetchCartItems();
    }

    async fetchCartItems() {
        const loadingState = document.getElementById('loadingState');
        const mainContent = document.getElementById('mainContent');

        try {
            const token = sessionStorage.getItem('userToken');

            if (!token) {
                this.showError('No authentication token found');
                return;
            }

            const response = await fetch(`${this.API_BASE}/cart/get-cart-added-books-by-user`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch cart items');
            }

            const data = await response.json();
            console.log('Cart data:', data);

            this.cartItems = data.cart || [];

            // Hide loading, show main content
            loadingState.style.display = 'none';
            mainContent.style.display = 'block';

            this.renderCart();

        } catch (error) {
            console.error('Error fetching cart:', error);
            loadingState.style.display = 'none';
            mainContent.style.display = 'block';
            this.showEmptyCart();

            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Failed to load cart items');
            }
        }
    }

    renderCart() {
        const emptyCart = document.getElementById('emptyCart');
        const cartContent = document.getElementById('cartContent');

        if (!this.cartItems || this.cartItems.length === 0) {
            this.showEmptyCart();
            return;
        }

        emptyCart.style.display = 'none';
        cartContent.style.display = 'grid';

        this.updateItemCount();
        this.renderCartItems();
        this.updateSummary();
    }

    showEmptyCart() {
        const emptyCart = document.getElementById('emptyCart');
        const cartContent = document.getElementById('cartContent');
        const itemCount = document.getElementById('itemCount');

        emptyCart.style.display = 'flex';
        cartContent.style.display = 'none';
        itemCount.textContent = '';
    }

    updateItemCount() {
        const itemCount = document.getElementById('itemCount');
        const totalItems = this.getTotalItems();
        itemCount.textContent = `(${totalItems} ${totalItems === 1 ? 'item' : 'items'})`;
    }

    getTotalItems() {
        return this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
    }

    getTotalAmount() {
        return this.cartItems.reduce((sum, item) => {
            const price = item.booksDto.price || 0;
            return sum + (price * item.quantity);
        }, 0);
    }

    renderCartItems() {
        const cartItemsContainer = document.getElementById('cartItems');
        cartItemsContainer.innerHTML = '';

        this.cartItems.forEach((item, index) => {
            const itemElement = this.createCartItemElement(item, index);
            cartItemsContainer.appendChild(itemElement);
        });
    }

    createCartItemElement(item, index) {
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.style.animationDelay = `${index * 0.1}s`;

        const book = item.booksDto;
        const totalPrice = (book.price * item.quantity).toFixed(2);

        // Format published date
        const publishedDate = new Date(book.published).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        // Create image source from base64
        const cover = book.base64CoverBookImage || '';
        const imgSrc = !cover || cover.startsWith('data:') ? cover : `data:image/jpeg;base64,${cover}`;

        const esc = value => String(value ?? '').replace(/[&<>"']/g,
            c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[c]);

        div.innerHTML = `
            <div class="book-card">
                <div class="book-card-header">
                    <div class="menu-container">
                        <button class="menu-btn" onclick="cartManager.toggleMenu(event, ${index})" aria-label="Options">
                            <svg class="icon" viewBox="0 0 24 24" fill="currentColor">
                                <circle cx="12" cy="5" r="2"/>
                                <circle cx="12" cy="12" r="2"/>
                                <circle cx="12" cy="19" r="2"/>
                            </svg>
                        </button>
                        <div class="menu-dropdown" id="menu-${index}">
                            <button class="menu-item" data-action="remove">
                                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                                </svg>
                                Remove
                            </button>
                        </div>
                    </div>
                </div>

                <div class="book-card-content">
                    <div class="book-cover-wrapper">
                        <img src="${imgSrc}" alt="${esc(book.title)}" class="book-cover" />
                    </div>

                    <div class="book-info-wrapper">
                        <h3 class="book-title">${esc(book.title)}</h3>
                        <div class="book-meta">
                            <p><span class="meta-label">Author:</span> ${esc(book.author)}</p>
                            <p><span class="meta-label">Category:</span> ${esc(item.categoryName)}</p>
                            <p><span class="meta-label">Published:</span> ${publishedDate}</p>
                            <p><span class="meta-label">Publisher:</span> ${esc(book.publisher)}</p>
                        </div>
                    </div>
                </div>

                <div class="book-card-footer">
                    <div class="quantity-section">
                        <span class="qty-label">Qty:</span>
                        <div class="quantity-controls">
                            <button class="qty-btn" data-action="decrease"
                                ${item.quantity <= 1 ? 'disabled' : ''}>
                                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="5" y1="12" x2="19" y2="12"/>
                                </svg>
                            </button>
                            <span class="qty-value">${item.quantity}</span>
                            <button class="qty-btn" data-action="increase"
                                ${item.quantity >= 10 ? 'disabled' : ''}>
                                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="12" y1="5" x2="12" y2="19"/>
                                    <line x1="5" y1="12" x2="19" y2="12"/>
                                </svg>
                            </button>
                        </div>
                    </div>

                    <button class="card-download-btn" data-action="download">
                        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                            <polyline points="7 10 12 15 17 10"/>
                            <line x1="12" y1="15" x2="12" y2="3"/>
                        </svg>
                        Download
                    </button>

                    <div class="buy-section">
                        <button class="card-buy-btn" data-action="buy">
                            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                                <line x1="3" y1="6" x2="21" y2="6"/>
                                <path d="M16 10a4 4 0 0 1-8 0"/>
                            </svg>
                            Buy Now
                        </button>
                        <span class="price-display">₹${totalPrice}</span>
                    </div>
                </div>
            </div>
        `;

        const actions = {
            remove: () => this.removeItem(book.bookId, item.categoryName),
            decrease: () => this.updateQuantity(book.bookId, item.categoryName, -1),
            increase: () => this.updateQuantity(book.bookId, item.categoryName, 1),
            download: () => this.downloadBook(book.base64Pdf, book.title),
            buy: () => this.buyNow(book.bookId, item.categoryName)
        };
        div.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', () => actions[btn.dataset.action]());
        });

        return div;
    }

    toggleMenu(event, index) {
        event.stopPropagation();

        // Close all other menus
        document.querySelectorAll('.menu-dropdown').forEach((menu, i) => {
            if (i !== index) {
                menu.classList.remove('show');
            }
        });

        // Toggle current menu
        const menu = document.getElementById(`menu-${index}`);
        menu.classList.toggle('show');
    }

    async updateQuantity(bookId, categoryName, change) {
        const item = this.cartItems.find(
            i => i.booksDto.bookId === bookId && i.categoryName === categoryName
        );
        if (!item) return;

        const newQuantity = item.quantity + change;
        if (newQuantity < 1 || newQuantity > 10) return;

        // Show loading overlay with specific message
        this.showLoading('Updating quantity...');

        try {
            const token = sessionStorage.getItem('userToken');
            const url = `${this.API_BASE}/cart/update-quantity?bookId=${encodeURIComponent(bookId)}&categoryName=${encodeURIComponent(categoryName)}&quantity=${encodeURIComponent(newQuantity)}`;

            const response = await fetch(url, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const success = await response.json();
            if (!response.ok || !success) {
                throw new Error('Failed to update quantity');
            }

            // Update only this item's quantity
            item.quantity = newQuantity;
            this.renderCart();

            // Hide loading overlay
            this.hideLoading();

            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Quantity updated');
            }

        } catch (error) {
            console.error('Error updating quantity:', error);

            // Hide loading overlay on error
            this.hideLoading();

            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Failed to update quantity');
            }
        }
    }

    async removeItem(bookId, categoryName) {
        // Close menu
        document.querySelectorAll('.menu-dropdown').forEach(menu => {
            menu.classList.remove('show');
        });

        // Show loading overlay
        this.showLoading('Removing item...');

        try {
            const token = sessionStorage.getItem('userToken');

            // Use query params instead of body
            const url = `${this.API_BASE}/cart/remove-from-cart?bookId=${encodeURIComponent(bookId)}&categoryName=${encodeURIComponent(categoryName)}`;

            const response = await fetch(url, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to remove item');
            }

            // FIXED: Remove from local state - filter by BOTH bookId AND categoryName
            this.cartItems = this.cartItems.filter(item =>
                !(item.booksDto.bookId === bookId && item.categoryName === categoryName)
            );

            // Hide loading overlay
            this.hideLoading();

            this.renderCart();

            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Item removed from cart');
            }

        } catch (error) {
            console.error('Error removing item:', error);

            // Hide loading overlay on error
            this.hideLoading();

            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Failed to remove item');
            }
        }
    }

    updateSummary() {
        const summaryItemCount = document.getElementById('summaryItemCount');
        const subtotalElement = document.getElementById('subtotal');
        const handlingChargeElement = document.getElementById('handlingCharge');
        const gstElement = document.getElementById('gst');
        const shippingElement = document.getElementById('shipping');
        const totalElement = document.getElementById('total');
        const savingsNote = document.getElementById('savingsNote');

        const totalItems = this.getTotalItems();
        const subtotal = this.getTotalAmount();

        // Calculate handling charge (2% of subtotal)
        const handlingCharge = subtotal * 0.02;

        // Calculate GST (18% on subtotal + handling)
        const taxableAmount = subtotal + handlingCharge;
        const gst = taxableAmount * 0.18;

        // Calculate shipping (₹80 if subtotal < ₹1500, else FREE)
        const shippingCharge = subtotal >= 1500 ? 0 : 80;

        // Calculate total
        const total = subtotal + handlingCharge + gst + shippingCharge;

        // Update UI
        summaryItemCount.textContent = totalItems;
        subtotalElement.textContent = `₹${subtotal.toFixed(2)}`;
        handlingChargeElement.textContent = `₹${handlingCharge.toFixed(2)}`;
        gstElement.textContent = `₹${gst.toFixed(2)}`;

        if (shippingCharge === 0) {
            shippingElement.textContent = 'FREE';
            shippingElement.className = 'free-shipping';
            savingsNote.style.display = 'flex';
        } else {
            shippingElement.textContent = `₹${shippingCharge.toFixed(2)}`;
            shippingElement.className = 'shipping-cost';
            savingsNote.style.display = 'none';
        }

        totalElement.textContent = `₹${total.toFixed(2)}`;
    }

    showLoading(message = 'Processing...') {
        const overlay = document.getElementById('loadingOverlay');
        const loadingText = document.getElementById('loadingText');
        if (overlay && loadingText) {
            loadingText.textContent = message;
            overlay.style.display = 'flex';
            // Prevent body scroll when loading overlay is shown
            document.body.style.overflow = 'hidden';
        }
    }

    hideLoading() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.style.display = 'none';
            // Restore body scroll
            document.body.style.overflow = '';
        }
    }

    proceedToCheckout() {
        if (!this.cartItems || this.cartItems.length === 0) {
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Your cart is empty!');
            }
            return;
        }

        // Show loading animation
        this.showLoading('Preparing checkout...');

        try {
            // Calculate all charges
            const subtotal = this.getTotalAmount();
            const handlingCharge = subtotal * 0.02;
            const gst = (subtotal + handlingCharge) * 0.18;
            const shipping = subtotal >= 1500 ? 0 : 80;
            const total = this.calculateGrandTotal();

            // Prepare cart items data with all book details
            const cartBooks = this.cartItems.map(item => ({
                bookId: item.booksDto.bookId,
                categoryName: item.categoryName,
                title: item.booksDto.title,
                author: item.booksDto.author,
                publisher: item.booksDto.publisher,
                price: item.booksDto.price,
                quantity: item.quantity,
                itemTotal: item.booksDto.price * item.quantity,
                coverImage: item.booksDto.base64CoverBookImage,
                pdfData: item.booksDto.base64Pdf
            }));

            // Create comprehensive checkout data
            const checkoutData = {
                books: cartBooks,
                priceDetails: {
                    subtotal: parseFloat(subtotal.toFixed(2)),
                    handlingCharge: parseFloat(handlingCharge.toFixed(2)),
                    gst: parseFloat(gst.toFixed(2)),
                    shipping: parseFloat(shipping.toFixed(2)),
                    total: parseFloat(total.toFixed(2))
                },
                summary: {
                    totalItems: this.getTotalItems(),
                    totalBooks: this.cartItems.length,
                    freeShipping: subtotal >= 1500
                },
                timestamp: new Date().toISOString()
            };

            // Store in sessionStorage ONLY when checkout button is clicked
            sessionStorage.setItem('checkoutData', JSON.stringify(checkoutData));

            // Show notification
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Proceeding to checkout...');
            }

            // Redirect to checkout page with loading
            setTimeout(() => {
                window.location.href = '../../checkoutPage/checkOut.html';
            }, 1000);
        } catch (error) {
            console.error('Error preparing checkout:', error);
            this.hideLoading();
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Failed to prepare checkout');
            }
        }
    }

    calculateGrandTotal() {
        const subtotal = this.getTotalAmount();
        const handlingCharge = subtotal * 0.02;
        const gst = (subtotal + handlingCharge) * 0.18;
        const shipping = subtotal >= 1500 ? 0 : 80;
        return subtotal + handlingCharge + gst + shipping;
    }

    downloadBook(base64Pdf, bookTitle) {
        try {
            // Find the book item to get the price
            const bookItem = this.cartItems.find(item => item.booksDto.title === bookTitle);

            if (!bookItem) {
                if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                    window.GlobalUtils.showNotification('Book not found');
                }
                return;
            }

            // Prepare download data with price
            const downloadData = {
                title: bookTitle,
                price: bookItem.booksDto.price,
                author: bookItem.booksDto.author,
                publisher: bookItem.booksDto.publisher,
                category: bookItem.categoryName,
                bookId: bookItem.booksDto.bookId,
                pdfData: base64Pdf,
                timestamp: new Date().toISOString()
            };

            // Store in sessionStorage
            sessionStorage.setItem('downloadBookData', JSON.stringify(downloadData));

            // Show loading animation
            this.showLoading('Preparing download...');

            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification(`Downloading ${bookTitle}...`);
            }

            // Redirect to download page with book info
            setTimeout(() => {
                window.location.href = '../../DownloadPage/download.html';
            }, 800);
        } catch (error) {
            console.error('Error downloading book:', error);
            this.hideLoading();
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Failed to download book');
            }
        }
    }

    buyNow(bookId, categoryName) {
        try {
            // Find the book item
            const bookItem = this.cartItems.find(
                item => item.booksDto.bookId === bookId && item.categoryName === categoryName
            );

            if (!bookItem) {
                if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                    window.GlobalUtils.showNotification('Book not found');
                }
                return;
            }

            const book = bookItem.booksDto;
            const quantity = bookItem.quantity;

            // Calculate individual book costs
            const subtotal = book.price * quantity;
            const handlingCharge = subtotal * 0.02; // 2% handling charge
            const gst = (subtotal + handlingCharge) * 0.18; // 18% GST
            const shipping = subtotal >= 1500 ? 0 : 80; // Free shipping if ₹1500+
            const total = subtotal + handlingCharge + gst + shipping;

            // Prepare buy now data
            const buyNowData = {
                book: {
                    bookId: book.bookId,
                    title: book.title,
                    author: book.author,
                    publisher: book.publisher,
                    categoryName: categoryName,
                    price: book.price,
                    coverImage: book.base64CoverBookImage,
                    pdfData: book.base64Pdf
                },
                quantity: quantity,
                priceDetails: {
                    subtotal: parseFloat(subtotal.toFixed(2)),
                    handlingCharge: parseFloat(handlingCharge.toFixed(2)),
                    gst: parseFloat(gst.toFixed(2)),
                    shipping: parseFloat(shipping.toFixed(2)),
                    total: parseFloat(total.toFixed(2))
                },
                freeShipping: subtotal >= 1500,
                timestamp: new Date().toISOString()
            };

            // Store in sessionStorage
            sessionStorage.setItem('buyNowData', JSON.stringify(buyNowData));

            // Show loading animation
            this.showLoading('Processing purchase...');

            // Redirect to buy page
            setTimeout(() => {
                window.location.href = `../../BuyBookPage/buyBook.html?bookId=${bookId}&category=${encodeURIComponent(categoryName)}`;
            }, 800);
        } catch (error) {
            console.error('Error processing purchase:', error);
            this.hideLoading();
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Failed to process purchase');
            }
        }
    }
}

// Initialize cart manager
let cartManager;

document.addEventListener('DOMContentLoaded', () => {
    cartManager = new CartManager();

    // Close menus when clicking outside
    document.addEventListener('click', (event) => {
        if (!event.target.closest('.menu-container')) {
            document.querySelectorAll('.menu-dropdown').forEach(menu => {
                menu.classList.remove('show');
            });
        }
    });
});

// Hide loading overlay when page visibility changes (handles back button navigation)
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.style.display = 'none';
            document.body.style.overflow = '';
        }
    }
});

// Hide loading overlay on pageshow event (handles browser back/forward cache)
window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
        // Page was loaded from cache (back/forward button)
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.style.display = 'none';
            document.body.style.overflow = '';
        }
    }
});
