class FindUserApp {
    constructor() {
        this.selectedUser = null;
        this.otpTimer = 0;
        this.timerInterval = null;

        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Username input
        const usernameInput = document.getElementById('usernameInput');
        usernameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.findUser();
            }
        });

        // Find user button
        document.getElementById('findUserBtn').addEventListener('click', () => this.findUser());

        // OTP modal
        document.getElementById('otpInput').addEventListener('input',
            window.GlobalUtils.debounce((e) => this.handleOtpInput(e), 100)
        );
        document.getElementById('verifyOtpBtn').addEventListener('click', () => this.verifyOtp());
        document.getElementById('modalResendBtn').addEventListener('click', () => this.resendOtp());

        // Password modal
        document.getElementById('newPasswordInput').addEventListener('input',
            window.GlobalUtils.debounce((e) => this.handlePasswordInput(e), 200)
        );
        document.getElementById('confirmPasswordInput').addEventListener('input',
            window.GlobalUtils.debounce((e) => this.handleConfirmPasswordInput(e), 200)
        );
        document.getElementById('toggleNewPassword').addEventListener('click', () =>
            this.togglePasswordVisibility('newPasswordInput', 'toggleNewPassword')
        );
        document.getElementById('toggleConfirmPassword').addEventListener('click', () =>
            this.togglePasswordVisibility('confirmPasswordInput', 'toggleConfirmPassword')
        );
        document.getElementById('resetPasswordBtn').addEventListener('click', () => this.resetPassword());

        // Modal overlays
        document.getElementById('otpModal').addEventListener('click', (e) => {
            if (e.target.id === 'otpModal') {
                this.closeModal('otpModal');
            }
        });

        document.getElementById('passwordModal').addEventListener('click', (e) => {
            if (e.target.id === 'passwordModal') {
                this.closeModal('passwordModal');
            }
        });

        // Keyboard events for modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (document.getElementById('otpModal').classList.contains('show')) {
                    this.closeModal('otpModal');
                }
                if (document.getElementById('passwordModal').classList.contains('show')) {
                    this.closeModal('passwordModal');
                }
            }
        });
    }

    setLoading(buttonId, isLoading) {
        const button = document.getElementById(buttonId);
        if (isLoading) {
            button.classList.add('loading');
            button.disabled = true;
        } else {
            button.classList.remove('loading');
            button.disabled = false;
        }
    }

    async findUser() {
        const username = document.getElementById('usernameInput').value.trim();
        if (!username) {
            window.GlobalUtils.showNotification('Please enter a username');
            return;
        }

        this.setLoading('findUserBtn', true);
        document.getElementById('searchResults').style.display = 'none';

        try {
            const response = await fetch('http://localhost:8080/api/v1/user/findUser', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username: username }),
            });

            if (response.ok) {
                const data = await response.json();

                if (data.users && Array.isArray(data.users) && data.users.length > 0) {
                    this.displayUsers(data.users);
                    window.GlobalUtils.showNotification(`Found ${data.users.length} user(s)`);
                } else if (data.user) {
                    this.displayUsers([data.user]);
                    window.GlobalUtils.showNotification('User found successfully');
                } else {
                    this.showNoUsersFound();
                    window.GlobalUtils.showNotification('No users found with that username');
                }
            } else {
                const errorData = await response.json();
                this.showNoUsersFound();
                window.GlobalUtils.showNotification(errorData.message || 'Failed to search for user');
            }
        } catch (error) {
            console.error('Search error:', error);
            this.showNoUsersFound();
            window.GlobalUtils.showNotification('Network error. Please check your connection and try again.');
        } finally {
            this.setLoading('findUserBtn', false);
        }
    }

    displayUsers(users) {
        const usersList = document.getElementById('usersList');
        const searchResults = document.getElementById('searchResults');

        usersList.innerHTML = '';

        users.forEach((user, index) => {
            const userCard = document.createElement('div');
            userCard.className = 'user-card';
            userCard.setAttribute('tabindex', '0');
            userCard.setAttribute('role', 'button');
            userCard.setAttribute('aria-label', `Send OTP to ${user.username}`);

            userCard.innerHTML = `
                <div class="user-info">
                    <div class="user-details">
                        <h4>${this.escapeHtml(user.username)}</h4>
                        <p>Click to send OTP</p>
                    </div>
                    <div class="user-spinner" style="display: none;"></div>
                </div>
            `;

            const handleUserSelection = () => this.sendOtp(user, userCard);
            userCard.addEventListener('click', handleUserSelection);
            userCard.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleUserSelection();
                }
            });

            usersList.appendChild(userCard);
        });

        searchResults.style.display = 'block';
    }

    showNoUsersFound() {
        document.getElementById('searchResults').style.display = 'none';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    async sendOtp(user, userCard) {
        if (userCard.classList.contains('loading')) {
            return;
        }

        this.selectedUser = user;
        userCard.classList.add('loading');
        userCard.style.pointerEvents = 'none';
        userCard.querySelector('.user-spinner').style.display = 'block';

        try {
            const response = await fetch('http://localhost:8080/api/v1/user/send-email-otp/password-reset', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: user.email }),
            });

            if (response.ok) {
                const data = await response.json();
                this.showOtpModal();
                window.GlobalUtils.showNotification(data.message || 'OTP sent to your email successfully');
            } else {
                const errorData = await response.json();
                window.GlobalUtils.showNotification(errorData.message || 'Failed to send OTP. Please try again.');
            }
        } catch (error) {
            console.error('Send OTP error:', error);
            window.GlobalUtils.showNotification('Network error. Please check your connection and try again.');
        } finally {
            userCard.classList.remove('loading');
            userCard.style.pointerEvents = 'auto';
            userCard.querySelector('.user-spinner').style.display = 'none';
        }
    }

    showOtpModal() {
        document.getElementById('emailDisplay').textContent = this.selectedUser.email;
        document.getElementById('otpInput').value = '';
        document.getElementById('verifyOtpBtn').disabled = true;

        this.startOtpTimer(60); // 1 minute
        this.showModal('otpModal');

        // Focus on OTP input
        setTimeout(() => {
            document.getElementById('otpInput').focus();
        }, 100);
    }

    startOtpTimer(seconds) {
        this.otpTimer = seconds;
        const timerDisplay = document.getElementById('modalTimerDisplay');
        const timerElement = document.getElementById('modalTimer');
        const resendBtn = document.getElementById('modalResendBtn');

        timerElement.style.display = 'block';
        resendBtn.style.display = 'none';

        this.updateTimerDisplay();

        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }

        this.timerInterval = setInterval(() => {
            this.otpTimer--;

            if (this.otpTimer <= 0) {
                clearInterval(this.timerInterval);
                timerElement.style.display = 'none';
                resendBtn.style.display = 'block';
            } else {
                this.updateTimerDisplay();
            }
        }, 1000);
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.otpTimer / 60);
        const seconds = this.otpTimer % 60;
        const display = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        document.getElementById('modalTimerDisplay').textContent = display;
    }

    handleOtpInput(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 6) {
            value = value.slice(0, 6);
        }
        e.target.value = value;

        document.getElementById('verifyOtpBtn').disabled = value.length !== 6;
    }

    async verifyOtp() {
        const otp = document.getElementById('otpInput').value;
        if (!otp || otp.length !== 6 || !this.selectedUser) {
            return;
        }

        this.setLoading('verifyOtpBtn', true);

        try {
            const response = await fetch('http://localhost:8080/api/v1/user/verify-email-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    otp: otp,
                    email: this.selectedUser.email
                }),
            });

            if (response.ok) {
                const data = await response.json();
                this.closeModal('otpModal');
                this.showPasswordModal();
                window.GlobalUtils.showNotification(data.message || 'OTP verified successfully');

                if (this.timerInterval) {
                    clearInterval(this.timerInterval);
                }
            } else {
                const errorData = await response.json();
                window.GlobalUtils.showNotification(errorData.message || 'Invalid OTP. Please check and try again.');

                // Clear the OTP input on error
                document.getElementById('otpInput').value = '';
                document.getElementById('verifyOtpBtn').disabled = true;
            }
        } catch (error) {
            console.error('Verify OTP error:', error);
            window.GlobalUtils.showNotification('Network error. Please check your connection and try again.');
        } finally {
            this.setLoading('verifyOtpBtn', false);
        }
    }

    async resendOtp() {
        if (!this.selectedUser) {
            return;
        }

        this.setLoading('modalResendBtn', true);

        try {
            const response = await fetch('http://localhost:8080/api/v1/user/send-email-otp/password-reset', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: this.selectedUser.email }),
            });

            if (response.ok) {
                const data = await response.json();
                this.startOtpTimer(60);
                window.GlobalUtils.showNotification(data.message || 'OTP resent to your email successfully');
            } else {
                const errorData = await response.json();
                window.GlobalUtils.showNotification(errorData.message || 'Failed to resend OTP. Please try again.');
            }
        } catch (error) {
            console.error('Resend OTP error:', error);
            window.GlobalUtils.showNotification('Network error. Please check your connection and try again.');
        } finally {
            this.setLoading('modalResendBtn', false);
        }
    }

    showPasswordModal() {
        document.getElementById('newPasswordInput').value = '';
        document.getElementById('confirmPasswordInput').value = '';
        document.getElementById('passwordStrength').style.display = 'none';
        document.getElementById('passwordMatch').style.display = 'none';
        document.getElementById('resetPasswordBtn').disabled = true;

        this.showModal('passwordModal');

        // Focus on password input
        setTimeout(() => {
            document.getElementById('newPasswordInput').focus();
        }, 100);
    }

    handlePasswordInput(e) {
        const password = e.target.value;
        const strengthContainer = document.getElementById('passwordStrength');

        if (password) {
            strengthContainer.style.display = 'block';
            this.updatePasswordStrength(password);
        } else {
            strengthContainer.style.display = 'none';
        }

        this.checkPasswordMatch();
    }

    handleConfirmPasswordInput(e) {
        this.checkPasswordMatch();
    }

    updatePasswordStrength(password) {
        const requirements = [
            { id: 'req-length', test: password.length >= 8 },
            { id: 'req-uppercase', test: /[A-Z]/.test(password) },
            { id: 'req-lowercase', test: /[a-z]/.test(password) },
            { id: 'req-number', test: /\d/.test(password) },
            { id: 'req-special', test: /[^A-Za-z0-9]/.test(password) }
        ];

        let score = 0;
        requirements.forEach(req => {
            const element = document.getElementById(req.id);
            if (req.test) {
                score++;
                element.classList.add('met');
                element.querySelector('.req-icon').setAttribute('data-lucide', 'check');
            } else {
                element.classList.remove('met');
                element.querySelector('.req-icon').setAttribute('data-lucide', 'x');
            }
        });

        // Update strength bar and label
        const strengthFill = document.getElementById('strengthFill');
        const strengthLabel = document.getElementById('strengthLabel');

        const levels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
        const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#16a34a'];

        const level = Math.min(score, 4);
        strengthFill.style.width = `${(score / 5) * 100}%`;
        strengthFill.style.backgroundColor = colors[level];
        strengthLabel.textContent = levels[level];
        strengthLabel.style.color = colors[level];

        // Re-create icons
        lucide.createIcons();

        this.checkPasswordMatch();
        return score;
    }

    checkPasswordMatch() {
        const newPassword = document.getElementById('newPasswordInput').value;
        const confirmPassword = document.getElementById('confirmPasswordInput').value;
        const matchElement = document.getElementById('passwordMatch');
        const resetBtn = document.getElementById('resetPasswordBtn');

        if (confirmPassword) {
            matchElement.style.display = 'block';
            if (newPassword === confirmPassword) {
                matchElement.textContent = 'Passwords match';
                matchElement.className = 'password-match match';
            } else {
                matchElement.textContent = 'Passwords do not match';
                matchElement.className = 'password-match no-match';
            }
        } else {
            matchElement.style.display = 'none';
        }

        // Enable reset button if password is strong enough and passwords match
        const passwordScore = this.updatePasswordStrength(newPassword);
        const passwordsMatch = newPassword === confirmPassword && confirmPassword !== '';
        resetBtn.disabled = !(passwordScore >= 3 && passwordsMatch);
    }

    togglePasswordVisibility(inputId, buttonId) {
        const input = document.getElementById(inputId);
        const button = document.getElementById(buttonId);
        const eyeIcon = button.querySelector('.eye-icon');
        const eyeOffIcon = button.querySelector('.eye-off-icon');

        if (input.type === 'password') {
            input.type = 'text';
            eyeIcon.style.display = 'none';
            eyeOffIcon.style.display = 'block';
        } else {
            input.type = 'password';
            eyeIcon.style.display = 'block';
            eyeOffIcon.style.display = 'none';
        }
    }

    async resetPassword() {
        const newPassword = document.getElementById('newPasswordInput').value;
        const confirmPassword = document.getElementById('confirmPasswordInput').value;

        if (!newPassword || !this.selectedUser || newPassword !== confirmPassword) {
            return;
        }

        this.setLoading('resetPasswordBtn', true);

        try {
            const response = await fetch('http://localhost:8080/api/v1/user/reset-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: this.selectedUser.email,
                    password: newPassword
                }),
            });

            if (response.ok) {
                const data = await response.json();
                window.GlobalUtils.showNotification(data.message || 'Password reset successfully!');

                setTimeout(() => {
                    window.location.href = '../SignInPage/signIn.html';
                }, 1500);
            } else {
                const errorData = await response.json();
                window.GlobalUtils.showNotification(errorData.message || 'Failed to reset password. Please try again.');
            }
        } catch (error) {
            console.error('Reset password error:', error);
            window.GlobalUtils.showNotification('Network error. Please check your connection and try again.');
        } finally {
            this.setLoading('resetPasswordBtn', false);
        }
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';

        // Focus management
        const focusableElements = modal.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length > 0) {
            focusableElements[0].focus();
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';

        if (modalId === 'otpModal' && this.timerInterval) {
            clearInterval(this.timerInterval);
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.findUserApp = new FindUserApp();
});