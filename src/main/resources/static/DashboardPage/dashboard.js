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
                this.profilePicUrl = URL.createObjectURL(blob);

                // Update avatar image
                const avatarImg = document.getElementById('user-avatar');
                if (avatarImg) {
                    avatarImg.src = this.profilePicUrl;
                    avatarImg.onerror = () => {
                        // Fallback to default avatar if profile pic fails to load
                        avatarImg.src = this.getDefaultAvatar();
                    };
                }
            } else {
                // Use default avatar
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

            // Base categories data with descriptions and images
            const baseCategories = [
                {
                    id: 1,
                    name: 'Fiction',
                    description: 'Immerse yourself in captivating stories and imaginative worlds',
                    imageUrl: 'https://images.unsplash.com/photo-1706528010331-0f12582db334?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxib29rcyUyMGxpYnJhcnklMjBzdHVkeXxlbnwxfHx8fDE3NTcyMjgwMTN8MA&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 2,
                    name: 'Science-Fiction',
                    description: 'Explore futuristic worlds and cutting-edge technology',
                    imageUrl: 'https://images.unsplash.com/photo-1629237213606-4d894c8af292?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY2llbmNlJTIwZmljdGlvbiUyMGJvb2tzfGVufDF8fHx8MTc1NzE5OTcxMXww&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 3,
                    name: 'Mystery',
                    description: 'Unravel mysteries and experience heart-pounding suspense',
                    imageUrl: 'https://images.unsplash.com/photo-1698954634383-eba274a1b1c7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxteXN0ZXJ5JTIwdGhyaWxsZXIlMjBib29rc3xlbnwxfHx8fDE3NTcxNjYyNjR8MA&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 4,
                    name: 'Romance',
                    description: 'Find love stories that will warm your heart',
                    imageUrl: 'https://images.unsplash.com/photo-1735805819333-19bed84b654e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyb21hbmNlJTIwbm92ZWxzfGVufDF8fHx8MTc1NzIzMzQzNHww&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 5,
                    name: 'Fantasy',
                    description: 'Journey through magical realms and epic adventures',
                    imageUrl: 'https://images.unsplash.com/photo-1677104164770-24e033d20211?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW50YXN5JTIwYm9va3MlMjBkcmFnb25zfGVufDF8fHx8MTc1NzIzMzQzN3ww&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 6,
                    name: 'Biography',
                    description: 'Discover the lives and stories of remarkable people',
                    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiaW9ncmFwaHl8ZW58MXx8fHwxNzU3MTk5NzExfDA&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 7,
                    name: 'History',
                    description: 'Learn about the past and understand the present',
                    imageUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoaXN0b3J5fGVufDF8fHx8MTc1NzE5OTcxMXww&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 8,
                    name: 'Self-Help',
                    description: 'Improve yourself and achieve your goals',
                    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzZWxmJTIwaGVscHxlbnwxfHx8fDE3NTcxOTk3MTF8MA&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 9,
                    name: 'Comics',
                    description: 'Dive into graphic novels and comic book adventures',
                    imageUrl: 'https://images.unsplash.com/photo-1749999589464-4810447142bb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb21pY3MlMjBncmFwaGljJTIwbm92ZWxzfGVufDF8fHx8MTc1NzIzOTcwNXww&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 10,
                    name: 'Novels',
                    description: 'Explore classic and contemporary novels',
                    imageUrl: 'https://images.unsplash.com/photo-1645363167490-0d3337a3f477?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbGFzc2ljJTIwbm92ZWxzJTIwbGl0ZXJhdHVyZXxlbnwxfHx8fDE3NTcyMzk2Nzh8MA&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 11,
                    name: 'Non-Fiction',
                    description: 'Discover real-world knowledge and educational content',
                    imageUrl: 'https://images.unsplash.com/photo-1732304720656-16007e42315f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxub25maWN0aW9uJTIwZWR1Y2F0aW9uYWwlMjBib29rc3xlbnwxfHx8fDE3NTcyMzk3MTF8MA&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 12,
                    name: 'Stories',
                    description: 'Enjoy short stories and anthology collections',
                    imageUrl: 'https://images.unsplash.com/photo-1631638900554-d7e6216e3568?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzaG9ydCUyMHN0b3JpZXMlMjBib29rc3xlbnwxfHx8fDE3NTcyMzk3MTR8MA&ixlib=rb-4.1.0&q=80&w=1080'
                }
            ];

            // Fetch real book counts from API
            const bookCounts = await this.fetchBookCounts();

            // Combine base categories with real counts
            this.categories = baseCategories.map(category => ({
                ...category,
                count: bookCounts[category.name] || 0
            }));

            // Render categories
            this.renderCategories();

        } catch (error) {
            console.error('Error loading categories:', error);
            // Fallback to all categories with zero counts if API fails
            const fallbackCategories = [
                {
                    id: 1,
                    name: 'Fiction',
                    description: 'Immerse yourself in captivating stories and imaginative worlds',
                    count: 0,
                    imageUrl: 'https://images.unsplash.com/photo-1706528010331-0f12582db334?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxib29rcyUyMGxpYnJhcnklMjBzdHVkeXxlbnwxfHx8fDE3NTcyMjgwMTN8MA&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 2,
                    name: 'Science-Fiction',
                    description: 'Explore futuristic worlds and cutting-edge technology',
                    count: 0,
                    imageUrl: 'https://images.unsplash.com/photo-1629237213606-4d894c8af292?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY2llbmNlJTIwZmljdGlvbiUyMGJvb2tzfGVufDF8fHx8MTc1NzE5OTcxMXww&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 3,
                    name: 'Mystery',
                    description: 'Unravel mysteries and experience heart-pounding suspense',
                    count: 0,
                    imageUrl: 'https://images.unsplash.com/photo-1698954634383-eba274a1b1c7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxteXN0ZXJ5JTIwdGhyaWxsZXIlMjBib29rc3xlbnwxfHx8fDE3NTcxNjYyNjR8MA&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 4,
                    name: 'Romance',
                    description: 'Find love stories that will warm your heart',
                    count: 0,
                    imageUrl: 'https://images.unsplash.com/photo-1735805819333-19bed84b654e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyb21hbmNlJTIwbm92ZWxzfGVufDF8fHx8MTc1NzIzMzQzNHww&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 5,
                    name: 'Fantasy',
                    description: 'Journey through magical realms and epic adventures',
                    count: 0,
                    imageUrl: 'https://images.unsplash.com/photo-1677104164770-24e033d20211?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW50YXN5JTIwYm9va3MlMjBkcmFnb25zfGVufDF8fHx8MTc1NzIzMzQzN3ww&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 6,
                    name: 'Biography',
                    description: 'Discover the lives and stories of remarkable people',
                    count: 0,
                    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiaW9ncmFwaHl8ZW58MXx8fHwxNzU3MTk5NzExfDA&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 7,
                    name: 'History',
                    description: 'Learn about the past and understand the present',
                    count: 0,
                    imageUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoaXN0b3J5fGVufDF8fHx8MTc1NzE5OTcxMXww&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 8,
                    name: 'Self-Help',
                    description: 'Improve yourself and achieve your goals',
                    count: 0,
                    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzZWxmJTIwaGVscHxlbnwxfHx8fDE3NTcxOTk3MTF8MA&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 9,
                    name: 'Comics',
                    description: 'Dive into graphic novels and comic book adventures',
                    count: 0,
                    imageUrl: 'https://images.unsplash.com/photo-1749999589464-4810447142bb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb21pY3MlMjBncmFwaGljJTIwbm92ZWxzfGVufDF8fHx8MTc1NzIzOTcwNXww&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 10,
                    name: 'Novels',
                    description: 'Explore classic and contemporary novels',
                    count: 0,
                    imageUrl: 'https://images.unsplash.com/photo-1645363167490-0d3337a3f477?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbGFzc2ljJTIwbm92ZWxzJTIwbGl0ZXJhdHVyZXxlbnwxfHx8fDE3NTcyMzk2Nzh8MA&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 11,
                    name: 'Non-Fiction',
                    description: 'Discover real-world knowledge and educational content',
                    count: 0,
                    imageUrl: 'https://images.unsplash.com/photo-1732304720656-16007e42315f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxub25maWN0aW9uJTIwZWR1Y2F0aW9uYWwlMjBib29rc3xlbnwxfHx8fDE3NTcyMzk3MTF8MA&ixlib=rb-4.1.0&q=80&w=1080'
                },
                {
                    id: 12,
                    name: 'Stories',
                    description: 'Enjoy short stories and anthology collections',
                    count: 0,
                    imageUrl: 'https://images.unsplash.com/photo-1631638900554-d7e6216e3568?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzaG9ydCUyMHN0b3JpZXMlMjBib29rc3xlbnwxfHx8fDE3NTcyMzk3MTR8MA&ixlib=rb-4.1.0&q=80&w=1080'
                }
            ];
            this.categories = fallbackCategories;
            this.renderCategories();
        }
    }

    async fetchBookCounts() {
        try {
            const token = sessionStorage.getItem('userToken');
            if (!token) {
                throw new Error('No authentication token');
            }

            const response = await fetch('http://localhost:8080/api/v1/books/count-by-bookName', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('Book counts raw response:', data);

            let bookCounts = {};

            // Case 1: API returns an object { "Fiction": 10, "History": 5 }
            if (data && typeof data === 'object' && !Array.isArray(data)) {
                bookCounts = data;
            }

            // Case 2: API returns an array [{ category: "Fiction", count: 10 }, ...]
            else if (Array.isArray(data)) {
                data.forEach(item => {
                    if (item.categoryName && typeof item.count === 'number') {
                        bookCounts[item.categoryName] = item.count;
                    }
                });
            }

            console.log('Processed book counts:', bookCounts);
            return bookCounts;

        } catch (error) {
            console.error('Error fetching book counts:', error);
            return {}; // fallback so categories show 0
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
            window.GlobalUtils.showNotification(`Opening ${category.name} - ${category.count} books available`);
        }

        // Add visual feedback
        const cards = document.querySelectorAll('.category-card');
        cards.forEach(card => {
            if (card.querySelector('.category-name').textContent === category.name) {
                card.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    card.style.transform = '';
                }, 150);
            }
        });

        // Here you would typically navigate to the category page
        console.log(`Navigating to category: ${category.name}`);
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

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new DashboardManager();
});