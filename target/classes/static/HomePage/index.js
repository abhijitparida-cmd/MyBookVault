class BookVault {
    constructor() {
        this.statsWarningShown = false;
        this.init();
    }

    init() {
        this.setupScrollEffects();
        this.setupInteractiveElements();
        this.fetchStats();

        // Refresh stats every 30 seconds
        this.refreshInterval = setInterval(() => this.fetchStats(), 30000);
    }

    // --- Fetch Stats from API ---
    async fetchStats() {
        try {
            const response = await fetch("http://localhost:8080/api/v1/stats/get-value");
            if (!response.ok) throw new Error("Failed to fetch stats");

            const data = await response.json();

            //API response stat:
            this.updateStat(".stat-active-readers .stat-value", data.activeReaders, 0);
            this.updateStat(".stat-books-available .stat-value", data.booksAvailable, 0);
            this.updateStat(".stat-average-rating .stat-value", data.averageRating, 1);
        } catch (error) {
            console.error("Error fetching stats:", error);
            // tell the visitor once, not every 30 seconds
            if (!this.statsWarningShown) {
                this.statsWarningShown = true;
                window.GlobalUtils?.showNotification?.("Live stats are unavailable right now.");
            }
        }
    }

    // --- Animate number updates ---
    updateStat(selector, value, decimals) {
        const el = document.querySelector(selector);
        const end = Number(value);
        if (!el || !Number.isFinite(end)) return;

        const start = parseFloat(el.textContent) || 0;
        const began = performance.now();
        const step = (now) => {
            const t = Math.min(1, (now - began) / 1000);
            el.textContent = (start + (end - start) * t).toFixed(decimals);
            if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }

    // --- Scroll Effects ---
    setupScrollEffects() {
        const navbar = document.querySelector('.navbar');
        window.addEventListener('scroll', () => {
            navbar?.classList.toggle('scrolled', window.scrollY > 10);
        }, { passive: true });
    }

    // --- Interactive Elements ---
    setupInteractiveElements() {
        document.querySelectorAll('.btn').forEach(button => {
            button.addEventListener('click', (e) => {
                this.createRipple(e, button);

                let message = '';
                switch (button.textContent.trim()) {
                    case 'Browse Collection':
                        message = 'Sign in to browse our extensive collection of premium books.';
                        break;
                    case 'Start Reading':
                    case 'Sign In':
                    case 'Get Started Today':
                        message = 'Redirecting to Sign In page...';
                        break;
                    default:
                        return;
                }

                window.GlobalUtils?.showNotification?.(message);
                setTimeout(() => {
                    window.location.href = "../SignInPage/signIn.html";
                }, 1200);
            });
        });
    }

    createRipple(event, button) {
        const ripple = document.createElement('span');
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (event.clientX - rect.left - size / 2) + 'px';
        ripple.style.top = (event.clientY - rect.top - size / 2) + 'px';
        ripple.classList.add('ripple');
        button.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    }
}

document.addEventListener('DOMContentLoaded', () => new BookVault());
