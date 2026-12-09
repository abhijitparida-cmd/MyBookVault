class GlobalUtils {
    constructor() {
        this.init();
    }

    init() {
        this.setupThemeToggle();
        this.setupKeyboardNavigation();
        this.applyPerformanceOptimizations();
    }

    // Theme Toggle
    setupThemeToggle() {
        const saved = localStorage.getItem('theme');
        const system = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        this.setTheme(saved || system);

        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                this.setTheme(document.body.classList.contains('dark') ? 'light' : 'dark');
            });
        }
    }

    setTheme(theme) {
        document.body.classList.toggle('dark', theme === 'dark');
        localStorage.setItem('theme', theme);
    }

    // Notifications
    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;

        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: 'var(--cloth-deep)',
            color: '#fdf8e8',
            borderLeft: '4px solid var(--gold-soft)',
            padding: '1rem 1.5rem',
            borderRadius: 'var(--radius)',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
            zIndex: '100001',
            opacity: '0',
            transform: 'translateY(-20px)',
            transition: 'all 0.3s ease'
        });

        document.body.appendChild(notification);

        requestAnimationFrame(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateY(0)';
        });

        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateY(-20px)';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Keyboard Navigation (focus rings come from :focus-visible in CSS)
    setupKeyboardNavigation() {
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle && themeToggle.tagName !== 'BUTTON') {
            themeToggle.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    themeToggle.click();
                }
            });
        }
    }

    // Performance Optimizations
    applyPerformanceOptimizations() {
        this.setupLazyLoading();
        this.optimizeScrolling();
    }

    setupLazyLoading() {
        const images = document.querySelectorAll('img[data-src]');
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    }

    optimizeScrolling() {
        let ticking = false;
        const updateOnScroll = () => { ticking = false; };
        const requestTick = () => {
            if (!ticking) {
                requestAnimationFrame(updateOnScroll);
                ticking = true;
            }
        };
        window.addEventListener('scroll', requestTick, { passive: true });
    }

    // Utility Methods
    debounce(func, wait) {
        let timeout;
        return (...args) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => func(...args), wait);
        };
    }

    throttle(func, limit) {
        let inThrottle;
        return (...args) => {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
}

window.GlobalUtils = new GlobalUtils();
