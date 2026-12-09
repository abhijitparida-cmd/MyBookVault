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
        const searchDropdownContent = document.getElementById('search-dropdown-content');
        const searchContainer = document.querySelector('.search-container');

        if (!searchInput || !searchDropdown || !searchDropdownContent) return;

        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.trim();
            if (searchClear) searchClear.classList.toggle('hidden', !query);

            if (this.searchTimeout) clearTimeout(this.searchTimeout);

            if (query.length >= 2) {
                this.searchTimeout = setTimeout(() => this.performSearch(query), 300);
            } else {
                this.hideSearchResults();
            }
        });

        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideSearchResults();
                searchInput.blur();
            }
        });

        if (searchClear) {
            searchClear.addEventListener('click', () => {
                searchInput.value = '';
                searchClear.classList.add('hidden');
                this.hideSearchResults();
                searchInput.focus();
            });
        }

        document.addEventListener('click', (e) => {
            if (searchContainer && !searchContainer.contains(e.target)) {
                this.hideSearchResults();
            }
        });
    }

    async performSearch(query) {
        if (!query || query.length < 2) return;
        const token = sessionStorage.getItem('userToken');
        if (!token) return;

        this.showSearchLoading();

        try {
            const res = await fetch(`http://localhost:8080/api/v1/search/all-search?query=${encodeURIComponent(query)}`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!res.ok) throw new Error(`Search failed: ${res.status}`);

            const results = await res.json();
            this.displaySearchResults(results, query);

        } catch (err) {
            console.error(err);
            this.showSearchError('Failed to search books');
        }
    }

    showSearchLoading() {
        const searchDropdown = document.getElementById('search-dropdown');
        const searchDropdownContent = document.getElementById('search-dropdown-content');
        if (!searchDropdown || !searchDropdownContent) return;

        searchDropdownContent.innerHTML = `
            <div class="search-loading">
                <div class="search-loading-spinner"></div>
                <span>Searching books...</span>
            </div>
        `;
        searchDropdown.classList.remove('hidden');
    }

    displaySearchResults(results, query) {
        const searchDropdown = document.getElementById('search-dropdown');
        const searchDropdownContent = document.getElementById('search-dropdown-content');
        if (!searchDropdown || !searchDropdownContent) return;

        searchDropdownContent.innerHTML = '';

        if (!results || results.length === 0) {
            searchDropdownContent.innerHTML = `
                <div class="search-no-results">
                    <p>No books found</p>
                </div>
            `;
        } else {
            const header = document.createElement('div');
            header.className = 'search-dropdown-header';
            header.textContent = `${results.length} result${results.length !== 1 ? 's' : ''} for "${query}"`;
            searchDropdownContent.appendChild(header);

            results.forEach(book => {
                const item = document.createElement('div');
                item.className = 'search-result-item';

                // store book id and title safely
                item.dataset.bookId = book.id || '';
                item.dataset.bookTitle = book.title || '';

                const imgContainer = document.createElement('div');
                if (book.base64CoverBookImage) {
                    const img = document.createElement('img');
                    img.src = `data:image/jpeg;base64,${book.base64CoverBookImage}`;
                    img.alt = book.title || 'Book cover';
                    img.className = 'search-result-image';
                    img.onerror = () => {
                        const fallback = document.createElement('div');
                        fallback.className = 'search-result-fallback';
                        fallback.textContent = '📚';
                        img.replaceWith(fallback);
                    };
                    imgContainer.appendChild(img);
                } else {
                    const fallback = document.createElement('div');
                    fallback.className = 'search-result-fallback';
                    fallback.textContent = '📚';
                    imgContainer.appendChild(fallback);
                }

                const info = document.createElement('div');
                info.className = 'search-result-info';
                const title = document.createElement('div');
                title.className = 'search-result-title';
                title.textContent = book.title || 'Unknown Title';
                const author = document.createElement('div');
                author.className = 'search-result-author';
                author.textContent = book.author || 'unknown author';
                info.append(title, author);

                item.appendChild(imgContainer);
                item.appendChild(info);

                item.querySelector('.search-result-title').addEventListener('click', () => {
                    const category = book.categoryName || 'Unknown';
                    sessionStorage.setItem('selectedBook', JSON.stringify({
                        id: book.id,
                        title: book.title,
                        categoryName: category
                    }));

                    if (window.GlobalUtils?.showNotification) {
                        window.GlobalUtils.showNotification(`Opening ${book.title}`);
                    }

                    window.location.href = `../CategoryPage/category.html?category=${encodeURIComponent(category)}&bookId=${book.id}`;
                    this.hideSearchResults();
                });

                searchDropdownContent.appendChild(item);
            });
        }

        searchDropdown.classList.remove('hidden');
    }

    showSearchError(message) {
        const searchDropdown = document.getElementById('search-dropdown');
        const searchDropdownContent = document.getElementById('search-dropdown-content');
        if (!searchDropdown || !searchDropdownContent) return;

        searchDropdownContent.innerHTML = `
            <div class="search-no-results">
                <p>${message}</p>
                <p>Please try again later</p>
            </div>
        `;
        searchDropdown.classList.remove('hidden');
    }

    hideSearchResults() {
        const searchDropdown = document.getElementById('search-dropdown');
        if (searchDropdown) searchDropdown.classList.add('hidden');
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