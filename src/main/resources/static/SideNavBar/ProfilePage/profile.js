class ProfileManager {
    constructor() {
        this.API_BASE = "http://localhost:8080/api/v1";
        this.userData = null;
        this.username = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadProfile();
    }

    setupEventListeners() {
        // Back button
        const backBtn = document.getElementById('backBtn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                window.history.back();
            });
        }
    }

    async loadProfile() {
        try {
            this.showLoading();

            // Get username from sessionStorage (set by preventRedirect.js)
            this.username = sessionStorage.getItem('username');

            if (!this.username) {
                throw new Error('Username not found. Please sign in again.');
            }

            // Fetch user details
            await this.fetchUserDetails();

            // Fetch profile picture
            await this.fetchProfilePicture();

            // Display the profile
            this.displayProfile();

        } catch (error) {
            console.error('Error loading profile:', error);
            this.showError('Failed to load profile. Please try again.');
        }
    }

    async fetchUserDetails() {
        try {
            const token = sessionStorage.getItem('userToken');
            if (!token) {
                throw new Error('No authentication token found');
            }

            const response = await fetch(`${this.API_BASE}/auth/get-user-details?username=${encodeURIComponent(this.username)}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch user details');
            }

            const data = await response.json();
            this.userData = data.user || data; // ✅ fixed here

        } catch (error) {
            console.error('Error fetching user details:', error);
            throw error;
        }
    }

    async fetchProfilePicture() {
        try {
            const token = sessionStorage.getItem('userToken');
            if (!token) {
                return;
            }

            const response = await fetch(`${this.API_BASE}/image/get-profile-pic`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    username: this.username
                })
            });

            if (response.ok) {
                const blob = await response.blob();
                const imageUrl = URL.createObjectURL(blob);
                this.displayProfileImage(imageUrl);
            } else {
                // No profile picture, use initials
                this.displayInitials();
            }

        } catch (error) {
            console.error('Error fetching profile picture:', error);
            // Fallback to initials
            this.displayInitials();
        }
    }

    displayProfileImage(imageUrl) {
        const profileImg = document.getElementById('profileImg');
        const profileInitials = document.getElementById('profileInitials');

        if (profileImg && profileInitials) {
            profileImg.src = imageUrl;
            profileImg.style.display = 'block';
            profileInitials.style.display = 'none';
        }
    }

    displayInitials() {
        const profileInitials = document.getElementById('profileInitials');
        const profileImg = document.getElementById('profileImg');

        if (!this.userData) return;

        const firstName = this.userData.firstName || '';
        const lastName = this.userData.lastName || '';

        let initials = 'U';
        if (firstName && lastName) {
            initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
        } else if (firstName) {
            initials = firstName.substring(0, 2).toUpperCase();
        } else if (this.username) {
            initials = this.username.substring(0, 2).toUpperCase();
        }

        if (profileInitials) {
            profileInitials.textContent = initials;
            profileInitials.style.display = 'flex';

            // Apply gender-specific gradient
            const gender = (this.userData.gender || '').toLowerCase();
            profileInitials.className = 'profile-initials';
            if (gender === 'male') {
                profileInitials.classList.add('male');
            } else if (gender === 'female') {
                profileInitials.classList.add('female');
            } else {
                profileInitials.classList.add('other');
            }
        }

        if (profileImg) {
            profileImg.style.display = 'none';
        }
    }

    displayProfile() {
        this.hideLoading();

        if (!this.userData) {
            this.showError('No user data available');
            return;
        }

        const profileContent = document.getElementById('profileContent');
        if (profileContent) {
            profileContent.style.display = 'block';
        }

        // Display full name
        const fullName = document.getElementById('fullName');
        if (fullName) {
            const firstName = this.userData.firstName || 'N/A';
            const lastName = this.userData.lastName || '';
            fullName.textContent = `${firstName} ${lastName}`.trim() || 'N/A';
        }

        // Display joined date
        const joinedDate = document.getElementById('joinedDate');
        if (joinedDate && this.userData.createdAt) {
            const date = new Date(this.userData.createdAt);
            const formattedDate = this.formatDate(date);
            joinedDate.textContent = `Joined on ${formattedDate}`;
        }

        // Display details
        this.displayDetail('detailUsername', this.userData.username);
        this.displayDetail('detailEmail', this.userData.email);
        this.displayDetail('detailMobile', this.userData.mobile);
        this.displayDetail('detailDob', this.formatDateOfBirth(this.userData.dateOfBirth));
        this.displayDetail('detailGender', this.capitalizeFirst(this.userData.gender));

        // Display role with styling
        const roleElement = document.getElementById('detailRole');
        if (roleElement) {
            const role = this.userData.role || 'N/A';
            roleElement.textContent = role;
            roleElement.className = 'detail-value badge-role';

            if (role.toLowerCase() === 'admin') {
                roleElement.classList.add('admin');
            } else if (role.toLowerCase() === 'user') {
                roleElement.classList.add('user');
            }
        }

        // Bio section (placeholder for now)
        const bioText = document.getElementById('bioText');
        if (bioText) {
            bioText.textContent = this.userData.bio || 'No Bio Added Yet';
        }
    }

    displayDetail(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = value || 'N/A';
        }
    }

    formatDate(date) {
        const day = date.getDate();
        const month = date.toLocaleString('default', { month: 'long' });
        const year = date.getFullYear();

        // Add ordinal suffix (1st, 2nd, 3rd, etc.)
        const suffix = this.getOrdinalSuffix(day);

        return `${day}${suffix} ${month} ${year}`;
    }

    getOrdinalSuffix(day) {
        if (day > 3 && day < 21) return 'th';
        switch (day % 10) {
            case 1: return 'st';
            case 2: return 'nd';
            case 3: return 'rd';
            default: return 'th';
        }
    }

    formatDateOfBirth(dateString) {
        if (!dateString) return 'N/A';

        try {
            const date = new Date(dateString);
            const day = String(date.getDate()).padStart(2, '0');
            const month = date.toLocaleString('default', { month: 'short' });
            const year = date.getFullYear();

            return `${day} ${month} ${year}`;
        } catch (error) {
            return 'N/A';
        }
    }

    capitalizeFirst(str) {
        if (!str) return 'N/A';
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    }

    showLoading() {
        const loadingState = document.getElementById('loadingState');
        const profileContent = document.getElementById('profileContent');

        if (loadingState) loadingState.style.display = 'flex';
        if (profileContent) profileContent.style.display = 'none';
    }

    hideLoading() {
        const loadingState = document.getElementById('loadingState');
        if (loadingState) loadingState.style.display = 'none';
    }

    showError(message) {
        this.hideLoading();

        if (window.GlobalUtils && window.GlobalUtils.showNotification) {
            window.GlobalUtils.showNotification(message);
        } else {
            alert(message);
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ProfileManager();
});
