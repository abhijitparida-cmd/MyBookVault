class CartManager {
    constructor() {
        this.API_BASE = 'http://localhost:8080/api/v1';
        this.cartItems = [];
        this.init();
    }

    async init() {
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
        const pricePerItem = item.quantity > 1 ? `($${book.price.toFixed(2)} each)` : '';

        // Format published date
        const publishedDate = new Date(book.published).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        // Create image source from base64
        const imgSrc = book.base64CoverBookImage.startsWith('data:')
            ? book.base64CoverBookImage
            : `data:image/jpeg;base64,${book.base64CoverBookImage}`;

        div.innerHTML = `
            <div class="cart-item-content">
                <div class="book-cover-container">
                    <img src="${imgSrc}" alt="${book.title}" class="book-cover" />
                </div>

                <div class="book-details">
                    <div class="book-header">
                        <div class="book-info">
                            <h3 class="book-title">${book.title}</h3>
                            <div class="book-meta">
                                <p><strong>Author:</strong> ${book.author}</p>
                                <p><strong>Category:</strong> ${item.categoryName}</p>
                                <p><strong>Published:</strong> ${publishedDate}</p>
                                <p><strong>Publisher:</strong> ${book.publisher}</p>
                            </div>
                        </div>

                        <div class="menu-container">
                            <button class="menu-btn" onclick="cartManager.toggleMenu(event, ${index})" aria-label="Options">
                                <svg class="icon" viewBox="0 0 24 24" fill="currentColor">
                                    <circle cx="12" cy="5" r="2"/>
                                    <circle cx="12" cy="12" r="2"/>
                                    <circle cx="12" cy="19" r="2"/>
                                </svg>
                            </button>
                            <div class="menu-dropdown" id="menu-${index}">
                                <button class="menu-item" onclick="cartManager.removeItem(${book.bookId}, '${item.categoryName}')">
                                    <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                                    </svg>
                                    Remove
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="book-price">
                        <span>$${totalPrice}</span>
                        ${pricePerItem ? `<span class="price-per-item">${pricePerItem}</span>` : ''}
                    </div>

                    <div class="item-actions">
                        <div class="quantity-label">Quantity:</div>
                        <div class="quantity-controls">
                            <button class="qty-btn" onclick="cartManager.updateQuantity(${book.bookId}, '${item.categoryName}', -1)"
                                ${item.quantity <= 1 ? 'disabled' : ''}>
                                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="5" y1="12" x2="19" y2="12"/>
                                </svg>
                            </button>
                            <div class="qty-value">${item.quantity}</div>
                            <button class="qty-btn" onclick="cartManager.updateQuantity(${book.bookId}, '${item.categoryName}', 1)"
                                ${item.quantity >= 10 ? 'disabled' : ''}>
                                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="12" y1="5" x2="12" y2="19"/>
                                    <line x1="5" y1="12" x2="19" y2="12"/>
                                </svg>
                            </button>
                        </div>

                        <div class="action-buttons">
                            <button class="action-btn download-btn" onclick="cartManager.downloadBook('${book.base64Pdf}', '${book.title}')">
                                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                    <polyline points="7 10 12 15 17 10"/>
                                    <line x1="12" y1="15" x2="12" y2="3"/>
                                </svg>
                                Download Now
                            </button>
                            <button class="action-btn buy-btn" onclick="cartManager.buyNow(${book.bookId}, '${item.categoryName}')">
                                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                                    <line x1="3" y1="6" x2="21" y2="6"/>
                                    <path d="M16 10a4 4 0 0 1-8 0"/>
                                </svg>
                                Buy Now
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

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

            // ✅ Update only this item's quantity
            item.quantity = newQuantity;
            this.renderCart();
            this.fetchCartItems();

            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Quantity updated');
            }

        } catch (error) {
            console.error('Error updating quantity:', error);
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

        try {
            const token = sessionStorage.getItem('userToken');

            // ✅ Use query params instead of body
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

            // Remove from local state
            this.cartItems = this.cartItems.filter(item => item.booksDto.bookId !== bookId);
            this.renderCart();
            this.fetchCartItems();

            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Item removed from cart');
            }

        } catch (error) {
            console.error('Error removing item:', error);
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Failed to remove item');
            }
        }
    }

    updateSummary() {
        const summaryItemCount = document.getElementById('summaryItemCount');
        const subtotal = document.getElementById('subtotal');
        const total = document.getElementById('total');

        const totalItems = this.getTotalItems();
        const totalAmount = this.getTotalAmount();

        summaryItemCount.textContent = totalItems;
        subtotal.textContent = `$${totalAmount.toFixed(2)}`;
        total.textContent = `$${totalAmount.toFixed(2)}`;
    }

    downloadBook(base64Pdf, bookTitle) {
        try {
            // Redirect to download page with book info
            window.location.href = '../../DownloadPage/download.html';

            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification(`Downloading ${bookTitle}...`);
            }
        } catch (error) {
            console.error('Error downloading book:', error);
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Failed to download book');
            }
        }
    }

    buyNow(bookId, categoryName) {
        // Redirect to buy page
        window.location.href = `../../BuyBookPage/buyBook.html?bookId=${bookId}&category=${categoryName}`;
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

    // Checkout button
    document.querySelector('.checkout-btn')?.addEventListener('click', () => {
        if (window.GlobalUtils && window.GlobalUtils.showNotification) {
            window.GlobalUtils.showNotification('Proceeding to checkout...');
        }
        // Implement checkout logic here
    });
});
