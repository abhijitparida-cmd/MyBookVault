class SignUpApp {
    constructor() {
        this.showPassword = false;
        this.showConfirmPassword = false;
        this.isSubmitting = false;
        this.emailVerified = false;
        this.mobileVerified = false;
        this.usernameAvailable = null;
        this.usernameCheckTimeout = null;

        // OTP Modal state
        this.otpModal = {
            isOpen: false,
            timeLeft: 120, // 2 minutes
            timer: null,
            isVerifying: false,
            isResending: false
        };

        // Loading states
        this.isSendingEmailOTP = false;
        this.isVerifyingMobile = false;
        this.isCheckingUsername = false;

        this.formData = {
            firstName: '',
            lastName: '',
            email: '',
            mobile: '',
            username: '',
            gender: '',
            password: '',
            confirmPassword: ''
        };

        this.setupEventListeners();
        this.setupValidation();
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

    // Event Listeners Setup
    setupEventListeners() {
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });
        // Password visibility toggles
        document.getElementById('passwordToggle').addEventListener('click', () => {
            this.togglePasswordVisibility('password');
        });

        document.getElementById('confirmPasswordToggle').addEventListener('click', () => {
            this.togglePasswordVisibility('confirmPassword');
        });

        // Form submission
        document.getElementById('signUpForm').addEventListener('submit', (e) => {
            this.handleFormSubmit(e);
        });

        // Send email OTP
        document.getElementById('sendEmailOtpBtn').addEventListener('click', () => {
            this.handleSendEmailOTP();
        });

        // Verify mobile
        document.getElementById('verifyMobileBtn').addEventListener('click', () => {
            this.handleVerifyMobile();
        });

        // Footer links
        document.getElementById('signInLink').addEventListener('click', () => {
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Redirecting to sign in page...');
            }
            setTimeout(() => {
                window.location.href = '../SignInPage/signIn.html';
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
        // OTP Modal events
        document.getElementById('closeOtpModal').addEventListener('click', () => {
            this.closeOTPModal();
        });

        document.getElementById('verifyOtpBtn').addEventListener('click', () => {
            this.handleVerifyOTP();
        });

        document.getElementById('resendOtpBtn').addEventListener('click', () => {
            this.handleResendOTP();
        });

        // OTP input Enter key
        document.getElementById('otpInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !this.otpModal.isVerifying) {
                this.handleVerifyOTP();
            }
        });

        // Close modal on overlay click
        document.getElementById('otpModal').addEventListener('click', (e) => {
            if (e.target.id === 'otpModal') {
                this.closeOTPModal();
            }
        });

        // OTP input formatting
        document.getElementById('otpInput').addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6);
        });
    }

    // Real-time validation setup
    setupValidation() {
        const fields = ['firstName', 'lastName', 'email', 'mobile', 'username', 'gender', 'password', 'confirmPassword'];

        fields.forEach(field => {
            const element = document.getElementById(field);
            if (element) {
                element.addEventListener('input', (e) => {
                    this.handleInputChange(field, e.target.value);
                });
            }
        });

        // Special handling for username with debounced API check
        document.getElementById('username').addEventListener('input', (e) => {
            this.handleUsernameChange(e.target.value);
        });

        // Special handling for mobile with verify button
        document.getElementById('mobile').addEventListener('input', (e) => {
            this.handleMobileChange(e.target.value);
        });

        // Password strength indicator
        document.getElementById('password').addEventListener('input', (e) => {
            this.updatePasswordStrength(e.target.value);
        });
    }

    // Handle input changes with validation
    handleInputChange(field, value) {
        this.formData[field] = value;
        this.validateField(field, value);
        this.updateFormState();
    }

    // Handle username change with API check
    handleUsernameChange(value) {
        this.formData.username = value;
        this.validateField('username', value);

        // Clear previous timeout
        if (this.usernameCheckTimeout) {
            clearTimeout(this.usernameCheckTimeout);
        }

        const wrapper = document.getElementById('usernameWrapper');
        const spinner = document.getElementById('usernameCheckSpinner');
        const successIcon = document.getElementById('usernameSuccessIcon');
        const errorIcon = document.getElementById('usernameErrorIcon');
        const errorMsg = document.getElementById('usernameError');
        const successMsg = document.getElementById('usernameSuccess');

        // Reset all states
        wrapper.classList.remove('username-available', 'username-unavailable');
        this.usernameAvailable = null;
        this.isCheckingUsername = false;

        // Hide all icons
        spinner.style.display = 'none';
        successIcon.style.display = 'none';
        errorIcon.style.display = 'none';

        // Hide all messages
        errorMsg.classList.remove('show');
        successMsg.classList.remove('show');

        // Only proceed if username is valid format and has minimum length
        if (value.length >= 4 && this.isValidUsername(value)) {
            // Set timeout for API check (1 second delay)
            this.usernameCheckTimeout = setTimeout(() => {
                this.isCheckingUsername = true;
                // Show only the spinner while checking
                spinner.style.display = 'block';
                this.checkUsernameAvailability(value);
            }, 1000);
        }

        this.updateFormState();
    }

    // Handle mobile change with verify button
    handleMobileChange(value) {
        this.formData.mobile = value;
        this.validateField('mobile', value);

        // Reset mobile verification status when mobile number changes
        if (this.mobileVerified) {
            this.mobileVerified = false;
            const verificationIcon = document.getElementById('mobileVerifiedIcon');
            if (verificationIcon) {
                verificationIcon.style.display = 'none';
            }
        }

        // Update verify mobile button state
        this.updateMobileVerifyButton();
        this.updateFormState();
    }

    // Update mobile verify button
    updateMobileVerifyButton() {
        const mobileVerifyContainer = document.getElementById('mobileVerifyContainer');
        const verifyMobileBtn = document.getElementById('verifyMobileBtn');

        if (this.isValidMobile(this.formData.mobile) && !this.mobileVerified) {
            mobileVerifyContainer.style.display = 'block';
            verifyMobileBtn.disabled = false;
        } else {
            if (!this.mobileVerified) {
                mobileVerifyContainer.style.display = 'none';
            }
            verifyMobileBtn.disabled = true;
        }
    }

    // Handle mobile verification
    async handleVerifyMobile() {
        const mobile = this.formData.mobile;
        if (!this.isValidMobile(mobile)) {
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Please enter a valid mobile number');
            }
            return;
        }

        const verifyBtn = document.getElementById('verifyMobileBtn');
        const verifySpinner = document.getElementById('verifyMobileSpinner');
        const verifyText = verifyBtn.querySelector('.verify-mobile-text');

        this.isVerifyingMobile = true;
        verifyBtn.disabled = true;
        verifySpinner.style.display = 'inline-block'; // Show spinner
        verifyText.textContent = 'Verifying...';
        verifyBtn.classList.add('loading');

        try {
            const response = await fetch('http://localhost:8080/api/v1/user/verify-mobileNum', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ mobile })
            });

            if (response.ok) {
                // Mobile number is available
                this.mobileVerified = true;

                // Show success indicator
                const verificationIcon = document.getElementById('mobileVerifiedIcon');
                verificationIcon.style.display = 'block';

                // Hide verify button
                const mobileVerifyContainer = document.getElementById('mobileVerifyContainer');
                mobileVerifyContainer.style.display = 'none';

                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification('Mobile number verified successfully!');
                }

                this.updateFormState();
            } else {
                const errorData = await response.json();
                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification(errorData.message || 'Mobile number is already taken');
                }
            }
        } catch (error) {
            console.error('Mobile verification error:', error);
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Connection error. Please try again.');
            }
        } finally {
            this.isVerifyingMobile = false;
            verifyBtn.disabled = false;
            verifySpinner.style.display = 'none'; // Hide spinner
            verifyText.textContent = 'Verify Mobile';
            verifyBtn.classList.remove('loading');
        }
    }

    // Check username availability via API
    async checkUsernameAvailability(username) {
        try {
            const response = await fetch('http://localhost:8080/api/v1/user/check-username', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ username })
            });

            const wrapper = document.getElementById('usernameWrapper');
            const spinner = document.getElementById('usernameCheckSpinner');
            const successIcon = document.getElementById('usernameSuccessIcon');
            const errorIcon = document.getElementById('usernameErrorIcon');
            const errorMsg = document.getElementById('usernameError');
            const successMsg = document.getElementById('usernameSuccess');

            this.isCheckingUsername = false;

            // Hide spinner after check
            spinner.style.display = 'none';

            if (response.ok) {
                const data = await response.json();
                if (data.available) {
                    // Username is available
                    this.usernameAvailable = true;
                    wrapper.classList.add('username-available');
                    wrapper.classList.remove('username-unavailable');

                    // Show static success check mark (no rotation)
                    successIcon.style.display = 'block';
                    errorIcon.style.display = 'none';

                    errorMsg.classList.remove('show');
                    successMsg.textContent = 'Username is available!';
                    successMsg.classList.add('show');

                    if (window.GlobalUtils) {
                        window.GlobalUtils.showNotification('Username is available!');
                    }
                } else {
                    // Username is not available
                    this.usernameAvailable = false;
                    wrapper.classList.add('username-unavailable');
                    wrapper.classList.remove('username-available');

                    // Show error cross mark
                    errorIcon.style.display = 'block';
                    successIcon.style.display = 'none';

                    successMsg.classList.remove('show');
                    errorMsg.textContent = data.message || 'Username is already taken';
                    errorMsg.classList.add('show');

                    if (window.GlobalUtils) {
                        window.GlobalUtils.showNotification('Username is already taken');
                    }
                }
            } else {
                const errorData = await response.json();
                // Username is not available
                this.usernameAvailable = false;
                wrapper.classList.add('username-unavailable');
                wrapper.classList.remove('username-available');

                // Show error cross mark
                errorIcon.style.display = 'block';
                successIcon.style.display = 'none';

                successMsg.classList.remove('show');
                errorMsg.textContent = errorData.message || 'Username is already taken';
                errorMsg.classList.add('show');

                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification(errorData.message || 'Username is already taken');
                }
            }
        } catch (error) {
            console.error('Username check failed:', error);
            this.isCheckingUsername = false;

            const spinner = document.getElementById('usernameCheckSpinner');
            const successIcon = document.getElementById('usernameSuccessIcon');
            const errorIcon = document.getElementById('usernameErrorIcon');

            // Hide all icons on error
            spinner.style.display = 'none';
            successIcon.style.display = 'none';
            errorIcon.style.display = 'none';

            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Could not verify username availability. Please try again.');
            }
        }

        this.updateFormState();
    }

    // Field validation
    validateField(field, value) {
        const errorElement = document.getElementById(`${field}Error`);
        let error = '';

        switch (field) {
            case 'firstName':
            case 'lastName':
                if (value.trim().length < 2) {
                    error = 'Must be at least 2 characters';
                }
                break;

            case 'email':
                if (value && !this.isValidEmail(value)) {
                    error = 'Please enter a valid email address';
                }
                break;

            case 'mobile':
                if (value && !this.isValidMobile(value)) {
                    error = 'Please enter a valid mobile number';
                }
                break;

            case 'username':
                if (value && !this.isValidUsername(value)) {
                    error = 'Username must be 3-20 characters, alphanumeric and underscore only';
                }
                break;

            case 'password':
                if (value.length > 0 && value.length < 6) {
                    error = 'Password must be at least 6 characters';
                }
                // Also validate confirm password if it exists
                if (this.formData.confirmPassword) {
                    this.validateField('confirmPassword', this.formData.confirmPassword);
                }
                break;

            case 'confirmPassword':
                if (value && value !== this.formData.password) {
                    error = 'Passwords do not match';
                }
                break;
        }

        if (error) {
            errorElement.textContent = error;
            errorElement.classList.add('show');
        } else {
            errorElement.classList.remove('show');
        }
    }

    // Validation helpers
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const value = email.trim();

        // Must be at least 8 characters long
        if (value.length < 8) {
            return false;
        }

        return emailRegex.test(value);
    }

    isValidMobile(mobile) {
        const mobileRegex = /^[6-9]\d{9}$/; // Indian mobile number format
        return mobileRegex.test(mobile);
    }

    isValidUsername(username) {
        const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
        return usernameRegex.test(username);
    }

    // Password strength checker
    updatePasswordStrength(password) {
        const strengthContainer = document.getElementById('passwordStrength');
        const strengthLabel = document.getElementById('strengthLabel');
        const strengthFill = document.getElementById('strengthFill');
        const requirementsList = document.getElementById('strengthRequirements');

        if (!password) {
            strengthContainer.style.display = 'none';
            return;
        }

        strengthContainer.style.display = 'block';

        let score = 0;
        const requirements = [];

        // Check requirements
        if (password.length >= 8) {
            score += 1;
            requirements.push({ met: true, text: 'At least 8 characters' });
        } else {
            requirements.push({ met: false, text: 'At least 8 characters' });
        }

        if (/[a-z]/.test(password)) {
            score += 1;
            requirements.push({ met: true, text: 'Include lowercase letters' });
        } else {
            requirements.push({ met: false, text: 'Include lowercase letters' });
        }

        if (/[A-Z]/.test(password)) {
            score += 1;
            requirements.push({ met: true, text: 'Include uppercase letters' });
        } else {
            requirements.push({ met: false, text: 'Include uppercase letters' });
        }

        if (/\d/.test(password)) {
            score += 1;
            requirements.push({ met: true, text: 'Include numbers' });
        } else {
            requirements.push({ met: false, text: 'Include numbers' });
        }

        if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
            score += 1;
            requirements.push({ met: true, text: 'Include special characters' });
        } else {
            requirements.push({ met: false, text: 'Include special characters' });
        }

        // Update strength indicator
        const percentage = (score / 5) * 100;
        strengthFill.style.width = `${percentage}%`;

        let label, color;
        if (score >= 4) {
            label = 'Strong';
            color = 'var(--success)';
        } else if (score >= 3) {
            label = 'Moderate';
            color = 'var(--warning)';
        } else if (score >= 2) {
            label = 'Weak';
            color = '#f59e0b';
        } else {
            label = 'Very Weak';
            color = 'var(--destructive)';
        }

        strengthLabel.textContent = label;
        strengthLabel.style.color = color;
        strengthFill.style.backgroundColor = color;

        // Update requirements list
        requirementsList.innerHTML = requirements.map(req => `
            <li>
                <i class="fas fa-${req.met ? 'check' : 'times'}" style="color: ${req.met ? 'var(--success)' : 'var(--destructive)'}"></i>
                ${req.text}
            </li>
        `).join('');
    }

    // Password visibility toggle
    togglePasswordVisibility(field) {
        const input = document.getElementById(field);
        const icon = document.getElementById(`${field}Icon`);

        if (field === 'password') {
            this.showPassword = !this.showPassword;
            input.type = this.showPassword ? 'text' : 'password';
            icon.className = this.showPassword ? 'fas fa-eye-slash' : 'fas fa-eye';
        } else if (field === 'confirmPassword') {
            this.showConfirmPassword = !this.showConfirmPassword;
            input.type = this.showConfirmPassword ? 'text' : 'password';
            icon.className = this.showConfirmPassword ? 'fas fa-eye-slash' : 'fas fa-eye';
        }
    }

    // Update form state (enable/disable buttons)
    updateFormState() {
        const sendOtpBtn = document.getElementById('sendEmailOtpBtn');
        const submitBtn = document.getElementById('submitBtn');

        // Enable send OTP button if email is valid and not verified
        sendOtpBtn.disabled = !(this.isValidEmail(this.formData.email) && !this.emailVerified);

        // Enable submit button if form is complete and valid
        submitBtn.disabled = !this.isFormComplete();
    }

    // Check if form is complete and valid
    isFormComplete() {
        const requiredFields = ['firstName', 'lastName', 'email', 'mobile', 'username', 'gender', 'password', 'confirmPassword'];
        const hasAllFields = requiredFields.every(field => this.formData[field].trim() !== '');

        // Check if all validations pass
        const noErrors = !document.querySelectorAll('.error-message.show').length;

        // Check specific conditions
        const passwordsMatch = this.formData.password === this.formData.confirmPassword;
        const emailVerified = this.emailVerified;
        const mobileVerified = this.mobileVerified;
        const usernameValid = this.usernameAvailable === true;

        return hasAllFields && noErrors && passwordsMatch && emailVerified && mobileVerified && usernameValid;
    }

    // Email OTP functionality
    async handleSendEmailOTP() {
        const email = this.formData.email;
        if (!this.isValidEmail(email)) {
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Please enter a valid email address');
            }
            return;
        }

        const sendBtn = document.getElementById('sendEmailOtpBtn');
        const sendSpinner = document.getElementById('sendOtpSpinner');
        const btnText = sendBtn.querySelector('.btn-text');

        this.isSendingEmailOTP = true;
        sendBtn.disabled = true;
        sendSpinner.style.display = 'inline-block'; // Show spinner
        btnText.textContent = 'Sending...';
        sendBtn.classList.add('loading');

        try {
            const response = await fetch('http://localhost:8080/api/v1/user/send-email-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ email })
            });

            if (response.ok) {
                this.isSendingEmailOTP = false;
                sendSpinner.style.display = 'none';
                btnText.textContent = 'Send OTP';
                sendBtn.classList.remove('loading');

                this.openOTPModal(email);
                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification('OTP sent to your email');
                }
            } else {
                const errorData = await response.json();
                this.isSendingEmailOTP = false;
                sendSpinner.style.display = 'none'; // Hide spinner
                btnText.textContent = 'Send OTP';
                sendBtn.classList.remove('loading');
                sendBtn.disabled = false;

                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification(errorData.message || 'Failed to send OTP');
                }
            }
        } catch (error) {
            console.error('Send OTP error:', error);
            this.isSendingEmailOTP = false;
            sendSpinner.style.display = 'none'; // Hide spinner
            btnText.textContent = 'Send OTP';
            sendBtn.classList.remove('loading');
            sendBtn.disabled = false;

            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Connection error. Please try again.');
            }
        }
    }

    // Open OTP Modal
    openOTPModal(email) {
        const modal = document.getElementById('otpModal');
        const contactInfo = document.getElementById('otpContactInfo');
        const otpInput = document.getElementById('otpInput');

        contactInfo.textContent = email;
        otpInput.value = '';
        modal.style.display = 'flex';

        this.otpModal.isOpen = true;
        this.startOTPTimer();

        // Focus on input
        setTimeout(() => otpInput.focus(), 100);
    }

    // Close OTP Modal
    closeOTPModal() {
        const modal = document.getElementById('otpModal');
        modal.style.display = 'none';

        this.otpModal.isOpen = false;
        this.stopOTPTimer();

        // Reset modal state
        document.getElementById('otpInput').value = '';
        document.getElementById('resendOtpBtn').style.display = 'none';
        document.getElementById('verifyOtpBtn').disabled = false;

        // Hide all spinners
        document.getElementById('verifyOtpSpinner').style.display = 'none';
        document.getElementById('resendOtpSpinner').style.display = 'none';
    }

    // Start OTP Timer
    startOTPTimer() {
        this.otpModal.timeLeft = 120; // 2 minutes
        this.updateTimerDisplay();

        const resendBtn = document.getElementById('resendOtpBtn');
        resendBtn.style.display = 'none';

        this.otpModal.timer = setInterval(() => {
            this.otpModal.timeLeft--;
            this.updateTimerDisplay();

            if (this.otpModal.timeLeft <= 0) {
                this.stopOTPTimer();
                resendBtn.style.display = 'block';
            }
        }, 1000);
    }

    // Stop OTP Timer
    stopOTPTimer() {
        if (this.otpModal.timer) {
            clearInterval(this.otpModal.timer);
            this.otpModal.timer = null;
        }
    }

    // Update Timer Display
    updateTimerDisplay() {
        const timerText = document.getElementById('otpTimerText');
        const minutes = Math.floor(this.otpModal.timeLeft / 60);
        const seconds = this.otpModal.timeLeft % 60;

        if (this.otpModal.timeLeft > 0) {
            timerText.textContent = `Time remaining: ${minutes}:${seconds.toString().padStart(2, '0')}`;
        } else {
            timerText.textContent = 'Code expired';
        }
    }

    // Verify OTP
    async handleVerifyOTP() {
        const otp = document.getElementById('otpInput').value.trim();

        if (otp.length !== 6) {
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Please enter a 6-digit OTP');
            }
            return;
        }

        const verifyBtn = document.getElementById('verifyOtpBtn');
        const verifySpinner = document.getElementById('verifyOtpSpinner');
        const verifyText = verifyBtn.querySelector('.verify-text');

        this.otpModal.isVerifying = true;
        verifyBtn.disabled = true;
        verifyBtn.classList.add('loading');
        verifySpinner.style.display = 'inline-block'; // Show spinner
        verifyText.style.opacity = '0.7';

        try {
            const response = await fetch('http://localhost:8080/api/v1/user/verify-email-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    email: this.formData.email,
                    otp: otp
                })
            });

            if (response.ok) {
                // OTP verified successfully
                this.emailVerified = true;
                this.closeOTPModal();

                // Show success indicator
                const verificationIcon = document.getElementById('emailVerifiedIcon');
                verificationIcon.style.display = 'block';

                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification('Email verified successfully!');
                }

                this.updateFormState();
            } else {
                const errorData = await response.json();
                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification(errorData.message || 'Invalid OTP. Please try again.');
                }
            }
        } catch (error) {
            console.error('Verify OTP error:', error);
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Connection error. Please try again.');
            }
        } finally {
            this.otpModal.isVerifying = false;
            verifyBtn.disabled = false;
            verifyBtn.classList.remove('loading');
            verifySpinner.style.display = 'none'; // Hide spinner
            verifyText.style.opacity = '1';
        }
    }

    // Resend OTP
    async handleResendOTP() {
        const resendBtn = document.getElementById('resendOtpBtn');
        const resendSpinner = document.getElementById('resendOtpSpinner');
        const resendText = resendBtn.querySelector('.resend-text');

        this.otpModal.isResending = true;
        resendBtn.disabled = true;
        resendBtn.classList.add('loading');
        resendSpinner.style.display = 'inline-block'; // Show spinner
        resendText.style.opacity = '0.7';

        try {
            const response = await fetch('http://localhost:8080/api/v1/user/send-email-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ email: this.formData.email })
            });

            if (response.ok) {
                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification('OTP resent successfully');
                }

                // Hide resend button and restart timer
                resendBtn.style.display = 'none';
                document.getElementById('otpInput').value = '';
                this.startOTPTimer();
            } else {
                const errorData = await response.json();
                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification(errorData.message || 'Failed to resend OTP');
                }
            }
        } catch (error) {
            console.error('Resend OTP error:', error);
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Connection error. Please try again.');
            }
        } finally {
            this.otpModal.isResending = false;
            resendBtn.disabled = false;
            resendBtn.classList.remove('loading');
            resendSpinner.style.display = 'none'; // Hide spinner
            resendText.style.opacity = '1';
        }
    }

    // Form submission
    async handleFormSubmit(e) {
        e.preventDefault();

        if (!this.isFormComplete()) {
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Please complete all required fields and verify your email and mobile');
            }
            return;
        }

        const submitBtn = document.getElementById('submitBtn');
        const submitSpinner = document.getElementById('submitSpinner');
        const btnText = submitBtn.querySelector('.btn-text');

        this.isSubmitting = true;
        submitBtn.disabled = true;
        submitBtn.classList.add('loading');
        submitSpinner.style.display = 'inline-block'; // Show spinner
        btnText.textContent = 'Creating Account...';

        try {
            // Prepare data for signup API (exclude confirmPassword)
            const signUpData = {
                firstName: this.formData.firstName,
                lastName: this.formData.lastName,
                email: this.formData.email,
                mobile: this.formData.mobile,
                username: this.formData.username,
                gender: this.formData.gender,
                password: this.formData.password
            };

            const response = await fetch('http://localhost:8080/api/v1/user/sign-up', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(signUpData)
            });

            if (response.ok) {
                const responseData = await response.json();

                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification('Account created successfully! Welcome aboard!');
                }

                // Redirect to sign in page
                setTimeout(() => {
                    if (window.GlobalUtils) {
                        window.GlobalUtils.showNotification('Redirecting to sign in page...');
                    }
                    window.location.href = '../SignInPage/signIn.html';
                }, 1500);
            } else {
                const errorData = await response.json();
                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification(errorData.message || 'Failed to create account. Please try again.');
                }
            }
        } catch (error) {
            console.error('Sign up error:', error);
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Connection error. Please try again.');
            }
        } finally {
            this.isSubmitting = false;
            submitBtn.disabled = false;
            submitBtn.classList.remove('loading');
            submitSpinner.style.display = 'none'; // Hide spinner
            btnText.textContent = 'Sign Up';
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize the sign-up application
    window.signUpApp = new SignUpApp();

    // Add entrance animations
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 100);
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        document.body.classList.add('paused');
    } else {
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

// Error handling
window.addEventListener('error', (e) => {
    console.error('Sign-up page error:', e.error);
    if (window.GlobalUtils) {
        window.GlobalUtils.showNotification('An unexpected error occurred');
    }
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled promise rejection:', e.reason);
    if (window.GlobalUtils) {
        window.GlobalUtils.showNotification('An unexpected error occurred');
    }
    e.preventDefault();
});