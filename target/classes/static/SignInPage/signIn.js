class SignInApp {
    constructor() {
        this.theme = 'light';
        this.showPassword = false;
        this.isLoading = false;
        this.captchaAnswer = 11;

        this.initializeTheme();
        this.setupEventListeners();
        this.generateCaptcha();
        this.updateImages();
    }

    // Theme Management - Using GlobalUtils
    initializeTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
            this.theme = savedTheme;
        } else {
            // Auto-detect system preference
            this.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        this.applyTheme();
    }

    applyTheme() {
        const body = document.body;
        const themeIcon = document.getElementById('themeIcon');

        if (this.theme === 'dark') {
            body.classList.add('dark');
            themeIcon.className = 'fas fa-sun';
        } else {
            body.classList.remove('dark');
            themeIcon.className = 'fas fa-moon';
        }

        localStorage.setItem('theme', this.theme);
        this.updateImages();

        // Dispatch custom event for theme change (compatibility with existing system)
        window.dispatchEvent(new CustomEvent('themeChange', { detail: this.theme }));
    }

    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        // Use GlobalUtils notification instead
        if (window.GlobalUtils) {
            window.GlobalUtils.showNotification(`Theme switched to ${this.theme} mode`);
        }
    }

    updateImages() {
        const mainImage = document.getElementById('mainImage');
        if (this.theme === 'dark') {
            // Dark theme image
            mainImage.src = '../assets/signIn_placeholder.png';
        } else {
            // Light theme image
            mainImage.src = '../assets/signIn_placeholder.png';
        }
    }

    // Event Listeners Setup
    setupEventListeners() {
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Password visibility toggle
        document.getElementById('passwordToggle').addEventListener('click', () => {
            this.togglePasswordVisibility();
        });

        // Captcha refresh
        document.getElementById('captchaRefresh').addEventListener('click', () => {
            this.refreshCaptcha();
        });

        // Form submission
        document.getElementById('signInForm').addEventListener('submit', (e) => {
            this.handleFormSubmit(e);
        });

        // Forgot password
        document.getElementById('forgotPassword').addEventListener('click', () => {
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Redirecting to forgot password page...');
            }
            setTimeout(() => {
                window.location.href = '../ForgetPasswordPage/forgetPassword.html';
            }, 1000);
        });

        // Footer links - Updated with proper redirects
        document.getElementById('signUpLink').addEventListener('click', () => {
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Redirecting to sign up page...');
            }
            setTimeout(() => {
                window.location.href = '../SignUpPage/signUp.html';
            }, 1000);
        });

        document.getElementById('homeLink').addEventListener('click', () => {
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Redirecting to Home Page...');
            }
            setTimeout(() => {
                window.location.href = '../HomePage/index.html';
            }, 1000);
        });

        // Input animations and validation
        this.setupInputAnimations();
        this.setupRealTimeValidation();

        // Listen for theme changes from external sources (your existing GlobalUtils)
        window.addEventListener('themeChange', (event) => {
            if (event.detail !== this.theme) {
                this.theme = event.detail;
                this.applyTheme();
            }
        });

        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('theme')) {
                this.theme = e.matches ? 'dark' : 'light';
                this.applyTheme();
            }
        });
    }

    setupInputAnimations() {
        const inputs = document.querySelectorAll('.form-input');
        inputs.forEach(input => {
            input.addEventListener('focus', () => {
                input.parentElement.classList.add('focused');
            });

            input.addEventListener('blur', () => {
                input.parentElement.classList.remove('focused');
            });
        });
    }

    // Real-time validation setup
    setupRealTimeValidation() {
        const passwordInput = document.getElementById('password');
        const usernameInput = document.getElementById('username');
        const captchaInput = document.getElementById('captcha');

        // Password validation on input
        passwordInput.addEventListener('input', () => {
            this.validatePasswordField();
        });

        // Username validation on input
        usernameInput.addEventListener('input', () => {
            this.validateUsernameField();
        });

        // Captcha validation on input
        captchaInput.addEventListener('input', () => {
            this.validateCaptchaField();
        });
    }

    // Individual field validation methods
    validatePasswordField() {
        const passwordInput = document.getElementById('password');
        const password = passwordInput.value.trim();
        const wrapper = passwordInput.closest('.input-group');

        this.clearFieldError(wrapper);

//        if (password.length > 0 && password.length < 6) {
//            this.showFieldError(wrapper, 'Password must be at least 6 characters long');
//            return false;
//        }
        return true;
    }

    validateUsernameField() {
        const usernameInput = document.getElementById('username');
        const username = usernameInput.value.trim();
        const wrapper = usernameInput.closest('.input-group');

        this.clearFieldError(wrapper);

//        if (username.length > 0 && username.length < 4) {
//            this.showFieldError(wrapper, 'Username must be at least 4 characters long');
//            return false;
//        }
        return true;
    }

    validateCaptchaField() {
        const captchaInput = document.getElementById('captcha');
        const captcha = captchaInput.value.trim();
        const wrapper = captchaInput.closest('.input-group');

        this.clearFieldError(wrapper);

        if (captcha.length > 0 && (isNaN(parseInt(captcha)) || parseInt(captcha) !== this.captchaAnswer)) {
            this.showFieldError(wrapper, 'Incorrect captcha answer');
            return false;
        }
        return true;
    }

    // Helper methods for field validation
    showFieldError(wrapper, message) {
        const existingError = wrapper.querySelector('.field-error');
        if (existingError) {
            existingError.textContent = message;
            return;
        }

        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.textContent = message;
        errorDiv.style.cssText = `
            color: var(--destructive);
            font-size: 0.875rem;
            margin-top: 0.25rem;
            transition: all 0.2s ease;
            opacity: 0;
            transform: translateY(-5px);
        `;

        wrapper.appendChild(errorDiv);

        // Animate in
        requestAnimationFrame(() => {
            errorDiv.style.opacity = '1';
            errorDiv.style.transform = 'translateY(0)';
        });

        // Update input border color
        const input = wrapper.querySelector('.form-input');
        if (input) {
            input.style.borderColor = 'var(--destructive)';
        }
    }

    clearFieldError(wrapper) {
        const existingError = wrapper.querySelector('.field-error');
        if (existingError) {
            existingError.style.opacity = '0';
            existingError.style.transform = 'translateY(-5px)';
            setTimeout(() => {
                if (existingError.parentNode) {
                    existingError.remove();
                }
            }, 200);
        }

        // Reset input border color
        const input = wrapper.querySelector('.form-input');
        if (input) {
            input.style.borderColor = '';
        }
    }

    // Password Toggle
    togglePasswordVisibility() {
        this.showPassword = !this.showPassword;
        const passwordInput = document.getElementById('password');
        const passwordIcon = document.getElementById('passwordIcon');

        if (this.showPassword) {
            passwordInput.type = 'text';
            passwordIcon.className = 'fas fa-eye-slash';
        } else {
            passwordInput.type = 'password';
            passwordIcon.className = 'fas fa-eye';
        }
    }

    // Captcha Management
    generateCaptcha() {
        const num1 = Math.floor(Math.random() * 10) + 1;
        const num2 = Math.floor(Math.random() * 10) + 1;

        document.getElementById('captchaNum1').textContent = num1;
        document.getElementById('captchaNum2').textContent = num2;
        this.captchaAnswer = num1 + num2;

        // Clear captcha input and any errors
        const captchaInput = document.getElementById('captcha');
        captchaInput.value = '';
        const wrapper = captchaInput.closest('.input-group');
        this.clearFieldError(wrapper);
    }

    refreshCaptcha() {
        const refreshBtn = document.getElementById('captchaRefresh');
        const refreshIcon = document.getElementById('refreshIcon');

        // Add spinning animation
        refreshBtn.classList.add('spinning');

        setTimeout(() => {
            this.generateCaptcha();
            refreshBtn.classList.remove('spinning');
        }, 500);
    }

    // Form Validation and Submission with API call
    async handleFormSubmit(e) {
        e.preventDefault();

        if (this.isLoading) return;

        const formData = this.getFormData();

        // Validate form
        const validation = this.validateForm(formData);
        if (!validation.isValid) {
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification(validation.message);
            }
            // Optional: add red border + shake effect for captcha
            if (validation.message.includes("Captcha")) {
                const captchaInput = document.getElementById('captcha');
                captchaInput.classList.add('error-shake');
                setTimeout(() => captchaInput.classList.remove('error-shake'), 500);
            }
            return;
        }

        this.setLoading(true);

        try {
            // Make API call to your login endpoint
            const response = await this.makeLoginAPICall(formData);

            if (response.success) {
                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification('Sign in successful!');
                }

                // Store token if provided
                if (response.token) {
//                    localStorage.setItem('authToken', response.token);
                    sessionStorage.setItem('userToken', response.token);

                }

                // Store user data if provided
                if (response.user) {
//                    localStorage.setItem('userData', JSON.stringify(response.user));
                    sessionStorage.setItem('userData', JSON.stringify(response.user));
                }

                // Redirect after successful login
                setTimeout(() => {
                    if (window.GlobalUtils) {
                        window.GlobalUtils.showNotification('Redirecting to dashboard...');
                    }
                    // Redirect to homepage or dashboard
                    window.location.href = '../DashboardPage/dashboard.html';
                }, 1500);
            } else {
                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification(response.message || 'Invalid username or password');
                }
                this.generateCaptcha();
            }
        } catch (error) {
            console.error('Login error:', error);
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Login failed, Connection Error');
            }
            this.generateCaptcha();
        } finally {
            this.setLoading(false);
        }
    }

    // API call method
    async makeLoginAPICall(formData) {
        try {
            const response = await fetch('http://localhost:8080/api/v1/user/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    username: formData.username,
                    password: formData.password
                })
            });
            const data = await response.json();
            if (!response.ok) {
                return {
                    success: false,
                    message: data.message || 'Login failed'
                };
            }
            return {
                success: true,
                ...data
            };

        } catch (error) {
            console.error('API call failed:', error);
            return {
              success: false,
              message: "Unable to connect to server. Please try again later.",
              token: null,
              userDto: null
            };
        }
    }

    getFormData() {
        return {
            username: document.getElementById('username').value.trim(),
            password: document.getElementById('password').value.trim(),
            rememberMe: document.getElementById('rememberMe').checked,
            captcha: document.getElementById('captcha').value.trim()
        };
    }

    validateForm(formData) {
        if (!formData.username) {
            return { isValid: false, message: 'Please enter your username' };
        }

        if (formData.username.length < 3) {
            return { isValid: false, message: 'Username must be at least 3 characters long' };
        }

        if (!formData.password) {
            return { isValid: false, message: 'Please enter your password' };
        }

        if (formData.password.length < 6) {
            return { isValid: false, message: 'Password must be at least 6 characters long' };
        }

        if (!formData.captcha) {
            return { isValid: false, message: 'Please solve the captcha' };
        }

        if (parseInt(formData.captcha) !== this.captchaAnswer) {
            return { isValid: false, message: 'Incorrect captcha answer' };
        }

        return { isValid: true };
    }

    setLoading(loading) {
        this.isLoading = loading;
        const submitBtn = document.getElementById('submitBtn');
        const btnText = submitBtn.querySelector('.btn-text');
//        const btnSpinner = document.getElementById('btnSpinner');

        if (loading) {
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;
            btnText.textContent = 'Signing In...';
          btnSpinner.style.display = 'inline-block';
        } else {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
            btnText.textContent = 'Sign In';
//            btnSpinner.style.display = 'none';
        }
    }

    // Utility Methods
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
}

// Enhanced Features
class EnhancedSignIn extends SignInApp {
    constructor() {
        super();
        this.setupAdvancedFeatures();
    }

    setupAdvancedFeatures() {
        this.setupKeyboardShortcuts();
        this.setupAccessibility();
        this.setupSecurityFeatures();
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + Enter to submit form
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                document.getElementById('signInForm').dispatchEvent(new Event('submit'));
            }

            // Escape to clear form
            if (e.key === 'Escape') {
                this.clearForm();
            }

            // Ctrl/Cmd + K to toggle theme
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                this.toggleTheme();
            }
        });
    }

    setupAccessibility() {
        // Add ARIA labels
        const form = document.getElementById('signInForm');
        form.setAttribute('aria-label', 'Sign in form');

        // Focus management
        const inputs = form.querySelectorAll('input, button');
        inputs.forEach((input, index) => {
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Tab') {
                    // Custom tab navigation if needed
                }
            });
        });
    }

    setupSecurityFeatures() {
        // Basic brute force protection
        this.attemptCount = parseInt(localStorage.getItem('loginAttempts') || '0');
        this.maxAttempts = 5;
        this.lockoutTime = 300000; // 5 minutes

        // Monitor failed attempts
        const originalMakeLoginAPICall = this.makeLoginAPICall;
        this.makeLoginAPICall = async function(formData) {
            if (this.isLockedOut()) {
                throw new Error('Too many failed attempts. Please try again later.');
            }

            try {
                const result = await originalMakeLoginAPICall.call(this, formData);

                if (result.success) {
                    // Reset attempt count on successful login
                    this.attemptCount = 0;
                    localStorage.removeItem('loginAttempts');
                    localStorage.removeItem('lockoutTime');
                } else {
                    // Increment attempt count on failed login
                    this.attemptCount++;
                    localStorage.setItem('loginAttempts', this.attemptCount.toString());

                    if (this.attemptCount >= this.maxAttempts) {
                        localStorage.setItem('lockoutTime', Date.now().toString());
                        if (window.GlobalUtils) {
                            window.GlobalUtils.showNotification('Account temporarily locked due to too many failed attempts.');
                        }
                    }
                }

                return result;
            } catch (error) {
                throw error;
            }
        }.bind(this);
    }

    isLockedOut() {
        const lockoutTime = localStorage.getItem('lockoutTime');
        if (!lockoutTime) return false;

        const timeDiff = Date.now() - parseInt(lockoutTime);
        return timeDiff < this.lockoutTime;
    }

    clearForm() {
        document.getElementById('signInForm').reset();
        this.generateCaptcha();

        // Clear all field errors
        const errorMessages = document.querySelectorAll('.field-error');
        errorMessages.forEach(error => error.remove());

        // Reset input styles
        const inputs = document.querySelectorAll('.form-input');
        inputs.forEach(input => {
            input.style.borderColor = '';
        });

        if (window.GlobalUtils) {
            window.GlobalUtils.showNotification('Form cleared');
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize the enhanced sign-in application
    window.signInApp = new EnhancedSignIn();

    // Global functions for external access (compatibility with your existing system)
    window.toggleTheme = () => window.signInApp.toggleTheme();

    // Add some polish with entrance animations
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 100);
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Page is hidden, pause any animations
        document.body.classList.add('paused');
    } else {
        // Page is visible, resume animations
        document.body.classList.remove('paused');
    }
});

// Handle online/offline status
window.addEventListener('online', () => {
    if (window.GlobalUtils) {
        window.GlobalUtils.showNotification('Connection restored');
    }
});

window.addEventListener('offline', () => {
    if (window.GlobalUtils) {
        window.GlobalUtils.showNotification('Connection lost');
    }
});

// Error handling for uncaught errors
window.addEventListener('error', (e) => {
    console.error('Sign-in page error:', e.error);
    if (window.GlobalUtils) {
        window.GlobalUtils.showNotification('An unexpected error occurred');
    }
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled promise rejection:', e.reason);
    if (window.GlobalUtils) {
        window.GlobalUtils.showNotification('An unexpected error occurred');
    }
    e.preventDefault();
});