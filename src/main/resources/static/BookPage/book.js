class BookPage {
    constructor() {
        this.API_BASE = 'http://localhost:8080/api/v1';
        this.book = null;
        this.quantity = 1;
        this.userRating = 0;
        this.categoryName = null;
        this.comments = [];
        this.commentsPollingInterval = null;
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

            // Load user's existing rating
            await this.loadUserRating();

            // Load comments
            await this.loadComments();

            // Start polling for new comments (refresh every 30 seconds)
            this.startCommentsPolling();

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
                body: JSON.stringify({
                    bookId: parseInt(bookId),
                    categoryName: this.categoryName
                 })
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
            id: bookDto.bookId || bookDto.id,
            name: bookDto.title || bookDto.name,
            author: bookDto.author,
            price: parseFloat(bookDto.price),
            rating: bookDto.rating || 0,
            coverImage: bookDto.base64CoverBookImage || bookDto.coverImage,
            pdfData: bookDto.base64Pdf,
            description: bookDto.description || `Discover "${bookDto.title || bookDto.name}" by ${bookDto.author}. A captivating read that will transport you to new worlds.`,
            categoryName: bookDto.categoryName || this.categoryName,
            uploadedBy: bookDto.userDto?.firstName
                ? `${bookDto.userDto.firstName} ${bookDto.userDto.lastName}`.trim()
                : bookDto.uploadedBy || 'Unknown',
            uploadedAt: bookDto.createdAt || bookDto.uploadedAt,
            publishedDate: bookDto.published || bookDto.createdAt || bookDto.uploadedAt,
            publisher: bookDto.publisher || 'Unknown Publisher',
            language: 'English', // Set to English for all books
            isFavorited: bookDto.isFavorited || false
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
        document.getElementById('info-pages').textContent = this.book.language;
        document.getElementById('info-published').textContent = this.formatDateWithOrdinal(this.book.publishedDate);
        document.getElementById('info-publisher').textContent = this.book.publisher;
        document.getElementById('info-category').textContent = this.book.categoryName || this.categoryName || 'N/A';
        document.getElementById('info-uploader').textContent = this.book.uploadedBy;
        document.getElementById('info-date').textContent = this.formatDateWithOrdinal(this.book.uploadedAt);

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
        const languageElement = document.getElementById('book-pages');
        const ratingCardElement = document.getElementById('book-rating-card');

        if (languageElement) {
            languageElement.textContent = this.book.language;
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
            priceElement.textContent = `₹${this.book.price.toFixed(2)}`;
        }

        // Show original price (20% higher)
        if (originalPriceElement && discountBadge) {
            const originalPrice = this.book.price * 1.20;
            originalPriceElement.textContent = `₹${originalPrice.toFixed(2)}`;
            originalPriceElement.classList.remove('hidden');
            discountBadge.classList.remove('hidden');
        }

        this.updateTotalPrice();
    }

    updateTotalPrice() {
        const totalPriceElement = document.getElementById('total-price');
        if (totalPriceElement) {
            const total = this.book.price * this.quantity;
            totalPriceElement.textContent = `₹${total.toFixed(2)}`;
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

    async loadUserRating() {
        if (!this.book) return;

        try {
            const token = sessionStorage.getItem('userToken');
            const response = await fetch(`${this.API_BASE}/ratings/get-rating-per-book`, {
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
                const data = await response.json();
                if (data.rating !== null && data.rating !== undefined) {
                    this.userRating = parseInt(data.rating);
                    this.updateStarDisplay(this.userRating);

                    // Update rating message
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
                        ratingMessage.textContent = messages[this.userRating] || '';
                    }
                }
            }
        } catch (error) {
            console.error('Failed to load user rating:', error);
        }
    }

    async loadComments(silent = false) {
        if (!this.book) return;

        try {
            const token = sessionStorage.getItem('userToken');
            const response = await fetch(`${this.API_BASE}/ratings/get-comments`, {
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
                const data = await response.json();
                const newComments = data.comments || [];

                // Check if there are new comments
                const hasNewComments = !silent && newComments.length > this.comments.length;

                this.comments = newComments;
                this.displayComments();

                // Show notification if new comments were added by other users
                if (hasNewComments && !silent) {
                    console.log('New comments detected');
                }
            } else {
                if (!silent) {
                    this.comments = [];
                    this.displayComments();
                }
            }
        } catch (error) {
            if (!silent) {
                console.error('Failed to load comments:', error);
                this.comments = [];
                this.displayComments();
            }
        }
    }

    startCommentsPolling() {
        // Poll for new comments every 30 seconds
        this.commentsPollingInterval = setInterval(() => {
            this.loadComments(true); // Silent load, don't show errors
        }, 30000); // 30 seconds
    }

    stopCommentsPolling() {
        if (this.commentsPollingInterval) {
            clearInterval(this.commentsPollingInterval);
            this.commentsPollingInterval = null;
        }
    }

    displayComments() {
        const commentsContainer = document.getElementById('comments-list');
        if (!commentsContainer) return;

        if (this.comments.length === 0) {
            commentsContainer.innerHTML = '<p class="no-comments">No reviews yet. Be the first to review this book!</p>';
            return;
        }

        commentsContainer.innerHTML = this.comments.map(comment => {
            const firstName = comment.userDto?.firstName || 'Unknown';
            const lastName = comment.userDto?.lastName || '';
            const profileImage = comment.userDto?.profileImage;
            const contentType = comment.userDto?.contentType || 'image/png';

            const avatarHtml = profileImage
                ? `<img src="data:${contentType};base64,${profileImage}" alt="User Avatar" class="user-avatar-img"/>`
                : `<div class="user-avatar">${this.getInitials(firstName, lastName)}</div>`;

            return `
                <div class="comment-card">
                    <div class="comment-header">
                        <div class="comment-user">
                            ${avatarHtml}
                            <div class="user-details">
                                <div class="user-name">${this.escapeHtml(firstName)} ${this.escapeHtml(lastName)}</div>
                                <div class="comment-rating">
                                    ${this.renderStars(parseInt(comment.rating || 0))}
                                    <span class="rating-number">${parseInt(comment.rating || 0)} ${parseInt(comment.rating) === 1 ? 'star' : 'stars'}</span>
                                </div>
                            </div>
                        </div>
                        <div class="comment-date">${this.formatCommentDate(comment.createdAt)}</div>
                    </div>
                    <div class="comment-text">${this.escapeHtml(comment.comment || '')}</div>
                </div>
            `;
        }).join('');
    }

    renderStars(rating) {
        const fullStars = Math.floor(rating);
        const emptyStars = 5 - fullStars;

        let starsHtml = '';

        // Full stars
        for (let i = 0; i < fullStars; i++) {
            starsHtml += '<svg class="star-icon filled" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/></svg>';
        }

        // Empty stars
        for (let i = 0; i < emptyStars; i++) {
            starsHtml += '<svg class="star-icon empty" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/></svg>';
        }

        return starsHtml;
    }

    getInitials(firstName, lastName) {
        const first = (firstName || '').charAt(0).toUpperCase();
        const last = (lastName || '').charAt(0).toUpperCase();
        return first + last || 'U';
    }

    formatCommentDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;

        return this.formatDateWithOrdinal(dateString);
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

    updateStarDisplay(rating) {
        const starButtons = document.querySelectorAll('.star-btn');
        starButtons.forEach((btn, index) => {
            if (index < rating) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    async handleRating(rating) {
        if (!this.book) return;

        this.userRating = rating;

        // Update star display immediately
        this.updateStarDisplay(this.userRating);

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
            ratingMessage.textContent = messages[rating] || '';
        }

        // Send rating to backend
        try {
            const token = sessionStorage.getItem('userToken');

            console.log('Submitting rating:', {
                bookId: this.book.id,
                categoryName: this.book.categoryName || this.categoryName,
                rating: this.userRating
            });

            const response = await fetch(`${this.API_BASE}/ratings/rate-book`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    bookId: this.book.id,
                    categoryName: this.book.categoryName || this.categoryName,
                    rating: this.userRating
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

                this.showToast(`You rated this book ${this.userRating} ${this.userRating === 1 ? 'star' : 'stars'}`, 'success');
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

    async handleCommentSubmit() {
        const commentInput = document.getElementById('comment-input');
        if (!commentInput || !this.book) return;

        const commentText = commentInput.value.trim();

        // Validate comment
        if (!commentText) {
            this.showToast('Please write a comment', 'error');
            return;
        }

        if (this.userRating === 0) {
            this.showToast('Please rate the book before commenting', 'error');
            return;
        }

        const submitBtn = document.getElementById('submit-comment-btn');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Posting...';

        try {
            const token = sessionStorage.getItem('userToken');
            const response = await fetch(`${this.API_BASE}/ratings/comments`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    bookId: this.book.id,
                    categoryName: this.book.categoryName || this.categoryName,
                    comment: commentText,
                    rating: this.userRating
                })
            });

            if (response.ok) {
                this.showToast('Comment posted successfully', 'success');
                commentInput.value = '';

                // Update character counter
                const charCounter = document.getElementById('char-counter');
                if (charCounter) {
                    charCounter.textContent = '0/500 characters';
                }

                // Reload comments immediately (not silent, show any errors)
                await this.loadComments(false);
            } else {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || 'Failed to post comment');
            }
        } catch (error) {
            console.error('Error posting comment:', error);
            this.showToast('Failed to post comment. Please try again.', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Post Review';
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

        try {
            // Calculate individual book costs
            const subtotal = this.book.price * this.quantity;
            const handlingCharge = subtotal * 0.02; // 2% handling charge
            const gst = (subtotal + handlingCharge) * 0.18; // 18% GST
            const shipping = subtotal >= 1500 ? 0 : 80; // Free shipping if ₹1500+
            const total = subtotal + handlingCharge + gst + shipping;

            // Prepare buy now data
            const buyNowData = {
                book: {
                    bookId: this.book.id,
                    title: this.book.name,
                    author: this.book.author,
                    publisher: this.book.publisher,
                    categoryName: this.book.categoryName || this.categoryName,
                    price: this.book.price,
                },
                quantity: this.quantity,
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

            // Show toast and redirect
            this.showToast(
                `Proceeding to checkout - Total: ₹${total.toFixed(2)}`,
                'success'
            );

            // Redirect to buy page
            setTimeout(() => {
                window.location.href = `../../BuyBookPage/buyBook.html?bookId=${this.book.id}&category=${encodeURIComponent(this.book.categoryName || this.categoryName)}`;
            }, 800);

        } catch (error) {
            console.error('Error processing buy now:', error);
            this.showToast('Failed to process purchase. Please try again.', 'error');
        }
    }

    navigateBack() {
        // Stop polling when leaving the page
        this.stopCommentsPolling();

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

        // Rating stars - integer only, with hover feedback
        const starButtons = document.querySelectorAll('.star-btn');
        starButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const rating = parseInt(btn.getAttribute('data-rating'));
                this.handleRating(rating);
            });

            // Hover effect - show visual feedback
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
                this.updateStarDisplay(this.userRating);
            });
        }

        // Comment submission
        const submitCommentBtn = document.getElementById('submit-comment-btn');
        if (submitCommentBtn) {
            submitCommentBtn.addEventListener('click', () => this.handleCommentSubmit());
        }

        // Character count for comment
        const commentInput = document.getElementById('comment-input');
        const charCounter = document.getElementById('char-counter');
        if (commentInput && charCounter) {
            commentInput.addEventListener('input', () => {
                const charCount = commentInput.value.length;
                charCounter.textContent = `${charCount}/500 characters`;

                if (charCount > 500) {
                    charCounter.style.color = 'var(--warning)';
                } else {
                    charCounter.style.color = 'var(--text-secondary)';
                }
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

        // Stop polling when page is hidden/closed
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.stopCommentsPolling();
            } else {
                // Restart polling when page becomes visible again
                this.stopCommentsPolling(); // Clear any existing interval
                this.startCommentsPolling();
                // Immediately load comments when page becomes visible
                this.loadComments(true);
            }
        });

        // Clean up on page unload
        window.addEventListener('beforeunload', () => {
            this.stopCommentsPolling();
        });
    }

    getOrdinalSuffix(day) {
        if (day > 3 && day < 21) return 'th';
        switch (day % 10) {
            case 1: return 'st';
            case 2: return 'nd';
            case 3: return 'rd';
            default: return 'th';
        }
    }

    formatDateWithOrdinal(dateString) {
        if (!dateString) return 'N/A';

        const date = new Date(dateString);
        const day = date.getDate();
        const month = date.toLocaleDateString('en-US', { month: 'short' });
        const year = date.getFullYear();

        return `${day}${this.getOrdinalSuffix(day)} ${month}, ${year}`;
    }

    formatDate(dateString) {
        if (!dateString) return 'N/A';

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
