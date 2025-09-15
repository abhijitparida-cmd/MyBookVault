class CategoryPage {
    constructor() {
        this.API_BASE = 'http://localhost:8080/api/v1';
        this.currentUser = null;
        this.currentCategory = null;
        this.books = [];
        this.filteredBooks = [];
        this.searchTimeout = null;
        this.editingBook = null;
        this.isSearching = false;
        this.searchDropdownVisible = false;
        this.userData = null;
        this.userName = '';
        this.userTenure = '';
        this.profilePicUrl = '';
        this.init();
    }

    async init() {
        try {
            if (!window.initializePage) {
                window.initializePage = function(pageName) {
                    console.log('initializePage called for', pageName);
                    return true;
                };
            }

            await this.loadUserData();
            await this.loadCategoryFromURL();
            await this.loadBooks();
            this.initializeEventListeners();
            this.initializeTheme();
            this.initializeSidebar();
            this.setupNavigation();
            this.hideLoadingScreen();
        } catch (error) {
            console.error('Initialization failed:', error);
            this.showErrorScreen('Failed to load category page');
        }
    }

    // ==============================
    // USER DATA & PROFILE MANAGEMENT
    // ==============================

    async loadUserData() {
        try {
            // Get user data from sessionStorage (same as dashboard.js)
            const userDataString = sessionStorage.getItem('userData');
            const token = sessionStorage.getItem('userToken');

            if (!userDataString || !token) {
                throw new Error('No user data found');
            }

            this.userData = JSON.parse(userDataString);

            // Set user name and tenure (same as dashboard.js)
            this.userName = `${this.userData.firstName} ${this.userData.lastName}`;
            this.userTenure = `Member since ${new Date(this.userData.createdAt || Date.now()).getFullYear()}`;

            // Load profile picture from sessionStorage or API (same as dashboard.js)
            await this.loadProfilePicture();

            // Update user info in UI
            this.updateUserInfo();

        } catch (error) {
            console.error('Error loading user data:', error);
            this.userName = 'Guest User';
            this.userTenure = 'Welcome';
            this.updateUserInfo();
        }
    }

    async loadProfilePicture() {
        try {
            // First try to get from sessionStorage
            const cachedProfilePic = sessionStorage.getItem('profilePic');
            if (cachedProfilePic) {
                this.profilePicUrl = cachedProfilePic;
                this.updateUserAvatar();
                return;
            }

            // If not cached, fetch from API (same as dashboard.js)
            const response = await fetch(`${this.API_BASE}/image/get-profile-pic`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${sessionStorage.getItem('userToken')}`
                },
                body: JSON.stringify({
                    username: this.userData.username
                })
            });

            if (response.ok) {
                const blob = await response.blob();

                // Convert blob → Base64 (same as dashboard.js)
                const base64data = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result);
                    reader.onerror = reject;
                    reader.readAsDataURL(blob);
                });

                // Save to sessionStorage
                sessionStorage.setItem('profilePic', base64data);
                this.profilePicUrl = base64data;

                this.updateUserAvatar();
            } else {
                this.setDefaultAvatar();
            }
        } catch (error) {
            console.error('Error loading profile picture:', error);
            this.setDefaultAvatar();
        }
    }

    updateUserInfo() {
        const userNameElement = document.getElementById('user-name');
        const userTenureElement = document.getElementById('user-tenure');

        if (userNameElement) {
            userNameElement.textContent = this.userName;
        }

        if (userTenureElement) {
            userTenureElement.textContent = this.userTenure;
        }

        this.updateUserAvatar();
        this.updateAdminUI();
    }

    updateUserAvatar() {
        const avatarImg = document.getElementById('user-avatar');
        if (avatarImg) {
            if (this.profilePicUrl) {
                avatarImg.src = this.profilePicUrl;
                avatarImg.onerror = () => {
                    avatarImg.src = this.getDefaultAvatar();
                };
            } else {
                avatarImg.src = this.getDefaultAvatar();
            }
        }
    }

    setDefaultAvatar() {
        const avatarImg = document.getElementById('user-avatar');
        if (avatarImg) {
            avatarImg.src = this.getDefaultAvatar();
        }
    }

    getDefaultAvatar() {
        const initials = this.userName.split(' ').map(n => n[0]).join('').toUpperCase();
        return `data:image/svg+xml;base64,${btoa(`
            <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                <circle cx="20" cy="20" r="20" fill="#6366f1"/>
                <text x="20" y="26" font-family="Arial, sans-serif" font-size="14" fill="white" text-anchor="middle" font-weight="bold">${initials}</text>
            </svg>
        `)}`;
    }

    updateAdminUI() {
        const adminActions = document.getElementById('admin-actions');
        const emptyAddBookBtn = document.getElementById('empty-add-book-btn');

        if (this.userData && this.userData.role === 'ADMIN') {
            if (adminActions) adminActions.style.display = 'flex';
            if (emptyAddBookBtn) emptyAddBookBtn.classList.remove('hidden');
        } else {
            if (adminActions) adminActions.style.display = 'none';
            if (emptyAddBookBtn) emptyAddBookBtn.classList.add('hidden');
        }
    }

    // ==============================
    // CATEGORY MANAGEMENT
    // ==============================

    async loadCategoryFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        const categoryName = urlParams.get('category');
        const bookId = urlParams.get('bookId'); // <-- get bookId

        if (!categoryName) {
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('No category specified', 'error');
            }
            setTimeout(() => {
                window.location.href = '../DashboardPage/dashboard.html';
            }, 2000);
            return;
        }

        this.currentCategory = {
            name: categoryName,
            description: `Explore ${categoryName.toLowerCase()} books and stories`
        };

        this.updateCategoryDisplay();

        // If a bookId is in URL, open the book after loading books
        if (bookId) {
            await this.loadBooks(); // ensure books are loaded
            const bookToOpen = this.books.find(b => b.id == bookId);
            if (bookToOpen) {
                this.handleBookClick(bookToOpen);
            }
        } else {
            await this.loadBooks(); // load books normally
        }
    }

    updateCategoryDisplay() {
        const categoryTitle = document.getElementById('category-title');
        const categoryDescription = document.getElementById('category-description');
        const categoryBreadcrumb = document.getElementById('category-name-breadcrumb');
        const searchInput = document.getElementById('search-input');

        if (categoryTitle) categoryTitle.textContent = this.currentCategory.name;
        if (categoryDescription) categoryDescription.textContent = this.currentCategory.description;
        if (categoryBreadcrumb) categoryBreadcrumb.textContent = this.currentCategory.name;
        if (searchInput) {
            searchInput.placeholder = `Search books in ${this.currentCategory.name}...`;
        }

        // Update page title
        document.title = `BookVault - ${this.currentCategory.name}`;

        // Update sidebar category name
        const currentCategoryName = document.getElementById('current-category-name');
        if (currentCategoryName) {
            currentCategoryName.textContent = this.currentCategory.name;
        }
    }

    // ==============================
    // BOOKS API & DATA MANAGEMENT
    // ==============================

    async loadBooks() {
        try {
            const token = sessionStorage.getItem('userToken');
            const response = await fetch(`${this.API_BASE}/books/get-books-by-category`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    categoryName: this.currentCategory.name
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            // Map backend BooksDto to frontend format
            this.books = (data.books || []).map(book => this.mapBookFromDto(book));
            this.filteredBooks = [...this.books];

            await this.loadUserFavorites();
            this.renderBooks();
            this.updateBookCount();

        } catch (error) {
            console.error('Failed to load books:', error);
            this.books = [];
            this.filteredBooks = [];
            this.renderBooks();
            this.updateBookCount();

            // Show error but don't break the page
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Unable to fetch books from server', 'error');
            }
        }
    }

    mapBookFromDto(bookDto) {
        return {
            id: bookDto.bookId,
            name: bookDto.title,
            author: bookDto.author,
            price: bookDto.price,
            rating: bookDto.rating,
            coverImage: bookDto.base64CoverBookImage,
            bookPdf: bookDto.base64Pdf,
            uploadedAt: bookDto.createdAt,
            categoryName: bookDto.categoryName,
            uploadedBy: bookDto.userDto?.firstName ?
                `${bookDto.userDto.firstName} ${bookDto.userDto.lastName}`.trim() :
                'Unknown',
            isFavorited: false // Will be updated by loadUserFavorites
        };
    }

    async loadUserFavorites() {
        try {
            const token = sessionStorage.getItem('userToken');
            const categoryName = this.currentCategory?.name;

            if (!categoryName) {
                console.warn("No category set for loading favorites.");
                return;
            }

            const response = await fetch(
                `${this.API_BASE}/favorites/get-user-favorites/${categoryName}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            if (response.ok) {
                const data = await response.json();
                const favoriteBookIds = data.favorites?.map(fav => fav.bookId) || [];

                this.books.forEach(book => {
                    book.isFavorited = favoriteBookIds.includes(book.id);
                });

                // refresh filteredBooks so UI updates
                this.filteredBooks = [...this.books];
            }
        } catch (error) {
            console.error('Failed to load favorites:', error);
        }
    }

    // ==============================
    // BOOK RENDERING & UI
    // ==============================

    renderBooks() {
        const booksGrid = document.getElementById('books-grid');
        const emptyState = document.getElementById('empty-state');

        if (!booksGrid) return;

        // Clear existing content
        booksGrid.innerHTML = '';

        // Add admin's add book card first if admin
        if (this.userData && this.userData.role === 'ADMIN') {
            const addBookCard = this.createAddBookCard();
            booksGrid.appendChild(addBookCard);
        }

        if (this.filteredBooks.length === 0) {
            if (emptyState) {
                emptyState.classList.remove('hidden');
                const emptyDescription = document.getElementById('empty-description');
                if (emptyDescription) {
                    emptyDescription.textContent = (this.userData && this.userData.role === 'ADMIN')
                        ? "Get started by adding the first book to this category."
                        : "No books available for this category.";
                }
            }
            return;
        }

        if (emptyState) {
            emptyState.classList.add('hidden');
        }

        this.filteredBooks.forEach(book => {
            const bookCard = this.createBookCard(book);
            booksGrid.appendChild(bookCard);
        });
    }

    createAddBookCard() {
        const card = document.createElement('div');
        card.className = 'add-book-card';
        card.innerHTML = `
            <div class="add-book-content">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19"/>
                    <line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                <h3>Add New Book</h3>
                <p>Click to add a new book to this category</p>
            </div>
        `;

        card.addEventListener('click', () => this.showBookModal());
        return card;
    }

    createBookCard(book) {
        const isNew = this.isBookNew(book.uploadedAt);

        const card = document.createElement('div');
        card.className = 'book-card';
        card.setAttribute('data-book-id', book.id);

        // Handle BLOB/Base64 image
        const coverImageUrl = book.coverImage ?
            (book.coverImage.startsWith('data:') ? book.coverImage : `data:image/jpeg;base64,${book.coverImage}`) : '';

        card.innerHTML = `
            <div class="book-card-image">
                ${coverImageUrl ?
                    `<img src="${coverImageUrl}" alt="${this.escapeHtml(book.name)}" class="book-cover" onerror="this.outerHTML='<div class=\\"book-cover-fallback\\">📖</div>'">` :
                    `<div class="book-cover-fallback">📖</div>`
                }
                ${isNew ? '<div class="new-badge">New</div>' : ''}
                <div class="book-actions">
                    <button class="book-action-btn favorite-btn ${book.isFavorited ? 'favorited' : ''}" data-action="favorite" data-book-id="${book.id}">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M12 21s-6-4.35-10-10c0-5.25 4-7 6-7s4 2 4 2 2-2 4-2 6 1.75 6 7c-4 5.65-10 10-10 10z"/>
                        </svg>
                    </button>
                    ${(this.userData && this.userData.role === 'ADMIN') ? `
                        <button class="book-action-btn edit-btn" data-action="edit" data-book-id="${book.id}">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="m18 2 4 4-14 14H4v-4L18 2z"/>
                            </svg>
                        </button>
                        <button class="book-action-btn delete-btn" data-action="delete" data-book-id="${book.id}">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3,6 5,6 21,6"/>
                                <path d="m19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            </svg>
                        </button>
                    ` : ''}
                </div>
            </div>
            <div class="book-info">
                <h3 class="book-title">${this.escapeHtml(book.name)}</h3>
                <p class="book-author">by ${this.escapeHtml(book.author)}</p>

                <div class="book-meta">
                    <span class="book-price">$${parseFloat(book.price).toFixed(2)}</span>
                    ${book.rating ? `
                        <div class="book-rating">
                            <span class="rating-stars">★</span>
                            <span>${book.rating}</span>
                        </div>
                    ` : ''}
                </div>
                <div class="book-footer">
                    <div class="book-uploaded-by">
                        <span>Upload By ${this.escapeHtml(book.uploadedBy)}</span>
                        <span>${this.formatDate(book.uploadedAt)}</span>
                    </div>
                </div>
            </div>
        `;

        // Add click event for opening book
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.book-action-btn')) {
                this.handleBookClick(book);
            }
        });

        // Add event listeners for action buttons
        card.querySelectorAll('.book-action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = btn.getAttribute('data-action');
                const bookId = btn.getAttribute('data-book-id');
                this.handleBookAction(action, bookId);
            });
        });

        return card;
    }

    // ==============================
    // BOOK ACTIONS (CRUD & FAVORITES)
    // ==============================

    handleBookClick(book) {
        if (window.GlobalUtils && window.GlobalUtils.showNotification) {
            window.GlobalUtils.showNotification(`Showing "${book.name}" by ${book.author}`, 'info');
        }

        // Highlight the book card
        const bookCard = document.querySelector(`.book-card[data-book-id="${book.id}"]`);
        if (bookCard) {
            // Scroll into view
            bookCard.scrollIntoView({ behavior: 'smooth', block: 'center' });

            // Add glow class
            bookCard.classList.add('highlight-glow');

            // Remove the highlight after animation ends
            setTimeout(() => {
                bookCard.classList.remove('highlight-glow');
            }, 2000);
        }
    }

    async handleBookAction(action, bookId) {
        const book = this.books.find(b => b.id == bookId);
        if (!book) return;

        switch (action) {
            case 'favorite':
                await this.toggleFavorite(bookId);
                break;
            case 'edit':
                this.editBook(book);
                break;
            case 'delete':
                this.showDeleteModal(book);
                break;
        }
    }

    async toggleFavorite(bookId) {
        try {
            const book = this.books.find(b => b.id == bookId);
            if (!book) return;

            const token = sessionStorage.getItem('userToken');
            const endpoint = book.isFavorited ? 'remove-from-favorites' : 'add-to-favorites';

            const response = await fetch(`${this.API_BASE}/favorites/${endpoint}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    bookId: bookId
                })
            });

            if (response.ok) {
                book.isFavorited = !book.isFavorited;
                this.renderBooks();
                if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                    window.GlobalUtils.showNotification(
                        `"${book.name}" ${book.isFavorited ? 'added to' : 'removed from'} your favorites`,
                        'success'
                    );
                }
            } else {
                throw new Error('Failed to update favorite status');
            }
        } catch (error) {
            console.error('Failed to toggle favorite:', error);
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Failed to update favorite status', 'error');
            }
        }
    }

    editBook(book) {
        this.editingBook = book;
        this.showBookModal(book);
    }

    showDeleteModal(book) {
        const modal = document.getElementById('delete-modal');
        const message = document.getElementById('delete-message');

        if (message) {
            message.textContent = `Are you sure you want to delete "${book.name}"? This action cannot be undone.`;
        }

        modal.classList.remove('hidden');

        const confirmBtn = document.getElementById('delete-confirm');
        const newConfirmBtn = confirmBtn.cloneNode(true);
        confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);

        newConfirmBtn.addEventListener('click', () => {
            this.deleteBook(book.id);
        });
    }

    async deleteBook(bookId) {
        const confirmBtn = document.getElementById('delete-confirm');
        const deleteText = document.getElementById('delete-text');
        const deleteSpinner = document.getElementById('delete-spinner');

        try {
            confirmBtn.disabled = true;
            deleteText.textContent = 'Deleting...';
            deleteSpinner.classList.remove('hidden');

            const token = sessionStorage.getItem('userToken');
            const response = await fetch(`${this.API_BASE}/books/delete-book`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    bookId: bookId,
                    categoryName: this.currentCategory.name
                })
            });

            if (response.ok) {
                this.books = this.books.filter(b => b.id != bookId);
                this.filteredBooks = this.filteredBooks.filter(b => b.id != bookId);

                this.hideDeleteModal();
                this.renderBooks();
                this.updateBookCount();

                if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                    window.GlobalUtils.showNotification('The book has been removed from the category', 'success');
                }
            } else {
                throw new Error('Failed to delete book');
            }
        } catch (error) {
            console.error('Failed to delete book:', error);
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Failed to delete book', 'error');
            }
        } finally {
            confirmBtn.disabled = false;
            deleteText.textContent = 'Delete Book';
            deleteSpinner.classList.add('hidden');
        }
    }

    // ==============================
    // BOOK MODAL & FORM MANAGEMENT
    // ==============================

    showBookModal(book = null) {
        const modal = document.getElementById('book-modal');
        const modalTitle = document.getElementById('modal-title');
        const saveText = document.getElementById('save-text');
        const form = document.getElementById('book-form');

        this.editingBook = book;

        if (book) {
            modalTitle.textContent = 'Edit Book';
            saveText.textContent = 'Update Book';
            this.populateBookForm(book);
        } else {
            modalTitle.textContent = 'Add New Book';
            saveText.textContent = 'Add Book';
            form.reset();
            this.clearPreviews();
        }

        modal.classList.remove('hidden');
    }

    populateBookForm(book) {
        document.getElementById('book-name').value = book.name || '';
        document.getElementById('book-author').value = book.author || '';
        document.getElementById('book-price').value = book.price || '';

        if (book.coverImage) {
            const coverPreview = document.getElementById('cover-preview');
            const coverPreviewImg = document.getElementById('cover-preview-img');

            const imageUrl = book.coverImage.startsWith('data:') ? book.coverImage : `data:image/jpeg;base64,${book.coverImage}`;
            coverPreviewImg.src = imageUrl;
            coverPreview.classList.remove('hidden');
        }

        if (book.bookPdf) {
            const pdfPreview = document.getElementById('pdf-preview');
            const pdfName = document.getElementById('pdf-name');
            const pdfStatus = document.getElementById('pdf-status');

            pdfName.textContent = 'PDF Available';
            pdfStatus.className = 'pdf-status success';
            pdfStatus.textContent = '✓ PDF Uploaded';
            pdfPreview.classList.remove('hidden');
        }
    }

    async saveBook() {
        const saveBtn = document.getElementById('modal-save');
        const saveText = document.getElementById('save-text');
        const saveSpinner = document.getElementById('save-spinner');
        const form = document.getElementById('book-form');

        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        try {
            saveBtn.disabled = true;
            saveText.textContent = this.editingBook ? 'Updating...' : 'Adding...';
            saveSpinner.classList.remove('hidden');

            const formData = new FormData();
            formData.append('title', document.getElementById('book-name').value);
            formData.append('author', document.getElementById('book-author').value);
            formData.append('price', document.getElementById('book-price').value);
            formData.append('categoryName', this.currentCategory.name);

            if (this.editingBook) {
                formData.append('bookId', this.editingBook.id);
            }

            const coverFile = document.getElementById('book-cover').files[0];
            if (coverFile) {
                formData.append('coverImage', coverFile);
            }

            const pdfFile = document.getElementById('book-pdf').files[0];
            if (pdfFile) {
                formData.append('bookPdf', pdfFile);
            }

            const token = sessionStorage.getItem('userToken');
            const endpoint = this.editingBook ? 'update-book' : 'add-new-book';

            const response = await fetch(`${this.API_BASE}/books/${endpoint}`, {
                method: this.editingBook ? 'PUT' : 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                    // Don't set Content-Type for FormData
                },
                body: formData
            });

            if (response.ok) {
                const data = await response.json();
                const newBook = this.mapBookFromDto(data.book || data);

                if (this.editingBook) {
                    const index = this.books.findIndex(b => b.id == this.editingBook.id);
                    if (index !== -1) {
                        this.books[index] = { ...newBook, isFavorited: this.books[index].isFavorited };
                    }
                } else {
                    this.books.unshift({ ...newBook, isFavorited: false });
                }

                this.filteredBooks = [...this.books];
                this.hideBookModal();
                this.renderBooks();
                this.updateBookCount();

                const action = this.editingBook ? 'updated' : 'added';
                if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                    window.GlobalUtils.showNotification(`"${newBook.name}" has been ${action} successfully`, 'success');
                }
            } else {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `Failed to ${this.editingBook ? 'update' : 'add'} book`);
            }
        } catch (error) {
            console.error('Failed to save book:', error);
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification(error.message, 'error');
            }
        } finally {
            saveBtn.disabled = false;
            saveText.textContent = this.editingBook ? 'Update Book' : 'Add Book';
            saveSpinner.classList.add('hidden');
        }
    }

    // ==============================
    // SEARCH FUNCTIONALITY
    // ==============================

    async performSearch(query) {
        if (!query.trim()) {
            this.filteredBooks = [...this.books];
            this.hideSearchDropdown();
            this.renderBooks();
            return;
        }

        this.isSearching = true;
        this.showSearchLoading();

        setTimeout(() => {
            const results = this.books.filter(book =>
                book.name.toLowerCase().includes(query.toLowerCase()) ||
                book.author.toLowerCase().includes(query.toLowerCase())
            );

            this.showSearchResults(results);
            this.isSearching = false;
        }, 300);
    }

    showSearchLoading() {
        const dropdown = document.getElementById('search-dropdown');
        const content = document.getElementById('search-dropdown-content');

        content.innerHTML = `
            <div class="search-loading">
                <div class="search-loading-spinner"></div>
                <span>Searching...</span>
            </div>
        `;

        dropdown.classList.remove('hidden');
        this.searchDropdownVisible = true;
    }

    showSearchResults(results) {
        const dropdown = document.getElementById('search-dropdown');
        const content = document.getElementById('search-dropdown-content');

        // Clear existing content
        content.innerHTML = '';

        if (results.length === 0) {
            const noResults = document.createElement('div');
            noResults.className = 'search-no-results';
            noResults.innerHTML = `
                <p>No books found</p>
                <p>Try searching with different keywords</p>
            `;
            content.appendChild(noResults);
        } else {
            const header = document.createElement('div');
            header.className = 'search-dropdown-header';
            header.textContent = `Search Results (${results.length})`;
            content.appendChild(header);

            results.forEach(book => {
                const item = document.createElement('div');
                item.className = 'search-result-item';

                // Cover image handling
                const coverImageUrl = book.coverImage
                    ? (book.coverImage.startsWith('data:') ? book.coverImage : `data:image/jpeg;base64,${book.coverImage}`)
                    : null;

                item.innerHTML = `
                    <div class="search-result-left">
                        ${coverImageUrl
                            ? `<img src="${coverImageUrl}" alt="${this.escapeHtml(book.name)}" class="search-result-image" onerror="this.outerHTML='<div class=\\'search-result-fallback\\'>📖</div>'">`
                            : `<div class="search-result-fallback">📖</div>`
                        }
                    </div>
                    <div class="search-result-info">
                        <h4 class="search-result-title">${this.escapeHtml(book.name)}</h4>
                        <p class="search-result-author">by ${this.escapeHtml(book.author)}</p>
                    </div>
                    <div class="search-result-price">$${parseFloat(book.price).toFixed(2)}</div>
                `;

                // Click opens book
                item.addEventListener('click', () => {
                    this.handleBookClick(book);
                    this.hideSearchDropdown();
                });

                content.appendChild(item);
            });
        }

        dropdown.classList.remove('hidden');
        this.searchDropdownVisible = true;
    }

    hideSearchDropdown() {
        const dropdown = document.getElementById('search-dropdown');
        dropdown.classList.add('hidden');
        this.searchDropdownVisible = false;
    }

    // ==============================
    // NAVIGATION & BREADCRUMB
    // ==============================

    setupNavigation() {
        // Back to dashboard navigation
        const categoriesBreadcrumb = document.getElementById('categories-breadcrumb');
        if (categoriesBreadcrumb) {
            categoriesBreadcrumb.addEventListener('click', () => {
                window.location.href = '../DashboardPage/dashboard.html';
            });
        }

        // Create breadcrumb navigation
        this.updateBreadcrumb();
    }

    updateBreadcrumb() {
        const breadcrumb = document.querySelector('.breadcrumb');
        if (breadcrumb && this.currentCategory) {
            breadcrumb.innerHTML = `
                <div class="breadcrumb-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                        <polyline points="9,22 9,12 15,12 15,22"/>
                    </svg>
                    <span>Dashboard</span>
                </div>
                <svg class="chevron-right" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="9,18 15,12 9,6"/>
                </svg>
                <div id="categories-breadcrumb" class="breadcrumb-item clickable">
                    <span>Categories</span>
                </div>
                <svg class="chevron-right" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="9,18 15,12 9,6"/>
                </svg>
                <div class="breadcrumb-item active">
                    <span id="category-name-breadcrumb">${this.currentCategory.name}</span>
                </div>
            `;

            // Re-add click handler for categories breadcrumb
            const updatedCategoriesBreadcrumb = document.getElementById('categories-breadcrumb');
            if (updatedCategoriesBreadcrumb) {
                updatedCategoriesBreadcrumb.addEventListener('click', () => {
                    window.location.href = '../DashboardPage/dashboard.html';
                });
            }
        }
    }

    // ==============================
    // UTILITY & HELPER FUNCTIONS
    // ==============================

    isBookNew(uploadedAt) {
        const uploadDate = new Date(uploadedAt);
        const now = new Date();
        const diffTime = Math.abs(now - uploadDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 15;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&")
            .replace(/</g, "<")
            .replace(/>/g, ">")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    updateBookCount() {
        const bookCount = document.getElementById('book-count');
        if (bookCount) {
            const count = this.filteredBooks.length;
            bookCount.textContent = `${count} ${count === 1 ? 'book' : 'books'}`;
        }

        const lastUpdated = document.getElementById('last-updated');
        if (lastUpdated) {
            lastUpdated.textContent = `Updated ${this.formatDate(new Date())}`;
        }
    }

    // ==============================
    // MODAL MANAGEMENT
    // ==============================

    hideBookModal() {
        const modal = document.getElementById('book-modal');
        modal.classList.add('hidden');
        this.clearPreviews();
        this.editingBook = null;
    }

    hideDeleteModal() {
        const modal = document.getElementById('delete-modal');
        modal.classList.add('hidden');
    }

    clearPreviews() {
        const coverPreview = document.getElementById('cover-preview');
        const pdfPreview = document.getElementById('pdf-preview');

        if (coverPreview) coverPreview.classList.add('hidden');
        if (pdfPreview) pdfPreview.classList.add('hidden');
    }

    // ==============================
    // THEME MANAGEMENT
    // ==============================

    initializeTheme() {
        // Theme is handled by global.js (same as dashboard.js)
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle && window.GlobalUtils) {
            themeToggle.addEventListener('click', () => {
                const newTheme = document.body.classList.contains('dark') ? 'light' : 'dark';
                window.GlobalUtils.setTheme(newTheme);

                if (window.GlobalUtils.showNotification) {
                    window.GlobalUtils.showNotification(`Switched to ${newTheme} theme`);
                }
            });
        }
    }

    // ==============================
    // SIDEBAR MANAGEMENT
    // ==============================

    initializeSidebar() {
        const sidebarContainer = document.getElementById('sidebar-container');
        if (sidebarContainer) {
            fetch('../SideNavBar/sideBarCategory.html')
                .then(response => response.text())
                .then(html => {
                    sidebarContainer.innerHTML = html;

                    // Update category name in sidebar
                    setTimeout(() => {
                        if (window.categorySidebar) {
                            window.categorySidebar.updateCategoryInfo(this.currentCategory.name, this.currentCategory.description);
                        }
                    }, 100);
                })
                .catch(error => {
                    console.error('Failed to load sidebar:', error);
                });
        }
    }

    // ==============================
    // EVENT LISTENERS SETUP
    // ==============================

    initializeEventListeners() {
        // Search functionality
        this.setupSearchListeners();
        // Modal controls
        this.setupModalListeners();
        // File input previews
        this.setupFilePreviewListeners();
        // Navigation
        this.setupNavigationListeners();
        // Global event listeners
        this.setupGlobalListeners();
    }

    setupSearchListeners() {
        const searchInput = document.getElementById('search-input');
        const searchClear = document.getElementById('search-clear');

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.trim();

                if (query) {
                    searchClear?.classList.remove('hidden');
                } else {
                    searchClear?.classList.add('hidden');
                }

                clearTimeout(this.searchTimeout);
                this.searchTimeout = setTimeout(() => {
                    this.performSearch(query);
                }, 300);
            });

            searchInput.addEventListener('focus', () => {
                if (searchInput.value.trim()) {
                    this.performSearch(searchInput.value.trim());
                }
            });
        }

        if (searchClear) {
            searchClear.addEventListener('click', () => {
                searchInput.value = '';
                searchClear.classList.add('hidden');
                this.hideSearchDropdown();
                this.filteredBooks = [...this.books];
                this.renderBooks();
            });
        }
    }

    setupModalListeners() {
        // Add book buttons
        const addBookBtn = document.getElementById('add-book-btn');
        const emptyAddBookBtn = document.getElementById('empty-add-book-btn');

        [addBookBtn, emptyAddBookBtn].forEach(btn => {
            btn?.addEventListener('click', () => this.showBookModal());
        });

        // Book modal controls
        const modalClose = document.getElementById('modal-close');
        const modalCancel = document.getElementById('modal-cancel');
        const modalSave = document.getElementById('modal-save');

        modalClose?.addEventListener('click', () => this.hideBookModal());
        modalCancel?.addEventListener('click', () => this.hideBookModal());
        modalSave?.addEventListener('click', () => this.saveBook());

        // Delete modal controls
        const deleteModalClose = document.getElementById('delete-modal-close');
        const deleteCancel = document.getElementById('delete-cancel');

        deleteModalClose?.addEventListener('click', () => this.hideDeleteModal());
        deleteCancel?.addEventListener('click', () => this.hideDeleteModal());

        // Logout modal
        const logoutModalClose = document.getElementById('logout-modal-close');
        const logoutModalCancel = document.getElementById('logout-modal-cancel');
        const logoutModalConfirm = document.getElementById('logout-modal-confirm');

        logoutModalClose?.addEventListener('click', () => this.hideLogoutModal());
        logoutModalCancel?.addEventListener('click', () => this.hideLogoutModal());
        logoutModalConfirm?.addEventListener('click', () => this.performLogout());
    }

    setupFilePreviewListeners() {
        const coverInput = document.getElementById('book-cover');
        const pdfInput = document.getElementById('book-pdf');

        coverInput?.addEventListener('change', (e) => this.handleCoverImageChange(e));
        pdfInput?.addEventListener('change', (e) => this.handlePdfChange(e));

        const removeCover = document.getElementById('remove-cover');
        const removePdf = document.getElementById('remove-pdf');

        removeCover?.addEventListener('click', () => this.removeCoverPreview());
        removePdf?.addEventListener('click', () => this.removePdfPreview());
    }

    setupNavigationListeners() {
        // Logout functionality
        const logoutBtns = document.querySelectorAll('#logout-header-btn, #logout-sidebar-btn');
        logoutBtns.forEach(btn => {
            btn?.addEventListener('click', () => this.showLogoutModal());
        });

        // Mobile menu toggle
        const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
        mobileMenuToggle?.addEventListener('click', () => {
            if (window.categorySidebar) {
                window.categorySidebar.toggleMobile();
            }
        });

        const sidebarExpandBtn = document.getElementById('sidebar-expand-btn');
        sidebarExpandBtn?.addEventListener('click', () => {
            if (window.categorySidebar) {
                window.categorySidebar.expandSidebar();
            }
        });
    }

    setupGlobalListeners() {
        // Click outside search dropdown to close
        document.addEventListener('click', (e) => {
            const searchContainer = document.querySelector('.search-container');
            if (!searchContainer?.contains(e.target) && this.searchDropdownVisible) {
                this.hideSearchDropdown();
            }
        });

        // ESC key handling
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (this.searchDropdownVisible) {
                    this.hideSearchDropdown();
                }
            }
        });

        // Sidebar state changes
        document.addEventListener('sidebarStateChanged', (e) => {
            const { collapsed } = e.detail;
            const expandBtn = document.getElementById('sidebar-expand-btn');
            if (expandBtn) {
                if (collapsed && window.innerWidth >= 1024) {
                    expandBtn.classList.remove('hidden');
                } else {
                    expandBtn.classList.add('hidden');
                }
            }
        });
    }

    // ==============================
    // FILE HANDLING
    // ==============================

    handleCoverImageChange(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const coverPreview = document.getElementById('cover-preview');
                const coverPreviewImg = document.getElementById('cover-preview-img');

                coverPreviewImg.src = e.target.result;
                coverPreview.classList.remove('hidden');
            };
            reader.readAsDataURL(file);
        }
    }

    handlePdfChange(e) {
        const file = e.target.files[0];
        if (file) {
            const pdfPreview = document.getElementById('pdf-preview');
            const pdfName = document.getElementById('pdf-name');
            const pdfStatus = document.getElementById('pdf-status');

            pdfName.textContent = file.name;
            pdfStatus.className = 'pdf-status success';
            pdfStatus.textContent = '✓ PDF Selected';
            pdfPreview.classList.remove('hidden');
        }
    }

    removeCoverPreview() {
        const coverInput = document.getElementById('book-cover');
        const coverPreview = document.getElementById('cover-preview');

        coverInput.value = '';
        coverPreview.classList.add('hidden');
    }

    removePdfPreview() {
        const pdfInput = document.getElementById('book-pdf');
        const pdfPreview = document.getElementById('pdf-preview');

        pdfInput.value = '';
        pdfPreview.classList.add('hidden');
    }

    // ==============================
    // LOGOUT FUNCTIONALITY
    // ==============================

    showLogoutModal() {
        const modal = document.getElementById('logout-modal');
        modal.classList.remove('hidden');
    }

    hideLogoutModal() {
        const modal = document.getElementById('logout-modal');
        modal.classList.add('hidden');
    }

    performLogout() {
        this.hideLogoutModal();

        if (window.GlobalUtils && window.GlobalUtils.showNotification) {
            window.GlobalUtils.showNotification('Logging out...', 'info');
        }

        // Clear session storage (same as dashboard.js)
        sessionStorage.clear();

        // Redirect to sign in page
        setTimeout(() => {
            window.location.href = '../SignInPage/signIn.html';
        }, 1000);
    }

    // ==============================
    // SCREEN MANAGEMENT
    // ==============================

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        const categoryPage = document.getElementById('category-page');

        loadingScreen?.classList.add('hidden');
        categoryPage?.classList.remove('hidden');
    }

    showErrorScreen(message) {
        const loadingScreen = document.getElementById('loading-screen');
        const errorScreen = document.getElementById('error-screen');
        const errorMessage = document.getElementById('error-message');

        loadingScreen?.classList.add('hidden');
        if (errorMessage) errorMessage.textContent = message;
        errorScreen?.classList.remove('hidden');

        setTimeout(() => {
            window.location.href = '../DashboardPage/dashboard.html';
        }, 3000);
    }
}

// ==============================
// GLOBAL CATEGORY NAVIGATION HELPERS
// ==============================

// Global function for category navigation (used by dashboard)
window.navigateToCategory = function(categoryName) {
    if (!categoryName) {
        console.error('Category name is required');
        return;
    }

    // Show loading notification
    if (window.GlobalUtils && window.GlobalUtils.showNotification) {
        window.GlobalUtils.showNotification(`Loading ${categoryName} books...`, 'info');
    }

    // Navigate to category page with category parameter
    const categoryUrl = `category.html?category=${encodeURIComponent(categoryName)}`;
    window.location.href = categoryUrl;
};

// Create breadcrumb for category pages (used by dashboard.js)
window.createCategoryBreadcrumb = function(categoryName) {
    const breadcrumb = document.querySelector('.breadcrumb');
    if (breadcrumb) {
        breadcrumb.innerHTML = `
            <div class="breadcrumb-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                    <polyline points="9,22 9,12 15,12 15,22"/>
                </svg>
                <span>Dashboard</span>
            </div>
            <svg class="chevron-right" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="9,18 15,12 9,6"/>
            </svg>
            <div class="breadcrumb-item clickable" onclick="window.location.href='../DashboardPage/dashboard.html'">
                <span>Categories</span>
            </div>
            <svg class="chevron-right" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="9,18 15,12 9,6"/>
            </svg>
            <div class="breadcrumb-item active">
                <span>${categoryName}</span>
            </div>
        `;
    }
};

// ==============================
// INITIALIZATION
// ==============================

// Initialize the category page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CategoryPage();
});