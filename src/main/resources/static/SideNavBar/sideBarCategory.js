// Sidebar JavaScript for Category Page - BookVault
class CategorySidebar {
    constructor() {
        this.sidebar = null;
        this.overlay = null;
        this.toggleBtn = null;
        this.expandBtn = null;
        this.mobileToggleBtn = null;
        this.isCollapsed = false;
        this.isMobileOpen = false;
        this.init();
    }

    init() {
        this.bindElements();
        this.setupEventListeners();
        this.loadSavedState();
        this.updateCategoryName();
        this.initializeResponsiveHandling();
    }

    bindElements() {
        this.sidebar = document.getElementById('sidebar');
        this.overlay = document.getElementById('sidebar-overlay');
        this.toggleBtn = document.getElementById('sidebar-toggle');
        this.expandBtn = document.getElementById('sidebar-expand-btn');
        this.mobileToggleBtn = document.getElementById('mobile-menu-toggle');
    }

    setupEventListeners() {
        // Wait for elements to be loaded
        setTimeout(() => {
            this.bindElements();

            // Sidebar toggle (desktop)
            if (this.toggleBtn) {
                this.toggleBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.toggleCollapse();
                });
            }

            // Expand button (when collapsed)
            if (this.expandBtn) {
                this.expandBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.expandSidebar();
                });
            }

            // Mobile toggle
            if (this.mobileToggleBtn) {
                this.mobileToggleBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.toggleMobile();
                });
            }

            // Overlay click (mobile)
            if (this.overlay) {
                this.overlay.addEventListener('click', () => {
                    this.closeMobile();
                });
            }
        }, 200);

        // Escape key handling
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (this.isMobileOpen) {
                    this.closeMobile();
                }
            }
        });

        // Window resize handling
        window.addEventListener('resize', () => {
            this.handleResize();
        });

        // Navigation item clicks
        this.setupNavigationListeners();

        // Logout button
        const logoutBtn = document.getElementById('logout-sidebar-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.handleLogout();
            });
        }
    }

    setupNavigationListeners() {
        const navItems = document.querySelectorAll('.nav-item:not(.nav-button)');

        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                // Don't navigate if it's the current category item
                if (item.classList.contains('category-item') && item.classList.contains('active')) {
                    e.preventDefault();
                    return;
                }

                // Close mobile menu when navigating
                if (this.isMobileOpen) {
                    this.closeMobile();
                }

                // Add click animation
                this.animateNavItemClick(item);
            });
        });
    }

    animateNavItemClick(item) {
        item.style.transform = 'scale(0.95)';
        setTimeout(() => {
            item.style.transform = '';
        }, 150);
    }

    toggleCollapse() {
        this.isCollapsed = !this.isCollapsed;
        this.updateSidebarState();
        this.saveState();
    }

    expandSidebar() {
        this.isCollapsed = false;
        this.updateSidebarState();
        this.saveState();
    }

    toggleMobile() {
        this.isMobileOpen = !this.isMobileOpen;
        this.updateMobileState();
    }

    closeMobile() {
        this.isMobileOpen = false;
        this.updateMobileState();
    }

    updateSidebarState() {
        if (!this.sidebar) return;

        if (this.isCollapsed) {
            this.sidebar.classList.add('collapsed');
            if (this.expandBtn) {
                this.expandBtn.classList.remove('hidden');
            }
        } else {
            this.sidebar.classList.remove('collapsed');
            if (this.expandBtn) {
                this.expandBtn.classList.add('hidden');
            }
        }

        // Update main content margin
        this.updateMainContentMargin();

        // Trigger custom event for other components
        document.dispatchEvent(new CustomEvent('sidebarStateChanged', {
            detail: { collapsed: this.isCollapsed }
        }));
    }

    updateMobileState() {
        if (!this.sidebar || !this.overlay) return;

        if (this.isMobileOpen) {
            this.sidebar.classList.add('mobile-open');
            this.overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        } else {
            this.sidebar.classList.remove('mobile-open');
            this.overlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    updateMainContentMargin() {
        const mainContent = document.getElementById('main-content');
        if (!mainContent) return;

        if (window.innerWidth >= 1024) {
            if (this.isCollapsed) {
                mainContent.style.marginLeft = '64px';
            } else {
                mainContent.style.marginLeft = '256px';
            }
        } else {
            mainContent.style.marginLeft = '0';
        }
    }

    handleResize() {
        // Close mobile menu on desktop
        if (window.innerWidth >= 1024 && this.isMobileOpen) {
            this.closeMobile();
        }

        // Update main content margin
        this.updateMainContentMargin();
    }

    loadSavedState() {
        // Load collapsed state from localStorage
        const savedCollapsed = localStorage.getItem('sidebarCollapsed');
        if (savedCollapsed !== null) {
            this.isCollapsed = savedCollapsed === 'true';
            this.updateSidebarState();
        }
    }

    saveState() {
        localStorage.setItem('sidebarCollapsed', this.isCollapsed.toString());
    }

    updateCategoryName() {
        // Get category name from URL or storage
        const urlParams = new URLSearchParams(window.location.search);
        const categoryName = urlParams.get('category') ||
                           sessionStorage.getItem('currentCategory') ||
                           'Science Fiction';

        const categoryNameElement = document.getElementById('current-category-name');
        if (categoryNameElement) {
            categoryNameElement.textContent = categoryName;
        }

        // Store for other components
        sessionStorage.setItem('currentCategory', categoryName);
    }

    handleLogout() {
        // Show logout confirmation modal
        const logoutModal = document.getElementById('logout-modal');
        if (logoutModal) {
            logoutModal.classList.remove('hidden');
        }
    }

    // Public methods for external use
    collapse() {
        this.isCollapsed = true;
        this.updateSidebarState();
        this.saveState();
    }

    expandSidebar() {
        this.isCollapsed = false;
        this.updateSidebarState();
        this.saveState();
    }

    isCollapsedState() {
        return this.isCollapsed;
    }

    isMobileOpenState() {
        return this.isMobileOpen;
    }

    // Utility methods
    highlightCurrentPage() {
        // Remove active class from all nav items
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
        });

        // Add active class to category item
        const categoryItem = document.querySelector('.category-item');
        if (categoryItem) {
            categoryItem.classList.add('active');
        }
    }

    updateCategoryInfo(categoryName, description) {
        const categoryNameElement = document.getElementById('current-category-name');
        if (categoryNameElement) {
            categoryNameElement.textContent = categoryName;
            categoryNameElement.title = description || categoryName;
        }

        // Update the category item tooltip
        const categoryItem = document.querySelector('.category-item');
        if (categoryItem) {
            categoryItem.setAttribute('data-tooltip', `Current: ${categoryName}`);
        }
    }

    // Animation helpers
    animateCollapse() {
        if (!this.sidebar) return;

        this.sidebar.style.transition = 'width 300ms cubic-bezier(0.4, 0, 0.2, 1)';

        // Animate text elements
        const textElements = this.sidebar.querySelectorAll('.sidebar-title, .nav-item span, .nav-section-title');
        textElements.forEach(el => {
            el.style.transition = 'opacity 200ms ease-out, transform 200ms ease-out';
        });
    }

    // Accessibility improvements
    updateAriaLabels() {
        if (this.toggleBtn) {
            this.toggleBtn.setAttribute('aria-label',
                this.isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
            );
        }

        if (this.sidebar) {
            this.sidebar.setAttribute('aria-expanded', (!this.isCollapsed).toString());
        }
    }

    // Performance optimization
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    initializeResponsiveHandling() {
        // Use debounced resize handler for better performance
        const debouncedResize = this.debounce(() => {
            this.handleResize();
        }, 100);

        window.addEventListener('resize', debouncedResize);
    }

    // Theme integration
    updateTheme(theme) {
        if (this.sidebar) {
            this.sidebar.setAttribute('data-theme', theme);
        }
    }

    // Integration with main page
    notifyMainPage(event, data) {
        document.dispatchEvent(new CustomEvent(`sidebar-${event}`, {
            detail: data
        }));
    }

    // Cleanup method
    destroy() {
        // Remove event listeners
        if (this.toggleBtn) {
            this.toggleBtn.removeEventListener('click', this.toggleCollapse);
        }

        if (this.expandBtn) {
            this.expandBtn.removeEventListener('click', this.expandSidebar);
        }

        if (this.mobileToggleBtn) {
            this.mobileToggleBtn.removeEventListener('click', this.toggleMobile);
        }

        if (this.overlay) {
            this.overlay.removeEventListener('click', this.closeMobile);
        }

        // Clear saved state
        this.saveState();
    }
}

// Initialize sidebar when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit for other components to initialize
    setTimeout(() => {
        window.categorySidebar = new CategorySidebar();
    }, 100);
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CategorySidebar;
}