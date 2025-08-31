class BookVault {
    constructor() {
        this.init();
    }

    init() {
        this.setupAnimations();
        this.setupScrollEffects();
        this.setupInteractiveElements();
        this.fetchStats(); // 🔥 Call stats API on page load

        // 🔄 Refresh stats every 30 seconds
        this.refreshInterval = setInterval(() => this.fetchStats(), 30000);
    }

    // --- Fetch Stats from API ---
    async fetchStats() {
        try {
            const response = await fetch("http://localhost:8080/api/v1/stats"); // ✅ Full URL
            if (!response.ok) throw new Error("Failed to fetch stats");

            const data = await response.json();

            //API response stat:
            this.updateStat(".stat-active-readers .stat-value", data.activeReaders);
            this.updateStat(".stat-books-available .stat-value", data.booksAvailable);
            this.updateStat(".stat-average-rating .stat-value", data.averageRating.toFixed(1));
        } catch (error) {
            console.error("Error fetching stats:", error);
            window.GlobalUtils?.showNotification?.("⚠️ Failed to load stats. Showing cached values.");
        }
    }

    // --- Animate number updates ---
    updateStat(selector, value) {
        const el = document.querySelector(selector);
        if (el) {
            let start = parseFloat(el.textContent) || 0;
            const end = parseFloat(value);
            const duration = 1000; // 1 second animation
            const stepTime = 16;
            const increment = (end - start) / (duration / stepTime);

            const timer = setInterval(() => {
                start += increment;
                if ((increment > 0 && start >= end) || (increment < 0 && start <= end)) {
                    start = end;
                    clearInterval(timer);
                }
                el.textContent = Number.isInteger(end) ? Math.round(start) : start.toFixed(1);
            }, stepTime);
        }
    }

    // --- Animations ---
    setupAnimations() {
        this.observeElements();
        this.setupHoverEffects();
        this.setupBookShowcaseAnimation();
    }

    observeElements() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) entry.target.classList.add('animate-in');
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        document.querySelectorAll('.stat-item, .feature-card, .cta-card')
            .forEach(el => observer.observe(el));
    }

    setupHoverEffects() {
        // --- Logo ---
        const logoSection = document.querySelector('.logo-section');
        if (logoSection) {
            logoSection.addEventListener('mouseenter', () => logoSection.style.transform = 'scale(1.02)');
            logoSection.addEventListener('mouseleave', () => logoSection.style.transform = 'scale(1)');
        }

        // --- Buttons ---
        document.querySelectorAll('.btn').forEach(button => {
            button.addEventListener('mouseenter', () => {
                button.style.transform = 'translateY(-2px)';
                button.style.boxShadow = button.classList.contains('btn-primary')
                    ? '0 6px 20px rgba(99, 102, 241, 0.4)'
                    : '0 4px 12px rgba(0, 0, 0, 0.15)';
            });
            button.addEventListener('mouseleave', () => {
                button.style.transform = 'translateY(0)';
                button.style.boxShadow = 'none';
            });
        });

        // --- Stat Items ---
        document.querySelectorAll('.stat-item').forEach(item => {
            item.addEventListener('mouseenter', () => {
                item.style.transform = 'translateY(-8px)';
                const icon = item.querySelector('.stat-icon');
                const value = item.querySelector('.stat-value');
                const label = item.querySelector('.stat-label');
                if (icon) {
                    icon.style.transform = 'scale(1.1)';
                    icon.style.background = 'color-mix(in srgb, var(--primary) 15%, var(--muted))';
                    icon.style.boxShadow = '0 8px 25px rgba(99, 102, 241, 0.2)';
                }
                if (value) value.style.color = 'var(--primary)';
                if (label) label.style.color = 'var(--foreground)';
            });
            item.addEventListener('mouseleave', () => {
                item.style.transform = 'translateY(0)';
                const icon = item.querySelector('.stat-icon');
                const value = item.querySelector('.stat-value');
                const label = item.querySelector('.stat-label');
                if (icon) {
                    icon.style.transform = 'scale(1)';
                    icon.style.background = 'var(--muted)';
                    icon.style.boxShadow = 'none';
                }
                if (value) value.style.color = 'var(--foreground)';
                if (label) label.style.color = 'var(--muted-foreground)';
            });
        });

        // --- Feature Cards ---
        document.querySelectorAll('.feature-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-8px)';
                card.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.1)';
                card.style.borderColor = 'rgba(var(--primary), 0.3)';
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0)';
                card.style.boxShadow = 'none';
                card.style.borderColor = 'rgba(var(--border), 0.5)';
            });
        });

        // --- Footer Links ---
        document.querySelectorAll('.footer-link').forEach(link => {
            link.addEventListener('mouseenter', () => {
                link.style.color = 'var(--primary)';
                link.style.transform = 'translateX(4px)';
            });
            link.addEventListener('mouseleave', () => {
                link.style.color = 'var(--muted-foreground)';
                link.style.transform = 'translateX(0)';
            });
        });

        // --- Nav Links ---
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('mouseenter', () => {
                link.style.transform = 'translateY(-1px)';
                link.style.color = 'var(--foreground)';
            });
            link.addEventListener('mouseleave', () => {
                link.style.transform = 'translateY(0)';
                link.style.color = 'var(--muted-foreground)';
            });
        });
    }

    setupBookShowcaseAnimation() {
        const mainBook = document.querySelector('.main-book');
        const bookCover = document.querySelector('.book-cover');
        const logoCircle = document.querySelector('.logo-circle svg');

        if (mainBook) {
            mainBook.addEventListener('mouseenter', () => {
                mainBook.style.transform = 'translateY(-12px) rotateY(8deg)';
                if (bookCover) {
                    bookCover.style.boxShadow = `
                        0 30px 60px rgba(0, 0, 0, 0.2),
                        0 12px 24px rgba(0, 0, 0, 0.15),
                        inset 0 0 0 1px rgba(255, 255, 255, 0.2)
                    `;
                }
            });
            mainBook.addEventListener('mouseleave', () => {
                mainBook.style.transform = 'translateY(0) rotateY(0deg)';
                if (bookCover) {
                    bookCover.style.boxShadow = `
                        0 20px 40px rgba(0, 0, 0, 0.15),
                        0 8px 16px rgba(0, 0, 0, 0.1),
                        inset 0 0 0 1px rgba(255, 255, 255, 0.1)
                    `;
                }
            });
        }

        this.enhanceFloatingDots();
        if (logoCircle) this.animateBookLogo(logoCircle);
        this.animateBookElements();
    }

    enhanceFloatingDots() {
        document.querySelectorAll('.floating-dot-1, .floating-dot-2, .floating-dot-3')
            .forEach((dot, index) => {
                dot.style.animationDelay = `${index * 1}s`;
                setInterval(() => {
                    const randomX = (Math.random() - 0.5) * 20;
                    const randomY = (Math.random() - 0.5) * 20;
                    dot.style.transform = `translate(${randomX}px, ${randomY}px)`;
                }, 3000 + index * 1000);
            });
    }

    animateBookLogo(logoElement) {
        let rotation = 0;
        const animate = () => {
            rotation += 0.5;
            logoElement.style.transform = `rotate(${Math.sin(rotation * 0.02) * 10}deg)`;
            requestAnimationFrame(animate);
        };
        animate();
    }

    animateBookElements() {
        [
            { selector: '.book-base', delay: 100 },
            { selector: '.book-pages', delay: 200 },
            { selector: '.text-line-1', delay: 300 },
            { selector: '.text-line-2', delay: 400 },
            { selector: '.text-line-3', delay: 500 }
        ].forEach(({ selector, delay }) => {
            setTimeout(() => {
                const element = document.querySelector(selector);
                if (element) {
                    element.style.opacity = '1';
                    if (selector.includes('text-line')) {
                        element.style.width = element.getAttribute('data-width') || '100%';
                    }
                }
            }, delay);
        });
    }

    // --- Scroll Effects ---
    setupScrollEffects() {
        let ticking = false;
        const updateScrollEffects = () => {
            const scrolled = window.pageYOffset;
            const parallax = scrolled * 0.5;
            document.querySelectorAll('.radial-gradient-1, .radial-gradient-2')
                .forEach(el => el.style.transform = `translateY(${parallax}px)`);
            const navbar = document.querySelector('.navbar');
            if (navbar) {
                if (scrolled > 50) {
                    navbar.style.backdropFilter = 'blur(20px)';
                    navbar.style.background = 'rgba(var(--background), 0.9)';
                } else {
                    navbar.style.backdropFilter = 'blur(12px)';
                    navbar.style.background = 'rgba(var(--background), 0.8)';
                }
            }
            ticking = false;
        };
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateScrollEffects);
                ticking = true;
            }
        });
    }

    // --- Interactive Elements ---
    setupInteractiveElements() {
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                if (targetElement) {
                    targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });

        this.setupButtonHandlers();
    }

    setupButtonHandlers() {
        document.querySelectorAll('.btn').forEach(button => {
            button.addEventListener('click', (e) => {
                // 1️⃣ Ripple effect
                this.createRipple(e, button);

                // 2️⃣ Determine message and redirect URL
                const buttonText = button.textContent.trim();
                let message = '';
                let redirectUrl = null;

                switch (buttonText) {
                    case 'Start Reading':
                        message = 'Redirecting to Sign In page...';
                        redirectUrl = "../SignInPage/signIn.html";
                        break;
                    case 'Browse Collection':
                        message = 'Sign in to browse our extensive collection of premium books.';
                        redirectUrl = "../SignInPage/signIn.html";
                        break;
                    case 'Sign In':
                    case 'Get Started Today':
                        message = 'Redirecting to Sign In page...';
                        redirectUrl = "../SignInPage/signIn.html";
                        break;
                    default:
                        break;
                }

                // 3️⃣ Show notification
                if (message) window.GlobalUtils?.showNotification?.(message);

                // 4️⃣ Redirect after delay (1.5s)
                if (redirectUrl) {
                    setTimeout(() => {
                        window.location.href = redirectUrl;
                    }, 1500);
                }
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

// Add styles for ripple & animations
const additionalStyles = `
.ripple { position: absolute; border-radius: 50%; background: rgba(255, 255, 255, 0.6); pointer-events: none; animation: ripple-animation 0.6s linear; }
@keyframes ripple-animation { to { transform: scale(4); opacity: 0; } }
.animate-in { animation: fadeInUp 0.6s ease forwards; }
`;
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Init
document.addEventListener('DOMContentLoaded', () => {
    new BookVault();
    document.body.classList.add('loaded');
});

document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('paused', document.hidden);
});
