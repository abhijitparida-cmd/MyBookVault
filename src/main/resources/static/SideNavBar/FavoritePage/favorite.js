class WishlistManager {
    constructor() {
        this.API_BASE = "http://localhost:8080/api/v1";
        this.favorites = [];
        this.bookToRemove = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadFavorites();
    }

    setupEventListeners() {
        // Back button
        const backBtn = document.getElementById('backBtn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                window.history.back();
            });
        }

        // Modal controls
        const removeModal = document.getElementById('removeModal');
        const modalClose = document.getElementById('modalClose');
        const cancelRemove = document.getElementById('cancelRemove');
        const confirmRemove = document.getElementById('confirmRemove');

        if (modalClose) {
            modalClose.addEventListener('click', () => this.closeModal());
        }

        if (cancelRemove) {
            cancelRemove.addEventListener('click', () => this.closeModal());
        }

        if (confirmRemove) {
            confirmRemove.addEventListener('click', () => this.confirmRemoveBook());
        }

        // Close modal on overlay click
        if (removeModal) {
            removeModal.addEventListener('click', (e) => {
                if (e.target === removeModal || e.target.classList.contains('modal-overlay')) {
                    this.closeModal();
                }
            });
        }

        // Keyboard support for modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && removeModal.classList.contains('active')) {
                this.closeModal();
            }
        });
    }

    async loadFavorites() {
        try {
            this.showLoading();

            const token = sessionStorage.getItem('userToken');
            if (!token) {
                throw new Error('No authentication token found');
            }

            // Get category from URL or use default
            const urlParams = new URLSearchParams(window.location.search);
            const category = urlParams.get('category') || 'all';

            const response = await fetch(`${this.API_BASE}/favorites/get-user-favorites`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch favorites');
            }

            const responseData = await response.json();

            // Extract favorites array from response
            const favoritesData = responseData.favorites || [];

            if (!favoritesData || favoritesData.length === 0) {
                this.showEmptyState();
                return;
            }

            // Fetch book details for each favorite
            await this.loadBooksDetails(favoritesData);

        } catch (error) {
            console.error('Error loading favorites:', error);
            this.showError('Failed to load wishlist. Please try again.');
            this.showEmptyState();
        }
    }

    async loadBooksDetails(favoritesData) {
        try {
            const token = sessionStorage.getItem('userToken');
            const bookPromises = favoritesData.map(favorite =>
                this.fetchBookDetails(favorite.bookId, favorite.categoryName, token, favorite)
            );

            const books = await Promise.all(bookPromises);
            this.favorites = books.filter(book => book !== null);

            if (this.favorites.length === 0) {
                this.showEmptyState();
            } else {
                this.displayBooks();
            }

        } catch (error) {
            console.error('Error loading book details:', error);
            this.showError('Failed to load book details');
            this.showEmptyState();
        }
    }

    async fetchBookDetails(bookId, categoryName, token, favoriteData) {
        try {
            const response = await fetch(`${this.API_BASE}/books/show-book-data`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    bookId: parseInt(bookId),
                    categoryName: categoryName
                })
            });

            if (!response.ok) {
                console.error(`Failed to fetch book ${bookId}`);
                return null;
            }

            const data = await response.json();
            const book = data.book || data;

            // Attach favorite metadata
            return {
                ...book,
                favoriteData: favoriteData
            };

        } catch (error) {
            console.error(`Error fetching book ${bookId}:`, error);
            return null;
        }
    }

    displayBooks() {
        this.hideLoading();

        const booksGrid = document.getElementById('booksGrid');
        const emptyState = document.getElementById('emptyState');
        const wishlistCount = document.getElementById('wishlistCount');

        if (emptyState) emptyState.style.display = 'none';
        if (booksGrid) booksGrid.style.display = 'grid';
        if (wishlistCount) wishlistCount.textContent = `(${this.favorites.length})`;

        if (!booksGrid) return;

        booksGrid.innerHTML = '';

        this.favorites.forEach((book, index) => {
            const bookCard = this.createBookCard(book, index);
            booksGrid.appendChild(bookCard);
        });
    }

    createBookCard(book, index) {
        const card = document.createElement('div');
        card.className = 'book-card';
        card.style.animationDelay = `${index * 0.05}s`;

        // Calculate discount if applicable
        const discountPercent = this.calculateDiscount(book.price, book.originalPrice);
        const hasDiscount = discountPercent > 0;

        // Get image source - handle base64 or URL
        const imageSrc = this.getBookImage(book);

        card.innerHTML = `
            <div class="book-cover-wrapper">
                <img
                    src="${imageSrc}"
                    alt="${this.escapeHtml(book.title || 'Book Cover')}"
                    class="book-cover"
                    onerror="this.src='https://via.placeholder.com/120x180?text=No+Cover'"
                >
            </div>
            <div class="book-info">
                <h3 class="book-title" data-book-id="${book.id || book.bookId}" data-category="${book.categoryName || book.favoriteData.categoryName}">
                    ${this.escapeHtml(book.title || 'Untitled')}
                </h3>
                <p class="book-author">${this.escapeHtml(book.author || book.authorName || 'Unknown Author')}</p>
                <div class="book-pricing">
                    <span class="current-price">₹${this.formatPrice(book.price || book.sellingPrice || 0)}</span>
                    ${book.originalPrice && book.originalPrice > book.price ?
                        `<span class="original-price">₹${this.formatPrice(book.originalPrice)}</span>` : ''}
                    ${hasDiscount ?
                        `<span class="discount-badge">${discountPercent}% off</span>` : ''}
                </div>
            </div>
            <button class="remove-btn" aria-label="Remove from wishlist" data-book-id="${book.id || book.bookId}">
                <i class="fas fa-trash-alt"></i>
            </button>
        `;

        // Add click event to book title
        const titleElement = card.querySelector('.book-title');
        if (titleElement) {
            titleElement.addEventListener('click', (e) => {
                e.stopPropagation();
                this.navigateToBook(book);
            });
        }

        // Add click event to remove button
        const removeBtn = card.querySelector('.remove-btn');
        if (removeBtn) {
            removeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.showRemoveModal(book);
            });
        }

        return card;
    }

    navigateToBook(book) {
        const bookId = book.id || book.bookId || book.favoriteData.bookId;
        const category = book.categoryName || book.favoriteData.categoryName;

        if (!bookId || !category) {
            console.error('Missing book ID or category');
            return;
        }

        // Store book data in sessionStorage as fallback
        sessionStorage.setItem('selectedBook', JSON.stringify(book));

        // Navigate to book page
        window.location.href = `../../BookPage/book.html?bookId=${bookId}&category=${encodeURIComponent(category)}`;
    }

    showRemoveModal(book) {
        this.bookToRemove = book;

        const modal = document.getElementById('removeModal');
        const titleElement = document.getElementById('removeBookTitle');

        if (titleElement) {
            titleElement.textContent = book.title || 'this book';
        }

        if (modal) {
            modal.classList.add('active');
            // Focus on confirm button for accessibility
            setTimeout(() => {
                const confirmBtn = document.getElementById('confirmRemove');
                if (confirmBtn) confirmBtn.focus();
            }, 100);
        }
    }

    closeModal() {
        const modal = document.getElementById('removeModal');
        if (modal) {
            modal.classList.remove('active');
        }
        this.bookToRemove = null;
    }

    async confirmRemoveBook() {
        if (!this.bookToRemove) return;

        try {
            const token = sessionStorage.getItem('userToken');
            if (!token) {
                throw new Error('No authentication token found');
            }

            // Get user data from favoriteData or create minimal UserDto
            const userDto = this.bookToRemove.favoriteData.userDto || {
                id: sessionStorage.getItem('userId') || null
            };

            const requestBody = {
                bookId: this.bookToRemove.id || this.bookToRemove.bookId || this.bookToRemove.favoriteData.bookId,
                categoryName: this.bookToRemove.categoryName || this.bookToRemove.favoriteData.categoryName,
                userDto: userDto,
                isFavorite: false
            };

            const response = await fetch(`${this.API_BASE}/favorites/remove-from-favorites`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                throw new Error('Failed to remove from favorites');
            }

            // Show success notification
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Book removed from wishlist');
            }

            // Close modal
            this.closeModal();

            // Reload favorites
            await this.loadFavorites();

        } catch (error) {
            console.error('Error removing from favorites:', error);
            this.showError('Failed to remove book. Please try again.');
            this.closeModal();
        }
    }

    getBookImage(book) {
        // Check if we have a base64 image
        if (book.base64CoverBookImage) {
            // If it already starts with data:image, use it as is
            if (book.base64CoverBookImage.startsWith('data:image')) {
                return book.base64CoverBookImage;
            }
            // Otherwise, prepend the data URL prefix
            return `data:image/jpeg;base64,${book.base64CoverBookImage}`;
        }

        // Fallback to other image properties
        return book.coverImage || book.imageUrl || 'https://via.placeholder.com/120x180?text=No+Cover';
    }

    calculateDiscount(currentPrice, originalPrice) {
        if (!originalPrice || !currentPrice || originalPrice <= currentPrice) {
            return 0;
        }
        return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
    }

    formatPrice(price) {
        return parseFloat(price).toFixed(0);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showLoading() {
        const loadingState = document.getElementById('loadingState');
        const emptyState = document.getElementById('emptyState');
        const booksGrid = document.getElementById('booksGrid');

        if (loadingState) loadingState.style.display = 'flex';
        if (emptyState) emptyState.style.display = 'none';
        if (booksGrid) booksGrid.style.display = 'none';
    }

    hideLoading() {
        const loadingState = document.getElementById('loadingState');
        if (loadingState) loadingState.style.display = 'none';
    }

    showEmptyState() {
        this.hideLoading();

        const emptyState = document.getElementById('emptyState');
        const booksGrid = document.getElementById('booksGrid');
        const wishlistCount = document.getElementById('wishlistCount');

        if (emptyState) emptyState.style.display = 'block';
        if (booksGrid) booksGrid.style.display = 'none';
        if (wishlistCount) wishlistCount.textContent = '(0)';
    }

    showError(message) {
        if (window.GlobalUtils && window.GlobalUtils.showNotification) {
            window.GlobalUtils.showNotification(message);
        } else {
            alert(message);
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new WishlistManager();
});
