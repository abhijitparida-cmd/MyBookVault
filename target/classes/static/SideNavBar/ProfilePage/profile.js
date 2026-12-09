/* Profile identity stays on the existing auth API; editable settings live in /account/profile. */
class ProfileManager {
    constructor() {
        this.api = window.AccountFeatures; this.editable = {}; this.imageUrl = null; this.previewUrl = null;
        this.dialog = document.getElementById('editDialog');
        document.getElementById('retryProfile').addEventListener('click', () => this.load());
        document.getElementById('editProfile').addEventListener('click', () => this.openEditor());
        for (const id of ['closeEdit', 'cancelEdit']) document.getElementById(id).addEventListener('click', () => this.dialog.close());
        this.dialog.addEventListener('close', () => { this.revokePreview(); document.getElementById('editProfile').focus(); });
        this.dialog.addEventListener('cancel', e => { if (this.saving) e.preventDefault(); });
        document.getElementById('editForm').addEventListener('submit', e => this.save(e));
        document.getElementById('profilePhoto').addEventListener('change', e => this.preview(e.target));
        document.getElementById('editBio').addEventListener('input', () => this.bioCount());
        document.getElementById('removePhoto').addEventListener('click', () => this.removePhoto());
        document.addEventListener('visibilitychange', () => { if (!document.hidden && this.identity) this.loadSubscription(); });
        window.addEventListener('pageshow', event => { if (event.persisted && this.identity) this.loadSubscription(); });
        const now = new Date(); document.getElementById('editDob').max = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        window.addEventListener('pagehide', event => {
            if (event.persisted) return; // Preserve timers and images for browser back/forward restoration.
            this.revokePreview(); if (this.imageUrl) URL.revokeObjectURL(this.imageUrl);
            this.recent?.destroy(); this.issued?.destroy(); clearTimeout(this.subscriptionTimer);
        });
        this.load();
    }
    async load() {
        document.getElementById('loadingState').hidden = false; document.getElementById('profileError').hidden = true;
        document.getElementById('profileContent').hidden = true;
        try {
            const stored = JSON.parse(sessionStorage.getItem('userData') || '{}');
            const username = sessionStorage.getItem('username') || stored.username;
            if (!username) throw new Error('Please sign in again to view your profile.');
            const [identity, profile] = await Promise.all([
                this.api.request(`/auth/get-user-details?username=${encodeURIComponent(username)}`),
                this.api.request('/account/profile')
            ]);
            this.identity = identity.user || identity; this.editable = profile;
            this.render();
            document.getElementById('profileContent').hidden = false;
            this.recent?.destroy(); this.recent = new this.api.RecentCheckouts(document.getElementById('recentCheckouts'));
            this.issued?.destroy();
            this.issued = new this.api.RecentCheckouts(document.getElementById('issuedBooks'), {
                mode: 'issued', onChange: () => { this.loadStatistics(); this.recent.load(); }
            });
            await Promise.allSettled([this.loadImage(), this.loadStatistics(), this.loadSubscription()]);
        } catch (error) {
            document.getElementById('profileErrorText').textContent = error.message;
            document.getElementById('profileError').hidden = false;
        } finally { document.getElementById('loadingState').hidden = true; }
    }
    render() {
        const u = this.identity, p = this.editable;
        const name = [u.firstName, u.lastName].filter(Boolean).join(' ') || u.username;
        this.set('fullName', name); this.set('profileInitials', name.split(/\s+/).slice(0, 2).map(n => n[0]).join('').toUpperCase());
        this.set('joinedDate', u.createdAt ? `Reading with us since ${this.api.date(u.createdAt)}` : '');
        this.set('lastUpdated', p.updatedAt ? `Last updated ${this.api.date(p.updatedAt)}.` : '');
        this.set('bioText', p.bio || 'No bio yet. Use Edit profile to add one.');
        this.set('roleBadge', p.role); this.set('detailRole', p.role);
        for (const [id, key] of [['detailUsername', 'username'], ['detailEmail', 'email'], ['detailMobile', 'mobile']]) this.set(id, u[key] || 'Not added');
        this.set('detailDob', this.api.date(p.dateOfBirth));
        this.set('detailGender', p.gender ? p.gender.replaceAll('_', ' ').toLowerCase().replace(/^./, c => c.toUpperCase()) : 'Not added');
        document.getElementById('editProfile').hidden = !['USER', 'ADMIN'].includes(p.role);
    }
    set(id, value) { document.getElementById(id).textContent = value; }
    async loadImage() {
        try {
            const blob = await this.api.request('/image/get-profile-pic', { method: 'POST', body: JSON.stringify({ username: this.identity.username }) });
            if (!blob?.type?.startsWith('image/')) return;
            if (this.imageUrl) URL.revokeObjectURL(this.imageUrl);
            this.imageUrl = URL.createObjectURL(blob);
            const img = document.getElementById('profileImg');
            img.onerror = () => { img.hidden = true; document.getElementById('profileInitials').hidden = false; };
            img.src = this.imageUrl; img.hidden = false; document.getElementById('profileInitials').hidden = true;
        } catch { /* Initials remain available if no photo exists. */ }
    }
    async loadStatistics() {
        try {
            const stats = await this.api.request('/account/statistics');
            this.set('booksBorrowed', stats.borrowed); this.set('booksReturned', stats.returned); this.set('booksIssued', stats.issued);
        } catch { this.api.notify('Your profile is ready. Reading statistics are temporarily unavailable.'); }
    }
    async loadSubscription() {
        document.getElementById('subscriptionBanner').hidden = true; document.getElementById('memberBadge').hidden = true;
        if (this.editable.role !== 'USER') return;
        try {
            const state = await this.api.request('/account/subscription');
            document.getElementById('subscriptionBanner').hidden = !state.eligible || state.active;
            document.getElementById('memberBadge').hidden = !state.eligible || !state.active;
            if (state.active) this.set('memberBadge', `Member · until ${this.api.date(state.expiresAt)}`);
            clearTimeout(this.subscriptionTimer);
            if (state.active && state.expiresAt) this.subscriptionTimer = setTimeout(() => this.loadSubscription(), Math.min(2147483647, Math.max(1000, Date.parse(state.expiresAt) - Date.now() + 1000)));
        } catch { this.api.notify('Membership status is temporarily unavailable. Please refresh to try again.'); }
    }
    openEditor() {
        document.getElementById('editForm').reset();
        document.getElementById('editBio').value = this.editable.bio || '';
        document.getElementById('editDob').value = this.editable.dateOfBirth || '';
        document.getElementById('editGender').value = this.editable.gender || '';
        document.getElementById('editError').hidden = true;
        document.getElementById('photoPreview').hidden = true; this.bioCount();
        document.getElementById('removePhoto').hidden = !this.editable.hasCustomImage; this.dialog.showModal();
    }
    async removePhoto() {
        const button = document.getElementById('removePhoto'); button.disabled = true;
        try {
            this.editable = await this.api.request('/account/profile/image', { method: 'DELETE' });
            sessionStorage.removeItem('profilePic');
            await this.loadImage(); button.hidden = true;
            this.api.notify('Photo removed. Your initials are back.');
        } catch (error) { this.editError(error.message); }
        finally { button.disabled = false; }
    }
    bioCount() { this.set('bioCount', `${document.getElementById('editBio').value.length} / 500`); }
    revokePreview() { if (this.previewUrl) URL.revokeObjectURL(this.previewUrl); this.previewUrl = null; }
    preview(input) {
        this.revokePreview(); document.getElementById('photoPreview').hidden = true;
        const file = input.files[0]; if (!file) return;
        if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 2 * 1024 * 1024) {
            input.value = ''; this.editError('Choose a JPG or PNG image up to 2 MB.'); return;
        }
        this.previewUrl = URL.createObjectURL(file);
        const image = document.getElementById('photoPreview'); image.src = this.previewUrl; image.hidden = false;
        document.getElementById('editError').hidden = true;
    }
    editError(message) { this.set('editError', message); document.getElementById('editError').hidden = false; }
    async save(event) {
        event.preventDefault(); if (this.saving) return;
        const form = document.getElementById('editForm'); if (!form.reportValidity()) return;
        const data = new FormData();
        const bio = document.getElementById('editBio').value.trim();
        data.append('profile', new Blob([JSON.stringify({ bio, dateOfBirth: document.getElementById('editDob').value || null, gender: document.getElementById('editGender').value || null })], { type: 'application/json' }));
        const photo = document.getElementById('profilePhoto').files[0]; if (photo) data.append('image', photo);
        this.saving = true; document.getElementById('editError').hidden = true;
        for (const el of form.elements) el.disabled = true;
        document.getElementById('closeEdit').disabled = true; this.set('saveProfile', 'Saving…');
        try {
            this.editable = await this.api.request('/account/profile', { method: 'PUT', body: data });
            sessionStorage.removeItem('profilePic');
            this.render(); await this.loadImage(); this.dialog.close();
            this.api.notify('Your profile has been updated.');
        } catch (error) { this.editError(error.message); }
        finally {
            this.saving = false; for (const el of form.elements) el.disabled = false;
            document.getElementById('closeEdit').disabled = false; this.set('saveProfile', 'Save changes');
        }
    }
}
document.addEventListener('DOMContentLoaded', () => { window.profileManager = new ProfileManager(); });
