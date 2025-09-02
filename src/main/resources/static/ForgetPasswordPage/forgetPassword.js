class ForgotPasswordManager {
    constructor() {
        this.state = {
            email: '',
            otp: '',
            newPassword: '',
            confirmPassword: '',
            isLoading: false,
            timer: 0,
            timerInterval: null,
            showOtpModal: false,
            showPasswordModal: false
        };

        this.passwordStrengthLevels = [
            { score: 0, label: 'Very Weak', color: '#ff4757' },
            { score: 1, label: 'Weak', color: '#ff6b47' },
            { score: 2, label: 'Fair', color: '#ffa502' },
            { score: 3, label: 'Good', color: '#26de81' },
            { score: 4, label: 'Strong', color: '#2ed573' },
            { score: 5, label: 'Very Strong', color: '#0984e3' }
        ];

        this.init();
    }

    init() {
        // Initialize Lucide icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }

        this.bindEvents();
        this.loadTheme();
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.body.classList.toggle('dark', savedTheme === 'dark');
    }

    bindEvents() {
        // Email input validation
        const emailInput = document.getElementById('emailInput');
        const sendOtpBtn = document.getElementById('sendOtpBtn');

        emailInput.addEventListener('input', (e) => {
            this.state.email = e.target.value;
            this.validateEmail();
        });

        // Send OTP form submission
        const forgotPasswordForm = document.getElementById('forgotPasswordForm');
        forgotPasswordForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSendOtp();
        });

        // Resend OTP buttons
        const resendOtpBtn = document.getElementById('resendOtpBtn');
        const modalResendBtn = document.getElementById('modalResendBtn');

        resendOtpBtn.addEventListener('click', () => {
            this.handleResendOtp();
        });

        modalResendBtn.addEventListener('click', () => {
            this.handleResendOtp();
        });

        // Find user by username
        const findUserBtn = document.getElementById('findUserBtn');
        findUserBtn.addEventListener('click', () => {
            window.location.href = '../FindByUsernamePage/findUser.html';
        });

        // OTP input validation
        const otpInput = document.getElementById('otpInput');
        const verifyOtpBtn = document.getElementById('verifyOtpBtn');

        otpInput.addEventListener('input', (e) => {
            // Only allow numbers and limit to 6 digits
            e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6);
            this.state.otp = e.target.value;
            verifyOtpBtn.disabled = e.target.value.length !== 6;
        });

        // Verify OTP
        verifyOtpBtn.addEventListener('click', () => {
            this.handleVerifyOtp();
        });

        // Password inputs
        const newPasswordInput = document.getElementById('newPasswordInput');
        const confirmPasswordInput = document.getElementById('confirmPasswordInput');
        const resetPasswordBtn = document.getElementById('resetPasswordBtn');

        newPasswordInput.addEventListener('input', (e) => {
            this.state.newPassword = e.target.value;
            this.updatePasswordStrength();
            this.validatePasswordMatch();
        });

        confirmPasswordInput.addEventListener('input', (e) => {
            this.state.confirmPassword = e.target.value;
            this.validatePasswordMatch();
        });

        // Password toggles
        const toggleNewPassword = document.getElementById('toggleNewPassword');
        const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');

        toggleNewPassword.addEventListener('click', () => {
            this.togglePasswordVisibility(newPasswordInput, toggleNewPassword);
        });

        toggleConfirmPassword.addEventListener('click', () => {
            this.togglePasswordVisibility(confirmPasswordInput, toggleConfirmPassword);
        });

        // Reset password
        resetPasswordBtn.addEventListener('click', () => {
            this.handleResetPassword();
        });

        // Modal close on overlay click
        const modals = document.querySelectorAll('.modal-overlay');
        modals.forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });

        // Keyboard navigation for modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (this.state.showOtpModal) {
                    this.closeModal('otpModal');
                }
                if (this.state.showPasswordModal) {
                    this.closeModal('passwordModal');
                }
            }
        });
    }

    validateEmail() {
        const emailInput = document.getElementById('emailInput');
        const emailError = document.getElementById('emailError');
        const sendOtpBtn = document.getElementById('sendOtpBtn');

        const email = this.state.email.trim();
        let isValid = true;
        let errorMessage = '';

        if (email.length === 0) {
            isValid = false;
        }
        // Check minimum length
        else if (email.length < 5) {
            isValid = false;
            errorMessage = 'Email must be at least 5 characters long';
        }
        // Basic email format validation
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            isValid = false;
            errorMessage = 'Please enter a valid email address';
        }
        // Check if email is too long
        else if (email.length > 254) {
            isValid = false;
            errorMessage = 'Email address is too long';
        }

        // Update UI
        emailInput.classList.toggle('valid', isValid && email.length > 0);
        emailInput.classList.toggle('invalid', !isValid && email.length > 0);

        if (errorMessage && email.length > 0) {
            emailError.textContent = errorMessage;
            emailError.classList.add('show');
        } else {
            emailError.classList.remove('show');
        }

        sendOtpBtn.disabled = !isValid || this.state.isLoading || emailInput.disabled;

        return isValid;
    }

    async handleResendOtp() {
        if (this.state.isLoading) return;

        // Set loading state for modal resend button
        this.setLoading('modalResend', true);

        // Re-enable email input temporarily for resend
        const emailInput = document.getElementById('emailInput');
        const wasDisabled = emailInput.disabled;
        emailInput.disabled = false;
        emailInput.value = this.state.email;

        await this.handleSendOtp();

        // If it was disabled before, keep it disabled
        if (wasDisabled) {
            emailInput.disabled = true;
            emailInput.value = '';
        }

        // Remove loading state from modal resend button
        this.setLoading('modalResend', false);
    }

    async handleSendOtp() {
        if (!this.validateEmail() || this.state.isLoading) return;

        this.setLoading('sendOtp', true);

        try {
            // API call to send OTP
            const response = await fetch('http://localhost:8080/api/v1/user/send-email-otp/password-reset', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email: this.state.email })
            });

            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 2000));

            if (response.ok) {
                const data = await response.json();
                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification(data.message || 'OTP sent successfully to your email!');
                }

                // Reset email input after successful OTP send
                document.getElementById('emailInput').value = '';
                document.getElementById('emailInput').disabled = true;

                // Update email display in modal
                document.getElementById('emailDisplay').textContent = this.state.email;

                this.startTimer(60);
                this.showModal('otpModal');
            } else {
                const errorData = await response.json();
                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification(errorData.message || 'Failed to send OTP. Please try again.');
                }
            }
        } catch (error) {
            console.error('Send OTP error:', error);
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Network error. Please check your connection.');
            }
        } finally {
            this.setLoading('sendOtp', false);
        }
    }

    async handleVerifyOtp() {
        if (this.state.otp.length !== 6 || this.state.isLoading) return;

        this.setLoading('verifyOtp', true);

        try {
            // API call to verify OTP
            const response = await fetch('http://localhost:8080/api/v1/user/verify-email-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    email: this.state.email,
                    otp: this.state.otp
                })
            });

            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1500));

            if (response.ok) {
                const data = await response.json();

                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification(data.message || 'OTP verified successfully!');
                }
                this.closeModal('otpModal');
                setTimeout(() => {
                    this.showModal('passwordModal');
                }, 300);
            } else {
                const errorData = await response.json();
                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification(errorData.message || 'Invalid OTP. Please try again.');
                }
            }
        } catch (error) {
            console.error('Verify OTP error:', error);
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Network error. Please check your connection.');
            }
        } finally {
            this.setLoading('verifyOtp', false);
        }
    }

    async handleResetPassword() {
        if (!this.validatePasswordReset() || this.state.isLoading) return;

        this.setLoading('resetPassword', true);

        try {
            // API call to reset password - now includes email and password
            const response = await fetch('http://localhost:8080/api/v1/user/reset-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    email: this.state.email,
                    password: this.state.newPassword
                })
            });

            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 2000));

            if (response.ok) {
                const data = await response.json();

                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification(data.message || 'Password reset successfully!');
                }

                setTimeout(() => {
                    window.location.href = '../SignInPage/signIn.html';
                }, 1500);
            } else {
                const errorData = await response.json();
                if (window.GlobalUtils) {
                    window.GlobalUtils.showNotification(errorData.message || 'Failed to reset password. Please try again.');
                }
            }
        } catch (error) {
            console.error('Reset password error:', error);
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Failed to reset password. Please try again.');
            }
        } finally {
            this.setLoading('resetPassword', false);
        }
    }

    validatePasswordReset() {
        const strength = this.calculatePasswordStrength(this.state.newPassword);

        if (this.state.newPassword !== this.state.confirmPassword) {
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Passwords do not match');
            }
            return false;
        }

        if (strength.score < 3) {
            if (window.GlobalUtils) {
                window.GlobalUtils.showNotification('Password is too weak. Please choose a stronger password.');
            }
            return false;
        }

        return true;
    }

    calculatePasswordStrength(password) {
        let score = 0;
        if (password.length >= 8) score += 1;
        if (/[a-z]/.test(password)) score += 1;
        if (/[A-Z]/.test(password)) score += 1;
        if (/\d/.test(password)) score += 1;
        if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1;

        return this.passwordStrengthLevels[score];
    }

    updatePasswordStrength() {
        const passwordStrengthEl = document.getElementById('passwordStrength');
        const strengthLabel = document.getElementById('strengthLabel');
        const strengthFill = document.getElementById('strengthFill');

        if (!this.state.newPassword) {
            passwordStrengthEl.style.display = 'none';
            return;
        }

        const strength = this.calculatePasswordStrength(this.state.newPassword);
        const password = this.state.newPassword;

        passwordStrengthEl.style.display = 'block';
        strengthLabel.textContent = strength.label;
        strengthLabel.style.color = strength.color;
        strengthFill.style.width = `${(strength.score / 5) * 100}%`;
        strengthFill.style.backgroundColor = strength.color;

        // Update individual requirements
        this.updateRequirement('req-length', password.length >= 8);
        this.updateRequirement('req-uppercase', /[A-Z]/.test(password));
        this.updateRequirement('req-lowercase', /[a-z]/.test(password));
        this.updateRequirement('req-number', /\d/.test(password));
        this.updateRequirement('req-special', /[!@#$%^&*(),.?":{}|<>]/.test(password));

        this.updateResetButtonState();
    }

    updateRequirement(elementId, isMet) {
        const element = document.getElementById(elementId);
        const icon = element.querySelector('.req-icon');

        if (isMet) {
            element.classList.add('met');
            icon.setAttribute('data-lucide', 'check');
        } else {
            element.classList.remove('met');
            icon.setAttribute('data-lucide', 'x');
        }

        // Refresh lucide icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    validatePasswordMatch() {
        const passwordMatch = document.getElementById('passwordMatch');
        const confirmPasswordInput = document.getElementById('confirmPasswordInput');

        if (!this.state.confirmPassword) {
            passwordMatch.style.display = 'none';
            confirmPasswordInput.classList.remove('valid', 'invalid');
            this.updateResetButtonState();
            return;
        }

        const isMatch = this.state.newPassword === this.state.confirmPassword;

        passwordMatch.style.display = 'block';
        passwordMatch.classList.add('show');

        if (isMatch) {
            passwordMatch.textContent = '✓ Passwords match';
            passwordMatch.classList.remove('no-match');
            passwordMatch.classList.add('match');
            confirmPasswordInput.classList.add('valid');
            confirmPasswordInput.classList.remove('invalid');
        } else {
            passwordMatch.textContent = '✗ Passwords do not match';
            passwordMatch.classList.remove('match');
            passwordMatch.classList.add('no-match');
            confirmPasswordInput.classList.add('invalid');
            confirmPasswordInput.classList.remove('valid');
        }

        this.updateResetButtonState();
    }

    updateResetButtonState() {
        const resetPasswordBtn = document.getElementById('resetPasswordBtn');
        const strength = this.calculatePasswordStrength(this.state.newPassword);
        const isMatch = this.state.newPassword === this.state.confirmPassword;

        const isValid = this.state.newPassword &&
                      this.state.confirmPassword &&
                      isMatch &&
                      strength.score >= 3;

        resetPasswordBtn.disabled = !isValid || this.state.isLoading;
    }

    togglePasswordVisibility(input, button) {
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';

        const eyeIcon = button.querySelector('.eye-icon');
        const eyeOffIcon = button.querySelector('.eye-off-icon');

        if (isPassword) {
            eyeIcon.style.display = 'none';
            eyeOffIcon.style.display = 'block';
        } else {
            eyeIcon.style.display = 'block';
            eyeOffIcon.style.display = 'none';
        }
    }

    startTimer(seconds) {
        this.state.timer = seconds;
        this.updateTimerDisplay();

        const timerSection = document.getElementById('timerSection');
        const resendSection = document.getElementById('resendSection');
        const modalTimer = document.getElementById('modalTimer');
        const modalResendBtn = document.getElementById('modalResendBtn');

        // Show timer in main form and modal
        timerSection.style.display = 'block';
        modalTimer.style.display = 'block';

        // Hide resend buttons
        resendSection.style.display = 'none';
        modalResendBtn.style.display = 'none';

        this.state.timerInterval = setInterval(() => {
            this.state.timer--;
            this.updateTimerDisplay();

            if (this.state.timer <= 0) {
                clearInterval(this.state.timerInterval);

                // Hide timers and show resend buttons
                timerSection.style.display = 'none';
                modalTimer.style.display = 'none';

                if (this.state.showOtpModal) {
                    modalResendBtn.style.display = 'flex';
                } else {
                    resendSection.style.display = 'block';
                }
            }
        }, 1000);
    }

    updateTimerDisplay() {
        const timerDisplay = document.getElementById('timerDisplay');
        const modalTimerDisplay = document.getElementById('modalTimerDisplay');
        const mins = Math.floor(this.state.timer / 60);
        const secs = this.state.timer % 60;
        const timeString = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

        if (timerDisplay) timerDisplay.textContent = timeString;
        if (modalTimerDisplay) modalTimerDisplay.textContent = timeString;
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.add('show');

        if (modalId === 'otpModal') {
            this.state.showOtpModal = true;
            // Focus on OTP input
            setTimeout(() => {
                document.getElementById('otpInput').focus();
            }, 300);
        } else if (modalId === 'passwordModal') {
            this.state.showPasswordModal = true;
            // Focus on new password input
            setTimeout(() => {
                document.getElementById('newPasswordInput').focus();
            }, 300);
        }

        // Prevent body scroll
        document.body.style.overflow = 'hidden';
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.remove('show');

        if (modalId === 'otpModal') {
            this.state.showOtpModal = false;
        } else if (modalId === 'passwordModal') {
            this.state.showPasswordModal = false;
        }

        // Restore body scroll
        document.body.style.overflow = '';

        // Clear timer if closing OTP modal
        if (modalId === 'otpModal' && this.state.timerInterval) {
            clearInterval(this.state.timerInterval);
            document.getElementById('timerSection').style.display = 'none';
            document.getElementById('resendSection').style.display = 'none';
            document.getElementById('modalTimer').style.display = 'none';
            document.getElementById('modalResendBtn').style.display = 'none';

            // Re-enable email input
            const emailInput = document.getElementById('emailInput');
            emailInput.disabled = false;
            emailInput.value = this.state.email;
        }
    }

    setLoading(type, isLoading) {
        // Only set global loading state for main actions
        if (type !== 'modalResend') {
            this.state.isLoading = isLoading;
        }

        const buttonMap = {
            'sendOtp': 'sendOtpBtn',
            'verifyOtp': 'verifyOtpBtn',
            'resetPassword': 'resetPasswordBtn',
            'modalResend': 'modalResendBtn'
        };

        const button = document.getElementById(buttonMap[type]);

        if (isLoading) {
            button.classList.add('loading');
            button.disabled = true;
        } else {
            button.classList.remove('loading');
            // Re-enable based on validation state
            if (type === 'sendOtp') {
                button.disabled = !this.validateEmail();
            } else if (type === 'verifyOtp') {
                button.disabled = this.state.otp.length !== 6;
            } else if (type === 'resetPassword') {
                this.updateResetButtonState();
            } else if (type === 'modalResend') {
                button.disabled = false;
            }
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ForgotPasswordManager();
});