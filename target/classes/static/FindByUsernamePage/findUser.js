class FindUserApp {
    constructor() {
        this.selectedUser = null;
        this.otpTimer = 0;
        this.timerInterval = null;
        this.state = {
            newPassword: '',
            confirmPassword: '',
            isLoading: false
        };
        this.passwordStrengthLevels = [
            { score: 0, label: 'Very Weak', color: '#ef4444' },
            { score: 1, label: 'Weak', color: '#f97316' },
            { score: 2, label: 'Fair', color: '#eab308' },
            { score: 3, label: 'Good', color: '#22c55e' },
            { score: 4, label: 'Strong', color: '#16a34a' },
            { score: 5, label: 'Very Strong', color: '#0984e3' }
        ];
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Username input
        const usernameInput = document.getElementById('usernameInput');
        usernameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.findUser();
        });

        // Find user button
        document.getElementById('findUserBtn').addEventListener('click', () => this.findUser());

        // OTP modal
        document.getElementById('otpInput').addEventListener('input',
            window.GlobalUtils.debounce((e) => this.handleOtpInput(e), 100)
        );
        document.getElementById('verifyOtpBtn').addEventListener('click', () => this.verifyOtp());
        document.getElementById('otpInput').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.verifyOtp();
        });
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
            if (e.target.id === 'otpModal') this.closeModal('otpModal');
        });
        document.getElementById('passwordModal').addEventListener('click', (e) => {
            if (e.target.id === 'passwordModal') this.closeModal('passwordModal');
        });

        // Keyboard events for modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (document.getElementById('otpModal').classList.contains('show')) this.closeModal('otpModal');
                if (document.getElementById('passwordModal').classList.contains('show')) this.closeModal('passwordModal');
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

    // ----------------- User Search -----------------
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
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username })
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
        users.forEach((user) => {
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

    // ----------------- OTP -----------------
    async sendOtp(user, userCard) {
        if (userCard.classList.contains('loading')) return;

        this.selectedUser = user;
        userCard.classList.add('loading');
        userCard.style.pointerEvents = 'none';
        userCard.querySelector('.user-spinner').style.display = 'block';

        try {
            const response = await fetch('http://localhost:8080/api/v1/user/send-email-otp/password-reset', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: user.email })
            });

            if (response.ok) {
                const data = await response.json();
                this.showOtpModal();
                window.GlobalUtils.showNotification(data.message || 'OTP sent successfully');
            } else {
                const errorData = await response.json();
                window.GlobalUtils.showNotification(errorData.message || 'Failed to send OTP');
            }
        } catch (error) {
            console.error('Send OTP error:', error);
            window.GlobalUtils.showNotification('Network error. Please try again.');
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

        this.startOtpTimer(60);
        this.showModal('otpModal');

        setTimeout(() => document.getElementById('otpInput').focus(), 100);
    }

    startOtpTimer(seconds) {
        this.otpTimer = seconds;
        const timerDisplay = document.getElementById('modalTimerDisplay');
        const timerElement = document.getElementById('modalTimer');
        const resendBtn = document.getElementById('modalResendBtn');

        timerElement.style.display = 'block';
        resendBtn.style.display = 'none';

        this.updateTimerDisplay();

        if (this.timerInterval) clearInterval(this.timerInterval);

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
        document.getElementById('modalTimerDisplay').textContent =
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    handleOtpInput(e) {
        let value = e.target.value.replace(/\D/g, '').slice(0, 6);
        e.target.value = value;
        document.getElementById('verifyOtpBtn').disabled = value.length !== 6;
    }

    async verifyOtp() {
        const otp = document.getElementById('otpInput').value;
        if (!otp || otp.length !== 6 || !this.selectedUser) return;

        this.setLoading('verifyOtpBtn', true);

        try {
            const response = await fetch('http://localhost:8080/api/v1/user/verify-email-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ otp, email: this.selectedUser.email })
            });

            if (response.ok) {
                const data = await response.json();
                this.closeModal('otpModal');
                this.showPasswordModal();
                window.GlobalUtils.showNotification(data.message || 'OTP verified');
                if (this.timerInterval) clearInterval(this.timerInterval);
            } else {
                const errorData = await response.json();
                window.GlobalUtils.showNotification(errorData.message || 'Invalid OTP');
                document.getElementById('otpInput').value = '';
                document.getElementById('verifyOtpBtn').disabled = true;
            }
        } catch (error) {
            console.error('Verify OTP error:', error);
            window.GlobalUtils.showNotification('Network error. Please try again.');
        } finally {
            this.setLoading('verifyOtpBtn', false);
        }
    }

    async resendOtp() {
        if (!this.selectedUser) return;
        this.setLoading('modalResendBtn', true);

        try {
            const response = await fetch('http://localhost:8080/api/v1/user/send-email-otp/password-reset', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: this.selectedUser.email })
            });

            if (response.ok) {
                const data = await response.json();
                this.startOtpTimer(60);
                window.GlobalUtils.showNotification(data.message || 'OTP resent');
            } else {
                const errorData = await response.json();
                window.GlobalUtils.showNotification(errorData.message || 'Failed to resend OTP');
            }
        } catch (error) {
            console.error('Resend OTP error:', error);
            window.GlobalUtils.showNotification('Network error. Please try again.');
        } finally {
            this.setLoading('modalResendBtn', false);
        }
    }

    // ----------------- Password Modal -----------------
    showPasswordModal() {
        this.state.newPassword = '';
        this.state.confirmPassword = '';
        document.getElementById('newPasswordInput').value = '';
        document.getElementById('confirmPasswordInput').value = '';
        document.getElementById('passwordStrength').style.display = 'none';
        document.getElementById('passwordMatch').style.display = 'none';
        document.getElementById('resetPasswordBtn').disabled = true;

        this.showModal('passwordModal');
        setTimeout(() => document.getElementById('newPasswordInput').focus(), 100);
    }

    handlePasswordInput(e) {
        this.state.newPassword = e.target.value;
        this.updatePasswordStrength();
        this.validatePasswordMatch();
    }

    handleConfirmPasswordInput(e) {
        this.state.confirmPassword = e.target.value;
        this.validatePasswordMatch();
    }

    calculatePasswordStrength(password) {
        let score = 0;
        if (password.length >= 8) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[a-z]/.test(password)) score++;
        if (/\d/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;
        return this.passwordStrengthLevels[Math.min(score, 5)];
    }

    updatePasswordStrength() {
        const password = this.state.newPassword;
        const strength = this.calculatePasswordStrength(password);

        const strengthFill = document.getElementById('strengthFill');
        const strengthLabel = document.getElementById('strengthLabel');
        const passwordStrengthEl = document.getElementById('passwordStrength');

        if (!password) {
            passwordStrengthEl.style.display = 'none';
            return;
        }

        passwordStrengthEl.style.display = 'block';
        strengthFill.style.width = `${(strength.score / 5) * 100}%`;
        strengthFill.style.backgroundColor = strength.color;
        strengthLabel.textContent = strength.label;
        strengthLabel.style.color = strength.color;

        this.updateRequirement('req-length', password.length >= 8);
        this.updateRequirement('req-uppercase', /[A-Z]/.test(password));
        this.updateRequirement('req-lowercase', /[a-z]/.test(password));
        this.updateRequirement('req-number', /\d/.test(password));
        this.updateRequirement('req-special', /[^A-Za-z0-9]/.test(password));

        this.updateResetButtonState();
    }

    updateRequirement(elementId, isMet) {
        const element = document.getElementById(elementId);
        const icon = element.querySelector('.req-icon');
        if (isMet) {
            element.classList.add('met');
            icon.className = 'fas fa-check req-icon';
        } else {
            element.classList.remove('met');
            icon.className = 'fas fa-times req-icon';
        }
    }

    validatePasswordMatch() {
        const matchElement = document.getElementById('passwordMatch');
        const isMatch = this.state.newPassword && this.state.confirmPassword && this.state.newPassword === this.state.confirmPassword;

        matchElement.style.display = this.state.confirmPassword ? 'block' : 'none';
        matchElement.textContent = isMatch ? 'Passwords match' : 'Passwords do not match';
        matchElement.className = isMatch ? 'password-match match' : 'password-match no-match';

        this.updateResetButtonState();
    }

    updateResetButtonState() {
        const resetBtn = document.getElementById('resetPasswordBtn');
        const strength = this.calculatePasswordStrength(this.state.newPassword);
        const passwordsMatch = this.state.newPassword === this.state.confirmPassword && this.state.confirmPassword !== '';
        resetBtn.disabled = !(strength.score >= 3 && passwordsMatch) || this.state.isLoading;
    }

    async resetPassword() {
        if (!this.selectedUser) return;
        if (!this.state.newPassword || this.state.newPassword !== this.state.confirmPassword) return;

        const strength = this.calculatePasswordStrength(this.state.newPassword);
        if (strength.score < 3) {
            window.GlobalUtils.showNotification('Password is too weak');
            return;
        }

        this.state.isLoading = true;
        this.setLoading('resetPasswordBtn', true);

        try {
            const response = await fetch('http://localhost:8080/api/v1/user/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: this.selectedUser.email, password: this.state.newPassword })
            });

            if (response.ok) {
                const data = await response.json();
                window.GlobalUtils.showNotification(data.message || 'Password reset successfully!');
                this.done = true;
                setTimeout(() => window.location.href = '../SignInPage/signIn.html', 1500);
            } else {
                const errorData = await response.json();
                window.GlobalUtils.showNotification(errorData.message || 'Failed to reset password');
            }
        } catch (err) {
            console.error(err);
            window.GlobalUtils.showNotification('Network error. Please try again.');
        } finally {
            this.state.isLoading = false;
            if (!this.done) this.setLoading('resetPasswordBtn', false);
        }
    }

    // ----------------- Modals -----------------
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

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';

        const focusableElements = modal.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length > 0) focusableElements[0].focus();
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';

        if (modalId === 'otpModal' && this.timerInterval) clearInterval(this.timerInterval);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.findUserApp = new FindUserApp();
});
