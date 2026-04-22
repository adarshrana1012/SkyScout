// ===== SkyScout Admin Page - Auth Check & Data Loading =====
(function() {
    // Auth check - must be admin
    async function checkAdmin() {
        try {
            var res = await fetch('/api/auth/me', { credentials: 'same-origin' });
            var data = await res.json();
            if (!data.success || data.user.role !== 'admin') {
                alert('Access denied. Admin role required.');
                window.location.href = '/login.html';
                return;
            }
        } catch(e) {
            window.location.href = '/login.html';
        }
    }
    checkAdmin();
})();
