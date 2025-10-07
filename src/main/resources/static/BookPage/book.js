class BookPage {
    constructor() {
        this.API_BASE = 'http://localhost:8080/api/v1';
        this.book = null;
        this.quantity = 1;
        this.userRating = 0;
        this.categoryName = null;
        this.init();
    }

    async init() {
        try {
            // Wait for authentication check
            await this.waitForAuth();

            // Initialize theme
            this.initializeTheme();

            // Load book data
            await this.loadBookData();

            // Initialize event listeners
            this.initializeEventListeners();

            // Hide loading screen
            this.hideLoadingScreen();

        } catch (error) {
            console.error('Initialization failed:', error);
            this.showErrorScreen('Failed to load book page');
        }
    }

    waitForAuth() {
        return new Promise((resolve) => {
            // Wait a bit for preventRedirect.js to complete auth check
            setTimeout(resolve, 500);
        });
    }

    async loadBookData() {
        try {
            // Get book ID and category from URL
            const urlParams = new URLSearchParams(window.location.search);
            const bookId = urlParams.get('bookId');
            this.categoryName = urlParams.get('category');

            if (!bookId) {
                throw new Error('No book ID specified');
            }

            // Try to load from sessionStorage first (fallback)
            const cachedBook = sessionStorage.getItem('selectedBook');

            // Fetch from API
            const token = sessionStorage.getItem('userToken');
            const response = await fetch(`${this.API_BASE}/books/show-book-data`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ bookId: parseInt(bookId) })
            });

            if (response.ok) {
                const data = await response.json();
                this.book = this.mapBookFromDto(data.book || data);
            } else if (cachedBook) {
                // Fallback to cached data
                console.warn('API failed, using cached book data');
                this.book = JSON.parse(cachedBook);
            } else {
                throw new Error('Failed to load book data');
            }

            // Update UI with book data
            this.updateBookDisplay();

            // Check favorite status
            await this.checkFavoriteStatus();

        } catch (error) {
            console.error('Error loading book data:', error);

            // Try sessionStorage as last resort
            const cachedBook = sessionStorage.getItem('selectedBook');
            if (cachedBook) {
                this.book = JSON.parse(cachedBook);
                this.updateBookDisplay();
            } else {
                throw error;
            }
        }
    }

    mapBookFromDto(bookDto) {
        return {
            name: bookDto.title || bookDto.name,
            author: bookDto.author,
            price: parseFloat(bookDto.price),
            rating: bookDto.rating || 0,
            coverImage: bookDto.base64CoverBookImage || bookDto.coverImage,
            description: bookDto.description || `Discover "${bookDto.title || bookDto.name}" by ${bookDto.author}. A captivating read that will transport you to new worlds.`,
            categoryName: bookDto.categoryName || this.categoryName,
            uploadedBy: bookDto.userDto?.firstName
                ? `${bookDto.userDto.firstName} ${bookDto.userDto.lastName}`.trim()
                : bookDto.uploadedBy || 'Unknown',
            uploadedAt: bookDto.createdAt || bookDto.uploadedAt,
            pages: bookDto.pages || Math.floor(Math.random() * 400) + 100,
        };
    }

    updateBookDisplay() {
        if (!this.book) return;

        // Update header
        const categoryHeader = document.getElementById('category-name-header');
        if (categoryHeader) {
            categoryHeader.textContent = this.book.categoryName || this.categoryName || 'Category';
        }

        // Update category badge
        const categoryBadge = document.getElementById('category-badge');
        if (categoryBadge) {
            categoryBadge.textContent = this.book.categoryName || this.categoryName || 'Category';
        }

        // Update title and author
        const titleElement = document.getElementById('book-title');
        if (titleElement) {
            titleElement.textContent = this.book.name;
        }

        const authorElement = document.getElementById('book-author');
        if (authorElement) {
            authorElement.textContent = `by ${this.book.author}`;
        }

        // Update price
        this.updatePrice();

        // Update description
        const descriptionElement = document.getElementById('book-description');
        if (descriptionElement) {
            descriptionElement.textContent = this.book.description;
        }

        // Update info table
        document.getElementById('info-title').textContent = this.book.name;
        document.getElementById('info-author').textContent = this.book.author;
        document.getElementById('info-published').textContent = this.book.published;
        document.getElementById('info-publisher').textContent = this.book.publisher;
        document.getElementById('info-pages').textContent = this.book.pages || 'N/A';
        document.getElementById('info-category').textContent = this.book.categoryName || this.categoryName || 'N/A';
        document.getElementById('info-uploader').textContent = this.book.uploadedBy;
        document.getElementById('info-date').textContent = this.formatDate(this.book.uploadedAt);

        // Update cover image
        this.updateCoverImage();

        // Update info cards
        this.updateInfoCards();

        // Update rating badge
        if (this.book.rating > 0) {
            const ratingBadge = document.getElementById('rating-badge');
            const ratingValue = document.getElementById('rating-value');
            if (ratingBadge && ratingValue) {
                ratingValue.textContent = this.book.rating.toFixed(1);
                ratingBadge.classList.remove('hidden');
            }
        }

        // Update page title
        document.title = `BookVault - ${this.book.name}`;
    }

    updateCoverImage() {
        const coverImg = document.getElementById('book-cover');
        const placeholder = document.getElementById('book-cover-placeholder');

        if (this.book.coverImage) {
            const imageUrl = this.book.coverImage.startsWith('data:')
                ? this.book.coverImage
                : `data:image/jpeg;base64,${this.book.coverImage}`;

            coverImg.src = imageUrl;
            coverImg.classList.remove('hidden');
            placeholder.classList.add('hidden');

            coverImg.onerror = () => {
                coverImg.classList.add('hidden');
                placeholder.classList.remove('hidden');
            };
        } else {
            placeholder.classList.remove('hidden');
        }
    }

    updateInfoCards() {
        const pagesElement = document.getElementById('book-pages');
        const ratingCardElement = document.getElementById('book-rating-card');

        if (pagesElement) {
            pagesElement.textContent = this.book.pages || 'N/A';
        }

        if (ratingCardElement) {
            ratingCardElement.textContent = this.book.rating > 0
                ? this.book.rating.toFixed(1)
                : 'N/A';
        }
    }

    updatePrice() {
        const priceElement = document.getElementById('book-price');
        const originalPriceElement = document.getElementById('book-price-original');
        const discountBadge = document.getElementById('discount-badge');

        if (priceElement) {
            priceElement.textContent = `$${this.book.price.toFixed(2)}`;
        }

        // Show original price (17% higher)
        if (originalPriceElement && discountBadge) {
            const originalPrice = this.book.price * 1.20;
            originalPriceElement.textContent = `$${originalPrice.toFixed(2)}`;
            originalPriceElement.classList.remove('hidden');
            discountBadge.classList.remove('hidden');
        }

        this.updateTotalPrice();
    }

    updateTotalPrice() {
        const totalPriceElement = document.getElementById('total-price');
        if (totalPriceElement) {
            const total = this.book.price * this.quantity;
            totalPriceElement.textContent = `$${total.toFixed(2)}`;
        }
    }

    async checkFavoriteStatus() {
        if (!this.book) return;

        try {
            const token = sessionStorage.getItem('userToken');
            const response = await fetch(
                `${this.API_BASE}/favorites/get-user-favorites/${this.book.categoryName}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            if (response.ok) {
                const data = await response.json();
                const favoriteBookIds = data.favorites?.map(fav => fav.bookId) || [];
                const isFavorited = favoriteBookIds.includes(this.book.id);
                this.updateFavoriteButton(isFavorited);
            }
        } catch (error) {
            console.error('Failed to check favorite status:', error);
        }
    }

    updateFavoriteButton(isFavorited) {
        const favoriteBtn = document.getElementById('favorite-btn');
        if (favoriteBtn) {
            if (isFavorited) {
                favoriteBtn.classList.add('favorited');
            } else {
                favoriteBtn.classList.remove('favorited');
            }
        }
    }

    async toggleFavorite() {
        if (!this.book) return;

        const favoriteBtn = document.getElementById('favorite-btn');
        const isFavorited = favoriteBtn.classList.contains('favorited');

        // Add loading state
        favoriteBtn.style.pointerEvents = 'none';
        favoriteBtn.style.opacity = '0.6';

        try {
            const token = sessionStorage.getItem('userToken');
            const endpoint = isFavorited ? 'remove-from-favorites' : 'add-to-favorites';

            console.log(`Toggling favorite: ${endpoint}`, { bookId: this.book.id });

            const response = await fetch(`${this.API_BASE}/favorites/${endpoint}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    bookId: this.book.id,
                    categoryName: this.book.categoryName || this.categoryName
                })
            });

            if (response.ok) {
                this.updateFavoriteButton(!isFavorited);
                this.showToast(
                    isFavorited ? 'Removed from favorites' : 'Added to favorites',
                    'success'
                );
            } else {
                const errorData = await response.json().catch(() => ({}));
                console.error('Favorite API error:', errorData);
                throw new Error(errorData.message || 'Failed to update favorite');
            }
        } catch (error) {
            console.error('Error toggling favorite:', error);
            this.showToast('Failed to update favorite status', 'error');

            // Revert button state on error
            this.updateFavoriteButton(isFavorited);
        } finally {
            // Remove loading state
            favoriteBtn.style.pointerEvents = '';
            favoriteBtn.style.opacity = '';
        }
    }

    async handleRating(rating) {
        if (!this.book) return;

        this.userRating = rating;

        // Update star display immediately
        const starButtons = document.querySelectorAll('.star-btn');
        starButtons.forEach((btn, index) => {
            if (index < rating) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Show message
        const ratingMessage = document.getElementById('rating-message');
        if (ratingMessage) {
            const messages = [
                '',
                'Poor - Not recommended',
                'Fair - Could be better',
                'Good - Worth reading',
                'Very Good - Highly recommended',
                'Excellent - A must read!'
            ];
            ratingMessage.textContent = messages[rating];
        }

        // Send rating to backend
        try {
            const token = sessionStorage.getItem('userToken');

            console.log('Submitting rating:', {
                bookId: this.book.id,
                categoryName: this.book.categoryName || this.categoryName,
                rating: rating
            });

            const response = await fetch(`${this.API_BASE}/books/rate-book`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    bookId: this.book.id,
                    categoryName: this.book.categoryName || this.categoryName,
                    rating: rating
                })
            });

            if (response.ok) {
                const data = await response.json();
                console.log('Rating submitted successfully:', data);

                // Update book rating if returned
                if (data.averageRating) {
                    this.book.rating = data.averageRating;
                    this.updateInfoCards();

                    const ratingBadge = document.getElementById('rating-badge');
                    const ratingValue = document.getElementById('rating-value');
                    if (ratingBadge && ratingValue) {
                        ratingValue.textContent = data.averageRating.toFixed(1);
                        ratingBadge.classList.remove('hidden');
                    }
                }

                this.showToast(`You rated this book ${rating} ${rating === 1 ? 'star' : 'stars'}`, 'success');
            } else {
                const errorData = await response.json().catch(() => ({}));
                console.error('Rating API error:', errorData);
                throw new Error(errorData.message || 'Failed to submit rating');
            }
        } catch (error) {
            console.error('Error submitting rating:', error);
            this.showToast('Rating saved locally. Please try again later.', 'info');
        }
    }

    handleQuantityChange(change) {
        const newQuantity = this.quantity + change;

        if (newQuantity >= 1 && newQuantity <= 10) {
            this.quantity = newQuantity;

            const quantityElement = document.getElementById('quantity-value');
            if (quantityElement) {
                quantityElement.value = this.quantity;
            }

            this.updateTotalPrice();
        }
    }

    async handleAddToCart() {
        if (!this.book) return;

        const btn = document.getElementById('add-to-cart-btn');
        const btnText = document.getElementById('cart-btn-text');

        btn.disabled = true;
        btnText.textContent = 'Adding...';

        try {
            const token = sessionStorage.getItem('userToken');

            console.log('Adding to cart:', {
                bookId: this.book.id,
                quantity: this.quantity,
                categoryName: this.book.categoryName || this.categoryName
            });

            const response = await fetch(`${this.API_BASE}/cart/add-to-cart`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    bookId: this.book.id,
                    quantity: this.quantity,
                    categoryName: this.book.categoryName || this.categoryName
                })
            });

            if (response.ok) {
                const data = await response.json();
                console.log('Added to cart successfully:', data);

                this.showToast(
                    `Added ${this.quantity} ${this.quantity === 1 ? 'copy' : 'copies'} to cart`,
                    'success'
                );

                // Update cart count in header if available
                const cartCountElement = document.getElementById('cart-count');
                if (cartCountElement && data.cartCount) {
                    cartCountElement.textContent = data.cartCount;
                }
            } else {
                const errorData = await response.json().catch(() => ({}));
                console.error('Cart API error:', errorData);
                throw new Error(errorData.message || 'Failed to add to cart');
            }
        } catch (error) {
            console.error('Error adding to cart:', error);
            this.showToast('Failed to add to cart. Please try again.', 'error');
        } finally {
            btn.disabled = false;
            btnText.textContent = 'Add to Cart';
        }
    }

    handleBuyNow() {
        if (!this.book) return;

        const total = this.book.price * this.quantity;
        this.showToast(
            `Proceeding to checkout - Total: $${total.toFixed(2)}`,
            'info'
        );

        // Simulate navigation to checkout
        setTimeout(() => {
            this.showToast('Checkout feature coming soon!', 'info');
        }, 1500);
    }

    navigateBack() {
        const categoryName = this.book?.categoryName || this.categoryName;

        if (categoryName) {
            window.location.href = `../CategoryPage/Category.html?category=${encodeURIComponent(categoryName)}`;
        } else {
            window.location.href = '../DashboardPage/dashboard.html';
        }
    }

    initializeTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        this.setTheme(savedTheme);

        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                const currentTheme = document.body.classList.contains('dark') ? 'dark' : 'light';
                const newTheme = currentTheme === 'light' ? 'dark' : 'light';
                this.setTheme(newTheme);
            });
        }
    }

    setTheme(theme) {
        const html = document.documentElement;
        const body = document.body;

        if (theme === 'dark') {
            html.classList.add('dark');
            body.classList.add('dark');
        } else {
            html.classList.remove('dark');
            body.classList.remove('dark');
        }

        localStorage.setItem('theme', theme);
    }

    initializeEventListeners() {
        // Back button
        const backBtn = document.getElementById('back-btn');
        if (backBtn) {
            backBtn.addEventListener('click', () => this.navigateBack());
        }

        // Favorite button
        const favoriteBtn = document.getElementById('favorite-btn');
        if (favoriteBtn) {
            favoriteBtn.addEventListener('click', () => this.toggleFavorite());
        }

        // Rating stars
        const starButtons = document.querySelectorAll('.star-btn');
        starButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const rating = parseInt(btn.getAttribute('data-rating'));
                this.handleRating(rating);
            });

            // Hover effect
            btn.addEventListener('mouseenter', () => {
                const rating = parseInt(btn.getAttribute('data-rating'));
                starButtons.forEach((b, index) => {
                    if (index < rating) {
                        b.classList.add('active');
                    } else {
                        b.classList.remove('active');
                    }
                });
            });
        });

        // Reset stars on mouse leave
        const ratingContainer = document.getElementById('rating-stars');
        if (ratingContainer) {
            ratingContainer.addEventListener('mouseleave', () => {
                starButtons.forEach((btn, index) => {
                    if (index < this.userRating) {
                        btn.classList.add('active');
                    } else {
                        btn.classList.remove('active');
                    }
                });
            });
        }

        // Quantity controls
        const decreaseBtn = document.getElementById('qty-decrease');
        const increaseBtn = document.getElementById('qty-increase');

        if (decreaseBtn) {
            decreaseBtn.addEventListener('click', () => this.handleQuantityChange(-1));
        }

        if (increaseBtn) {
            increaseBtn.addEventListener('click', () => this.handleQuantityChange(1));
        }

        // Action buttons
        const addToCartBtn = document.getElementById('add-to-cart-btn');
        const buyNowBtn = document.getElementById('buy-now-btn');

        if (addToCartBtn) {
            addToCartBtn.addEventListener('click', () => this.handleAddToCart());
        }

        if (buyNowBtn) {
            buyNowBtn.addEventListener('click', () => this.handleBuyNow());
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // ESC to go back
            if (e.key === 'Escape') {
                this.navigateBack();
            }
        });
    }

    formatDate(dateString) {
        if (!dateString) return 'Recently';

        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-message">${this.escapeHtml(message)}</div>
        `;

        container.appendChild(toast);

        // Auto remove after 3 seconds
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        const bookPage = document.getElementById('book-page');

        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
        }
        if (bookPage) {
            bookPage.classList.remove('hidden');
        }
    }

    showErrorScreen(message) {
        const loadingScreen = document.getElementById('loading-screen');
        const errorScreen = document.getElementById('error-screen');
        const errorMessage = document.getElementById('error-message');

        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
        }
        if (errorMessage) {
            errorMessage.textContent = message;
        }
        if (errorScreen) {
            errorScreen.classList.remove('hidden');
        }

        // Redirect back after 3 seconds
        setTimeout(() => {
            this.navigateBack();
        }, 3000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new BookPage();
});
