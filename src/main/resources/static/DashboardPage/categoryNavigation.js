// Category Navigation Helper - BookVault
// This file helps navigate between categories from dashboard or other pages

class CategoryNavigation {
    constructor() {
        this.categories = [
            'Fiction',
            'Science Fiction',
            'Mystery',
            'Romance',
            'Fantasy',
            'Biography',
            'History',
            'Self-Help',
            'Comics',
            'Novels',
            'Poetry',
            'Stories',
        ];
    }

    // Navigate to category page
    navigateToCategory(categoryName) {
        if (!categoryName) {
            console.error('Category name is required');
            return;
        }

        // Show loading toast
        if (window.showToast) {
            window.showToast('info', 'Loading Category', `Loading ${categoryName} books...`);
        }

        // Navigate to category page with category parameter
        const categoryUrl = `../CategoryPage/category.html?category=${encodeURIComponent(categoryName)}`;
        window.location.href = categoryUrl;
    }

    // Create category cards for dashboard
    createCategoryCard(categoryName, bookCount = 0, imageUrl = null) {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.setAttribute('data-category', categoryName);

        // Use default image if none provided
        const defaultImage = `https://images.unsplash.com/photo-1481627834876-b7833e8f5570?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=300`;

        card.innerHTML = `
            <div class="category-card-image">
                <img src="${imageUrl || defaultImage}" alt="${categoryName}" class="category-image">
                <div class="category-overlay">
                    <div class="category-action">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="m9 18 6-6-6-6"/>
                        </svg>
                    </div>
                </div>
            </div>
            <div class="category-info">
                <h3 class="category-name">${categoryName}</h3>
                <p class="category-count">${bookCount} ${bookCount === 1 ? 'book' : 'books'}</p>
            </div>
        `;

        // Add click event
        card.addEventListener('click', () => {
            this.navigateToCategory(categoryName);
        });

        // Add hover effects
        card.addEventListener('mouseenter', () => {
            card.classList.add('category-card-hover');
        });

        card.addEventListener('mouseleave', () => {
            card.classList.remove('category-card-hover');
        });

        return card;
    }

    // Create category grid for dashboard
    createCategoryGrid(container, categories = null) {
        if (!container) {
            console.error('Container element is required');
            return;
        }

        const categoriesToShow = categories || this.categories;

        // Clear existing content
        container.innerHTML = '';

        categoriesToShow.forEach(category => {
            // Generate random book count for demo
            const bookCount = Math.floor(Math.random() * 50) + 1;
            const card = this.createCategoryCard(category, bookCount);
            container.appendChild(card);
        });
    }

    // Add category navigation to existing page
    addCategoryNavigation() {
        // Add click handlers to any existing category elements
        document.querySelectorAll('[data-category]').forEach(element => {
            const categoryName = element.getAttribute('data-category');
            if (categoryName) {
                element.addEventListener('click', () => {
                    this.navigateToCategory(categoryName);
                });

                // Add cursor pointer
                element.style.cursor = 'pointer';
            }
        });

        // Add navigation to breadcrumb categories
        document.querySelectorAll('.category-breadcrumb').forEach(element => {
            element.addEventListener('click', () => {
                const categoryName = element.textContent.trim();
                if (categoryName) {
                    this.navigateToCategory(categoryName);
                }
            });
        });
    }

    // Get category list
    getCategories() {
        return this.categories;
    }

    // Add new category
    addCategory(categoryName) {
        if (!this.categories.includes(categoryName)) {
            this.categories.push(categoryName);
            return true;
        }
        return false;
    }

    // Remove category
    removeCategory(categoryName) {
        const index = this.categories.indexOf(categoryName);
        if (index > -1) {
            this.categories.splice(index, 1);
            return true;
        }
        return false;
    }

    // Search categories
    searchCategories(query) {
        if (!query) return this.categories;

        return this.categories.filter(category =>
            category.toLowerCase().includes(query.toLowerCase())
        );
    }

    // Get current category from URL
    getCurrentCategory() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('category');
    }

    // Check if current page is category page
    isCategoryPage() {
        return window.location.pathname.includes('category.html');
    }

    // Create category dropdown for forms
    createCategoryDropdown(selectElement, selectedCategory = null) {
        if (!selectElement) return;

        // Clear existing options
        selectElement.innerHTML = '';

        // Add default option
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = 'Select a category';
        selectElement.appendChild(defaultOption);

        // Add category options
        this.categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;

            if (selectedCategory === category) {
                option.selected = true;
            }

            selectElement.appendChild(option);
        });
    }

    // Initialize category navigation on page load
    init() {
        // Auto-setup navigation for existing elements
        this.addCategoryNavigation();

        // Add global category navigation function
        window.navigateToCategory = (categoryName) => {
            this.navigateToCategory(categoryName);
        };

        console.log('Category navigation initialized');
    }
}

// Create global instance
window.categoryNavigation = new CategoryNavigation();

// Auto-initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.categoryNavigation.init();
});

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CategoryNavigation;
}