// Sidebar JavaScript - BookVault

const SidebarManager = {
    isCollapsed: false,
    isMobileOpen: false,

    init() {
        this.loadSidebar();
        this.bindEvents();
        this.handleResponsive();
        this.restoreState();
    },

    async loadSidebar() {
        try {
            const response = await fetch('../SideNavBar/sidebar.html');
            const sidebarHTML = await response.text();
            document.getElementById('sidebar-container').innerHTML = sidebarHTML;

            // Re-bind events after loading
            this.bindSidebarEvents();
        } catch (error) {
            console.error('Error loading sidebar:', error);
        }
    },

    bindEvents() {
        // Bind main toggle events
        this.bindMainEvents();

        // Window resize
        window.addEventListener('resize', this.throttle(() => {
            this.handleResponsive();
        }, 250));

        // Listen for sidebar logout events
        window.addEventListener('sidebarLogout', () => {
            this.handleLogout();
        });
    },

    bindMainEvents() {
        // Mobile menu toggle
        const mobileToggle = document.getElementById('mobile-menu-toggle');
        if (mobileToggle) {
            mobileToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleMobile();
            });
        }

        // Sidebar expand button (for collapsed state)
        const expandBtn = document.getElementById('sidebar-expand-btn');
        if (expandBtn) {
            expandBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.expand();
            });
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Toggle sidebar with Ctrl/Cmd + B
            if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
                e.preventDefault();
                this.toggle();
            }

            // Close mobile sidebar with Escape
            if (e.key === 'Escape' && this.isMobileOpen) {
                this.closeMobile();
            }
        });
    },

    bindSidebarEvents() {
        // Toggle button
        const toggleBtn = document.getElementById('sidebar-toggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggle();
            });
        }

        // Mobile overlay
        const overlay = document.getElementById('sidebar-overlay');
        if (overlay) {
            overlay.addEventListener('click', () => {
                this.closeMobile();
            });
        }

        // Logout button
        const logoutBtn = document.getElementById('logout-sidebar-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                // Dispatch event for dashboard to handle
                window.dispatchEvent(new CustomEvent('sidebarLogout'));
            });
        }

        // Navigation active state
        this.updateActiveNavItem();
    },

    toggle() {
        if (window.innerWidth <= 768) {
            this.toggleMobile();
        } else {
            this.toggleDesktop();
        }
    },

    toggleDesktop() {
        const sidebar = document.getElementById('sidebar');
        const mainContent = document.querySelector('.main-content');
        const expandBtn = document.getElementById('sidebar-expand-btn');

        this.isCollapsed = !this.isCollapsed;

        if (sidebar) {
            sidebar.classList.toggle('collapsed', this.isCollapsed);
        }

        if (mainContent) {
            mainContent.style.marginLeft = this.isCollapsed ? '64px' : '256px';
        }

        // Show/hide expand button
        if (expandBtn) {
            if (this.isCollapsed) {
                expandBtn.classList.remove('hidden');
            } else {
                expandBtn.classList.add('hidden');
            }
        }

        // Save state
        this.saveState();

        // Dispatch event
        window.dispatchEvent(new CustomEvent('sidebarToggle', {
            detail: { isCollapsed: this.isCollapsed }
        }));

        // Show notification
//        if (window.GlobalUtils && window.GlobalUtils.showNotification) {
//            window.GlobalUtils.showNotification(
//                this.isCollapsed ? 'Sidebar collapsed' : 'Sidebar expanded'
//            );
//        }
    },

    toggleMobile() {
        this.isMobileOpen = !this.isMobileOpen;

        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('sidebar-overlay');

        if (sidebar) {
            sidebar.classList.toggle('mobile-open', this.isMobileOpen);
        }

        if (overlay) {
            overlay.classList.toggle('active', this.isMobileOpen);
        }

        // Prevent body scroll when mobile sidebar is open
        document.body.style.overflow = this.isMobileOpen ? 'hidden' : '';
    },

    closeMobile() {
        if (this.isMobileOpen) {
            this.toggleMobile();
        }
    },

    expand() {
        if (this.isCollapsed && window.innerWidth > 768) {
            this.toggleDesktop();
        }
    },

    collapse() {
        if (!this.isCollapsed && window.innerWidth > 768) {
            this.toggleDesktop();
        }
    },

    openMobile() {
        if (!this.isMobileOpen && window.innerWidth <= 768) {
            this.toggleMobile();
        }
    },

    handleResponsive() {
        const sidebar = document.getElementById('sidebar');
        const mainContent = document.querySelector('.main-content');
        const expandBtn = document.getElementById('sidebar-expand-btn');

        if (window.innerWidth <= 768) {
            // Mobile mode
            this.closeMobile();
            if (mainContent) {
                mainContent.style.marginLeft = '0';
            }
            if (expandBtn) {
                expandBtn.classList.add('hidden');
            }
        } else {
            // Desktop mode
            this.isMobileOpen = false;
            document.body.style.overflow = '';

            const overlay = document.getElementById('sidebar-overlay');
            if (overlay) {
                overlay.classList.remove('active');
            }

            if (sidebar) {
                sidebar.classList.remove('mobile-open');
                sidebar.classList.toggle('collapsed', this.isCollapsed);
            }

            if (mainContent) {
                mainContent.style.marginLeft = this.isCollapsed ? '64px' : '256px';
            }

            if (expandBtn) {
                if (this.isCollapsed) {
                    expandBtn.classList.remove('hidden');
                } else {
                    expandBtn.classList.add('hidden');
                }
            }
        }
    },

    restoreState() {
        // Restore collapsed state from storage
        const savedCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
        if (savedCollapsed && window.innerWidth > 768) {
            this.isCollapsed = savedCollapsed;
            const sidebar = document.getElementById('sidebar');
            const mainContent = document.querySelector('.main-content');
            const expandBtn = document.getElementById('sidebar-expand-btn');

            if (sidebar) {
                sidebar.classList.add('collapsed');
            }

            if (mainContent) {
                mainContent.style.marginLeft = '64px';
            }

            if (expandBtn) {
                expandBtn.classList.remove('hidden');
            }
        }
    },

    saveState() {
        localStorage.setItem('sidebarCollapsed', this.isCollapsed.toString());
    },

    updateActiveNavItem() {
        const currentPath = window.location.pathname;
        const navItems = document.querySelectorAll('.nav-item');

        navItems.forEach(item => {
            item.classList.remove('active');

            const href = item.getAttribute('href');
            if (href && (href === '#' || currentPath.includes(href))) {
                if (href === '#' && (currentPath.includes('dashboard') || currentPath === '/')) {
                    item.classList.add('active');
                } else if (href !== '#') {
                    item.classList.add('active');
                }
            }
        });
    },

    handleLogout() {
        // This will be handled by the dashboard
        console.log('Logout requested from sidebar');
    },

    // Utility methods
    throttle(func, limit) {
        let inThrottle;
        return (...args) => {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    getState() {
        return {
            isCollapsed: this.isCollapsed,
            isMobileOpen: this.isMobileOpen,
            isMobile: window.innerWidth <= 768
        };
    }
};

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    SidebarManager.init();
});

// Export for use in other scripts
window.SidebarManager = SidebarManager;