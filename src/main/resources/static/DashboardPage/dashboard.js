// Dashboard JavaScript - BookVault

class DashboardManager {
    constructor() {
        this.isLoading = true;
        this.error = null;
        this.categories = [];
        this.userData = null;
        this.userName = '';
        this.userTenure = '';
        this.profilePicUrl = '';
        this.searchTimeout = null;
        this.isSearching = false;

        this.init();
    }

    async init() {
        try {
            // Wait for DOM and sidebar to load
            await this.waitForDOMAndSidebar();

            // Load user data and profile
            await this.loadUserData();

            // Setup event listeners
            this.setupEventListeners();

            // Setup search functionality
            this.setupSearch();

            // Update breadcrumb for dashboard
            this.updateBreadcrumb();

            // Load categories
            await this.loadCategories();

            // Hide loading screen and show dashboard
            this.hideLoadingScreen();

            // Show single welcome message after everything is loaded
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification(`Welcome back, ${this.userName}!`);
            }

        } catch (error) {
            console.error('Dashboard initialization error:', error);
            this.showError('Failed to initialize dashboard');
        }
    }

    async waitForDOMAndSidebar() {
        return new Promise((resolve) => {
            const checkReady = () => {
                if (document.getElementById('sidebar') && window.SidebarManager) {
                    resolve();
                } else {
                    setTimeout(checkReady, 100);
                }
            };
            checkReady();
        });
    }

    async loadUserData() {
        try {
            // Get user data from sessionStorage
            const userDataString = sessionStorage.getItem('userData');
            const token = sessionStorage.getItem('userToken');

            if (!userDataString || !token) {
                throw new Error('No user data found');
            }

            this.userData = JSON.parse(userDataString);

            // Store in sessionStorage for backward compatibility
            sessionStorage.setItem('currentUser', JSON.stringify(this.userData));


            // Set user name and tenure
            this.userName = `${this.userData.firstName} ${this.userData.lastName}`;
            this.userTenure = `Member since ${new Date(this.userData.createdAt || Date.now()).getFullYear()}`;

            // Update user info in UI
            this.updateUserInfo();

            // Load profile picture
            await this.loadProfilePicture();

        } catch (error) {
            console.error('Error loading user data:', error);
            this.userName = 'Guest User';
            this.userTenure = 'Welcome';
            this.updateUserInfo();
        }
    }

    async loadProfilePicture() {
        try {
            const response = await fetch('http://localhost:8080/api/v1/image/get-profile-pic', {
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

                // Convert blob → Base64
                const base64data = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result);
                    reader.onerror = reject;
                    reader.readAsDataURL(blob);
                });

                // Save to sessionStorage
                sessionStorage.setItem('profilePic', base64data);
                this.profilePicUrl = base64data;

                // Update avatar
                const avatarImg = document.getElementById('user-avatar');
                if (avatarImg) {
                    avatarImg.src = this.profilePicUrl;
                    avatarImg.onerror = () => {
                        avatarImg.src = this.getDefaultAvatar();
                    };
                }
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

    setupEventListeners() {
        // Theme toggle (using GlobalUtils)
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

        // Logout buttons
        const logoutHeaderBtn = document.getElementById('logout-header-btn');
        const logoutSidebarBtn = document.getElementById('logout-sidebar-btn');

        if (logoutHeaderBtn) {
            logoutHeaderBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showLogoutModal();
            });
        }

        // Listen for sidebar logout events
        window.addEventListener('sidebarLogout', () => {
            this.showLogoutModal();
        });

        // Modal events
        this.setupModalEvents();
    }

    setupSearch() {
        const searchInput = document.getElementById('search-input');
        const searchClear = document.getElementById('search-clear');
        const searchDropdown = document.getElementById('search-dropdown');
        const searchContainer = document.querySelector('.search-container');

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.trim();

                // Show/hide clear button
                if (searchClear) {
                    if (query) {
                        searchClear.classList.remove('hidden');
                    } else {
                        searchClear.classList.add('hidden');
                        this.hideSearchResults();
                    }
                }

                // Debounced search
                if (this.searchTimeout) {
                    clearTimeout(this.searchTimeout);
                }

                if (query.length >= 2) {
                    this.searchTimeout = setTimeout(() => {
                        this.performSearch(query);
                    }, 300);
                } else if (query.length === 0) {
                    this.hideSearchResults();
                }
            });

            searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    this.hideSearchResults();
                    searchInput.blur();
                }
            });
        }

        if (searchClear) {
            searchClear.addEventListener('click', () => {
                searchInput.value = '';
                searchClear.classList.add('hidden');
                this.hideSearchResults();
                searchInput.focus();
            });
        }

        // Click outside search container to close dropdown
        document.addEventListener('click', (e) => {
            if (searchContainer && !searchContainer.contains(e.target)) {
                this.hideSearchResults();
            }
        });
    }

    async performSearch(query) {
        if (this.isSearching) return;

        this.isSearching = true;
        this.showSearchLoading();

        try {
            const token = sessionStorage.getItem('userToken');
            if (!token) {
                throw new Error('No authentication token');
            }

            const response = await fetch(`http://localhost:8080/api/v1/search/all-search?query=${encodeURIComponent(query)}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const searchData = await response.json();
            console.log('Search results:', searchData);

            this.displaySearchResults(searchData, query);

        } catch (error) {
            console.error('Search error:', error);
            this.showSearchError('Failed to search books');
        } finally {
            this.isSearching = false;
        }
    }

    showSearchLoading() {
        const searchDropdown = document.getElementById('search-dropdown');
        const searchDropdownContent = document.getElementById('search-dropdown-content');

        if (searchDropdown && searchDropdownContent) {
            searchDropdownContent.innerHTML = `
                <div class="search-loading">
                    <div class="search-loading-spinner"></div>
                    <span>Searching books...</span>
                </div>
            `;
            searchDropdown.classList.remove('hidden');
        }
    }

    displaySearchResults(results, query) {
        const searchDropdown = document.getElementById('search-dropdown');
        const searchDropdownContent = document.getElementById('search-dropdown-content');

        if (!searchDropdown || !searchDropdownContent) return;

        if (!results || results.length === 0) {
            searchDropdownContent.innerHTML = `
                <div class="search-no-results">
                    <p>No books found matching "${query}"</p>
                    <p>Try different keywords or check spelling</p>
                </div>
            `;
        } else {
            const headerHtml = `
                <div class="search-dropdown-header">
                    ${results.length} result${results.length !== 1 ? 's' : ''} for "${query}"
                </div>
            `;

            const resultsHtml = results.map(book => {
                const imageHtml = book.image
                    ? `<img src="data:image/jpeg;base64,${book.image}" alt="${book.bookName || 'Book cover'}" class="search-result-image" onerror="this.outerHTML='<div class=\\"search-result-fallback\\">📚</div>'">`
                    : `<div class="search-result-fallback">📚</div>`;

                return `
                    <div class="search-result-item" data-book-id="${book.id || ''}" data-book-title="${book.bookName || ''}">
                        ${imageHtml}
                        <div class="search-result-info">
                            <div class="search-result-title" data-book-id="${book.id || ''}" data-book-title="${book.bookName || ''}">${book.bookName || 'Unknown Title'}</div>
                            <div class="search-result-author">${book.author || 'unknown author'}</div>
                        </div>
                    </div>
                `;
            }).join('');

            searchDropdownContent.innerHTML = headerHtml + resultsHtml;

            // Add click listeners to book titles only
            searchDropdownContent.querySelectorAll('.search-result-title').forEach(title => {
                title.addEventListener('click', (e) => {
                    e.stopPropagation(); // Prevent event bubbling
                    const bookTitle = title.dataset.bookTitle;
                    const bookId = title.dataset.bookId;

                    if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                        window.GlobalUtils.showNotification(`Opening ${bookTitle}`);
                    }

                    // Store book data for navigation
                    sessionStorage.setItem('selectedBook', JSON.stringify({
                        id: bookId,
                        title: bookTitle
                    }));

                    // Here you would navigate to book details page
                    console.log('Opening book:', { id: bookId, title: bookTitle });
                    // window.location.href = `../BookDetailsPage/bookDetails.html?id=${bookId}`;

                    this.hideSearchResults();
                });
            });
        }

        searchDropdown.classList.remove('hidden');
    }

    showSearchError(message) {
        const searchDropdown = document.getElementById('search-dropdown');
        const searchDropdownContent = document.getElementById('search-dropdown-content');

        if (searchDropdown && searchDropdownContent) {
            searchDropdownContent.innerHTML = `
                <div class="search-no-results">
                    <p>${message}</p>
                    <p>Please try again later</p>
                </div>
            `;
            searchDropdown.classList.remove('hidden');
        }
    }

    hideSearchResults() {
        const searchDropdown = document.getElementById('search-dropdown');
        if (searchDropdown) {
            searchDropdown.classList.add('hidden');
        }
    }

    getDefaultBookImage() {
        return `data:image/svg+xml;base64,${btoa(`
            <svg width="40" height="48" xmlns="http://www.w3.org/2000/svg">
                <rect width="40" height="48" fill="#f3f4f6" stroke="#e5e7eb" stroke-width="1" rx="3"/>
                <rect x="6" y="8" width="28" height="1.5" fill="#d1d5db" rx="0.5"/>
                <rect x="6" y="12" width="20" height="1.5" fill="#d1d5db" rx="0.5"/>
                <rect x="6" y="16" width="24" height="1.5" fill="#d1d5db" rx="0.5"/>
                <text x="20" y="32" font-family="Arial" font-size="8" fill="#9ca3af" text-anchor="middle">📚</text>
            </svg>
        `)}`;
    }

    updateBreadcrumb() {
        // For dashboard page, breadcrumb should show: Home Dashboard > Categories
        // Categories is active (current page)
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
                <div class="breadcrumb-item active">
                    <span>Categories</span>
                </div>
            `;
        }
    }

    setupModalEvents() {
        const modal = document.getElementById('logout-modal');
        const modalClose = document.getElementById('modal-close');
        const modalCancel = document.getElementById('modal-cancel');
        const modalConfirm = document.getElementById('modal-confirm');

        if (modalClose) {
            modalClose.addEventListener('click', () => this.hideLogoutModal());
        }

        if (modalCancel) {
            modalCancel.addEventListener('click', () => this.hideLogoutModal());
        }

        if (modalConfirm) {
            modalConfirm.addEventListener('click', () => this.handleLogout());
        }

        // Click outside to close
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideLogoutModal();
                }
            });
        }

        // Escape key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
                this.hideLogoutModal();
            }
        });
    }

    showLogoutModal() {
        const modal = document.getElementById('logout-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    hideLogoutModal() {
        const modal = document.getElementById('logout-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    handleLogout() {
        this.hideLogoutModal();

        if (window.GlobalUtils && window.GlobalUtils.showNotification) {
            window.GlobalUtils.showNotification('Logging out...', 'info');
        }

        // Clear session storage
        sessionStorage.clear();

        // Redirect to sign in page
        setTimeout(() => {
            window.location.href = '../SignInPage/signIn.html';
        }, 1000);
    }

    async loadCategories() {
        try {
            // Show loading skeletons
            this.showLoadingSkeletons();

            // Fetch categories from backend
            const token = sessionStorage.getItem('userToken');
            if (!token) throw new Error("No authentication token");

            const response = await fetch("http://localhost:8080/api/v1/category/count-by-categoryName", {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });

            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

            const backendCategories = await response.json();
            console.log("Backend categories:", backendCategories);

            // Map categories using backend Base64 images
            this.categories = backendCategories.map((cat, index) => ({
                id: index + 1,
                name: cat.categoryName,
                description: cat.description,
                count: cat.count,
                imageUrl: cat.base64Image
                    ? `data:image/jpeg;base64,${cat.base64Image}`
                    : "../assets/defBookCover.jpg"
            }));

            // Render categories
            this.renderCategories();

        } catch (error) {
            console.error("Error loading categories:", error);

            // Fallback: empty list if API fails
            this.categories = [];
            this.renderCategories();
        }
    }

    showLoadingSkeletons() {
        const grid = document.getElementById('categories-grid');
        if (grid) {
            grid.innerHTML = '';

            // Create 12 skeleton cards to match all categories
            for (let i = 0; i < 12; i++) {
                const skeleton = this.createSkeletonCard();
                grid.appendChild(skeleton);
            }
        }
    }

    createSkeletonCard() {
        const card = document.createElement('div');
        card.className = 'category-skeleton';
        card.innerHTML = `
            <div class="skeleton-image"></div>
            <div class="skeleton-content">
                <div class="skeleton-title"></div>
                <div class="skeleton-description"></div>
                <div class="skeleton-count"></div>
            </div>
        `;
        return card;
    }

    renderCategories() {
        const grid = document.getElementById('categories-grid');
        if (grid) {
            grid.innerHTML = '';

            this.categories.forEach((category, index) => {
                const card = this.createCategoryCard(category);
                grid.appendChild(card);

                // Add staggered animation
                setTimeout(() => {
                    card.classList.add('loaded');
                }, index * 100);
            });
        }
    }

    createCategoryCard(category) {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `
            <img src="${category.imageUrl}"
                 alt="${category.name}"
                 class="category-image"
                 onerror="this.src='data:image/svg+xml;base64,${btoa(`
                    <svg width="320" height="160" xmlns="http://www.w3.org/2000/svg">
                        <rect width="100%" height="100%" fill="#f3f4f6"/>
                        <text x="50%" y="50%" font-family="Arial" font-size="14" fill="#9ca3af" text-anchor="middle" dy=".3em">Image not available</text>
                    </svg>
                 `)}'">
            <div class="category-content">
                <h3 class="category-name">${category.name}</h3>
                <p class="category-description">${category.description}</p>
                <span class="category-count">${category.count} ${category.count === 1 ? 'book' : 'books'}</span>
            </div>
        `;

        // Add click event
        card.addEventListener('click', () => {
            this.handleCategoryClick(category);
        });

        return card;
    }

    handleCategoryClick(category) {
        if (window.GlobalUtils && window.GlobalUtils.showNotification) {
            window.GlobalUtils.showNotification(`Opening ${category.name}`);
        }

        // Visual feedback
        const cards = document.querySelectorAll('.category-card');
        cards.forEach(card => {
            if (card.querySelector('.category-name').textContent === category.name) {
                card.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    card.style.transform = '';
                }, 150);
            }
        });
        setTimeout(() => {
            window.navigateToCategory(category.name);
        }, 200);
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        const dashboard = document.getElementById('dashboard');

        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
        }

        if (dashboard) {
            dashboard.classList.remove('hidden');
        }

        this.isLoading = false;
    }

    showError(message) {
        const errorScreen = document.getElementById('error-screen');
        const errorMessage = document.getElementById('error-message');
        const loadingScreen = document.getElementById('loading-screen');

        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
        }

        if (errorMessage) {
            errorMessage.textContent = message;
        }

        if (errorScreen) {
            errorScreen.classList.remove('hidden');
        }

        this.error = message;

        // Redirect to sign in after 3 seconds
        setTimeout(() => {
            window.location.href = '../SignInPage/signIn.html';
        }, 3000);
    }
}

// Function to create breadcrumb for category pages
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

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new DashboardManager();
});