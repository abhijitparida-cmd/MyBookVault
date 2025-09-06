class Dashboard {
    constructor() {
        this.sidebar = document.getElementById('sidebar');
        this.mainContent = document.getElementById('mainContent');
        this.sidebarToggle = document.getElementById('sidebarToggle');
        this.categoriesGrid = document.getElementById('categoriesGrid');
        this.sidebarBrand = document.getElementById('sidebarBrand');
        this.collapsedLogo = document.getElementById('collapsedLogo');

        this.categoryData = [
            {
                id: 1,
                name: 'Fiction',
                description: 'Explore imaginative stories and novels',
                image: 'https://images.unsplash.com/photo-1746913361326-01c3214c7540?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaWN0aW9uJTIwYm9va3MlMjBsaWJyYXJ5fGVufDF8fHx8MTc1NzA3MDMyNnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
                count: '2.5k books'
            },
            {
                id: 2,
                name: 'Non-Fiction',
                description: 'Educational and factual content',
                image: 'https://images.unsplash.com/photo-1658842042844-eeb5ad17b7d3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxub24lMjBmaWN0aW9uJTIwYm9va3N8ZW58MXx8fHwxNzU3MDcwMzI3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
                count: '1.8k books'
            },
            {
                id: 3,
                name: 'Stories',
                description: 'Short stories and collections',
                image: 'https://images.unsplash.com/photo-1720160644902-d447e3313b95?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdG9yeSUyMGJvb2tzJTIwY2hpbGRyZW58ZW58MXx8fHwxNzU3MDcwMzI3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
                count: '950 books'
            },
            {
                id: 4,
                name: 'Comics',
                description: 'Graphic novels and comic series',
                image: 'https://images.unsplash.com/photo-1620928572438-075c466c48da?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb21pYyUyMGJvb2tzJTIwY29sbGVjdGlvbnxlbnwxfHx8fDE3NTcwNzAzMjh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
                count: '720 books'
            },
            {
                id: 5,
                name: 'Novels',
                description: 'Classic and contemporary novels',
                image: 'https://images.unsplash.com/photo-1667132121361-50f87deb9d21?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbGFzc2ljJTIwbm92ZWxzJTIwYm9va3NoZWxmfGVufDF8fHx8MTc1NzA3MDMyOHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
                count: '3.2k books'
            }
        ];

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderCategories();
        this.loadSidebarState();
        this.updateMainContentMargin();

        // Integration with GlobalUtils
        if (window.GlobalUtils) {
            console.log('Dashboard initialized with GlobalUtils support');
        }
    }

    setupEventListeners() {
        // Sidebar toggle
        if (this.sidebarToggle) {
            this.sidebarToggle.addEventListener('click', () => this.toggleSidebar());
        }

        // Collapsed logo click to expand sidebar
        if (this.collapsedLogo) {
            this.collapsedLogo.addEventListener('click', () => this.expandSidebar());
        }

        // Navigation items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => this.handleNavigation(e));
        });

        // Category cards click handling
        document.addEventListener('click', (e) => {
            const categoryCard = e.target.closest('.category-card');
            if (categoryCard) {
                this.handleCategoryClick(categoryCard);
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));

        // Responsive sidebar handling
        window.addEventListener('resize', () => this.handleResize());

        // Initial resize check
        this.handleResize();
    }

    toggleSidebar() {
        if (!this.sidebar || !this.mainContent) return;

        const isCollapsed = this.sidebar.classList.toggle('collapsed');

        // Update main content margin
        this.updateMainContentMargin();

        // Save state to localStorage
        localStorage.setItem('sidebarCollapsed', isCollapsed.toString());

        // Show notification using GlobalUtils if available
        if (window.GlobalUtils && window.GlobalUtils.showNotification) {
            const message = isCollapsed ? 'Sidebar collapsed' : 'Sidebar expanded';
//            window.GlobalUtils.showNotification(message);
        }

        console.log(`Sidebar ${isCollapsed ? 'collapsed' : 'expanded'}`);
    }

    expandSidebar() {
        if (!this.sidebar) return;

        this.sidebar.classList.remove('collapsed');
        this.updateMainContentMargin();

        // Save state to localStorage
        localStorage.setItem('sidebarCollapsed', 'false');

        // Show notification using GlobalUtils if available
        if (window.GlobalUtils && window.GlobalUtils.showNotification) {
            window.GlobalUtils.showNotification('Sidebar expanded');
        }

        console.log('Sidebar expanded via logo click');
    }

    updateMainContentMargin() {
        if (!this.sidebar || !this.mainContent) return;

        const isCollapsed = this.sidebar.classList.contains('collapsed');
        const isMobile = window.innerWidth < 768;

        if (isMobile) {
            this.mainContent.style.marginLeft = '0';
        } else {
            this.mainContent.style.marginLeft = isCollapsed ? '4rem' : '16rem';
        }
    }

    loadSidebarState() {
        const isCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
        const isMobile = window.innerWidth < 768;

        if (!isMobile && isCollapsed && this.sidebar) {
            this.sidebar.classList.add('collapsed');
        }

        this.updateMainContentMargin();
    }

    handleNavigation(e) {
        const section = e.currentTarget.getAttribute('data-section');

        // Remove active class from all nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });

        // Add active class to clicked item
        e.currentTarget.classList.add('active');

        // Handle specific navigation
        switch (section) {
            case 'profile':
                this.navigateToProfile();
                break;
            case 'favorites':
                this.navigateToFavorites();
                break;
            case 'downloaded':
                this.navigateToDownloaded();
                break;
            case 'cart':
                this.navigateToCart();
                break;
            case 'logout':
                this.handleLogout();
                break;
            default:
                console.log(`Navigate to: ${section}`);
        }

        // Show notification using GlobalUtils if available
        if (window.GlobalUtils && window.GlobalUtils.showNotification) {
            const sectionName = section.charAt(0).toUpperCase() + section.slice(1);
            if (section !== 'logout') {
                window.GlobalUtils.showNotification(`Navigated to ${sectionName}`);
            }
        }
    }

    navigateToProfile() {
        console.log('Navigating to Profile...');
        // Implement profile navigation logic
    }

    navigateToFavorites() {
        console.log('Navigating to Favorites...');
        // Implement favorites navigation logic
    }

    navigateToDownloaded() {
        console.log('Navigating to Downloaded...');
        // Implement downloaded navigation logic
    }

    navigateToCart() {
        console.log('Navigating to Cart...');
        // Implement cart navigation logic
    }

    handleLogout() {
        if (confirm('Are you sure you want to logout?')) {
            // Show notification using GlobalUtils if available
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Logging out...');
            }

            // Simulate logout process
            setTimeout(() => {
                console.log('User logged out');
                // Redirect to login page or clear session
                 window.location.href = '../SignInPage/signIn.html';
            }, 1000);
        }
    }

    renderCategories() {
        if (!this.categoriesGrid) return;

        // Show loading state
        this.categoriesGrid.innerHTML = this.createLoadingCards();

        // Simulate loading delay for better UX
        setTimeout(() => {
            this.categoriesGrid.innerHTML = '';

            this.categoryData.forEach((category, index) => {
                const categoryCard = this.createCategoryCard(category);
                categoryCard.style.animationDelay = `${index * 0.1}s`;
                this.categoriesGrid.appendChild(categoryCard);
            });
        }, 300);
    }

    createLoadingCards() {
        return Array.from({ length: 5 }, (_, index) => `
            <div class="category-card loading" style="animation-delay: ${index * 0.1}s;">
                <div class="category-image">
                    <div style="background: var(--muted); width: 100%; height: 100%;"></div>
                </div>
                <div class="category-content">
                    <div style="background: var(--muted); height: 1.5rem; width: 80%; margin-bottom: 0.5rem; border-radius: 0.25rem;"></div>
                    <div style="background: var(--muted); height: 1rem; width: 100%; margin-bottom: 0.75rem; border-radius: 0.25rem;"></div>
                    <div class="category-footer">
                        <div style="background: var(--muted); height: 0.75rem; width: 60%; border-radius: 0.25rem;"></div>
                        <div style="background: var(--muted); height: 1rem; width: 1rem; border-radius: 50%;"></div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    createCategoryCard(category) {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.setAttribute('data-category-id', category.id);
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `Browse ${category.name} category`);
        card.style.animation = 'fadeIn 0.6s ease forwards';

        card.innerHTML = `
            <div class="category-image">
                <img src="${category.image}" alt="${category.name}" loading="lazy" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDIwMCAxNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMTUwIiBmaWxsPSIjZjFmNWY5Ii8+CjxyZWN0IHg9IjcwIiB5PSI1MCIgd2lkdGg9IjYwIiBoZWlnaHQ9IjUwIiByeD0iNCIgZmlsbD0iIzYzNjZmMSIgb3BhY2l0eT0iMC4yIi8+Cjx0ZXh0IHg9IjEwMCIgeT0iNzgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiM2MzY2ZjEiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiI+Tm8gSW1hZ2U8L3RleHQ+Cjwvc3ZnPg=='">
                <div class="category-overlay"></div>
            </div>
            <div class="category-content">
                <h3 class="category-name">${category.name}</h3>
                <p class="category-description">${category.description}</p>
                <div class="category-footer">
                    <span class="category-count">${category.count}</span>
                    <svg class="category-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M9 18l6-6-6-6"/>
                    </svg>
                </div>
            </div>
        `;

        return card;
    }

    handleCategoryClick(categoryCard) {
        const categoryId = categoryCard.getAttribute('data-category-id');
        const category = this.categoryData.find(cat => cat.id == categoryId);

        if (category) {
            console.log(`Clicked on category: ${category.name}`);

            // Show notification using GlobalUtils if available
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification(`Opening ${category.name} category`);
            }

            // Add visual feedback with enhanced animation
            categoryCard.style.transform = 'scale(0.95) translateY(-2px)';
            categoryCard.style.boxShadow = '0 10px 25px rgba(99, 102, 241, 0.3)';

            setTimeout(() => {
                categoryCard.style.transform = '';
                categoryCard.style.boxShadow = '';
            }, 200);

            // Navigate to category page
            setTimeout(() => {
                console.log(`Navigating to ${category.name} category page...`);
                // window.location.href = `/categories/${category.name.toLowerCase()}.html`;
            }, 300);
        }
    }

    handleKeyDown(e) {
        // Handle keyboard navigation for category cards
        if (e.target.classList.contains('category-card')) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.handleCategoryClick(e.target);
            }
        }

        // Handle sidebar toggle with keyboard shortcut
        if (e.ctrlKey && e.key === 'b') {
            e.preventDefault();
            this.toggleSidebar();
        }

        // Handle theme toggle with keyboard shortcut
        if (e.ctrlKey && e.key === 't') {
            e.preventDefault();
            const themeToggle = document.getElementById('themeToggle');
            if (themeToggle) {
                themeToggle.click();
            }
        }
    }

    handleResize() {
        const isMobile = window.innerWidth < 768;

        if (isMobile) {
            // On mobile, always collapse sidebar and hide it
            if (this.sidebar) {
                this.sidebar.classList.add('collapsed');
                // Don't show sidebar on mobile unless explicitly opened
            }
        } else {
            // On desktop, restore saved state
            this.loadSidebarState();
        }

        // Always update margin on resize
        this.updateMainContentMargin();
    }

    // Utility method for debouncing
    debounce(func, wait) {
        let timeout;
        return (...args) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => func(...args), wait);
        };
    }

    // Method to refresh categories
    refreshCategories() {
        if (window.GlobalUtils && window.GlobalUtils.showNotification) {
            window.GlobalUtils.showNotification('Refreshing categories...');
        }
        this.renderCategories();
    }

    // Method to search categories (for future enhancement)
    searchCategories(query) {
        const filteredCategories = this.categoryData.filter(category =>
            category.name.toLowerCase().includes(query.toLowerCase()) ||
            category.description.toLowerCase().includes(query.toLowerCase())
        );

        if (this.categoriesGrid) {
            this.categoriesGrid.innerHTML = '';
            filteredCategories.forEach((category, index) => {
                const categoryCard = this.createCategoryCard(category);
                categoryCard.style.animationDelay = `${index * 0.1}s`;
                this.categoriesGrid.appendChild(categoryCard);
            });
        }

        if (window.GlobalUtils && window.GlobalUtils.showNotification) {
            window.GlobalUtils.showNotification(`Found ${filteredCategories.length} categories`);
        }
    }

    // Method to get current sidebar state
    getSidebarState() {
        return {
            collapsed: this.sidebar ? this.sidebar.classList.contains('collapsed') : false,
            visible: true // Add mobile visibility logic if needed
        };
    }

    // Method to set sidebar state programmatically
    setSidebarState(collapsed) {
        if (!this.sidebar) return;

        if (collapsed) {
            this.sidebar.classList.add('collapsed');
        } else {
            this.sidebar.classList.remove('collapsed');
        }

        this.updateMainContentMargin();
        localStorage.setItem('sidebarCollapsed', collapsed.toString());
    }
}

// Global logout function for header button
function handleLogout() {
    if (window.dashboardInstance) {
        window.dashboardInstance.handleLogout();
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    try {
        window.dashboardInstance = new Dashboard();
        console.log('BookVault Dashboard initialized successfully');

        // Show welcome notification
        setTimeout(() => {
            if (window.GlobalUtils && window.GlobalUtils.showNotification) {
                window.GlobalUtils.showNotification('Welcome to BookVault Dashboard!');
            }
        }, 500);

    } catch (error) {
        console.error('Error initializing dashboard:', error);
    }
});

// Handle page visibility change
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && window.dashboardInstance) {
        // Refresh data when page becomes visible
        console.log('Page is now visible, refreshing dashboard...');
    }
});

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Dashboard;
}