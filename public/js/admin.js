// ===== SkyScout Admin Page - Auth Check & Data Loading =====
// #13: Hide page content until admin role is confirmed to prevent flash of content
(function() {
    // Immediately hide main content to prevent unauthorized flash
    var mainContent = document.querySelector('main');
    if (mainContent) mainContent.style.display = 'none';

    async function checkAdmin() {
        try {
            var res = await fetch('/api/auth/me', { credentials: 'same-origin' });
            var data = await res.json();
            if (!data.success || data.user.role !== 'admin') {
                alert('Access denied. Admin role required.');
                window.location.href = '/login.html';
                return;
            }
            // Auth confirmed — reveal the page
            if (mainContent) mainContent.style.display = '';
        } catch(e) {
            window.location.href = '/login.html';
        }
    }
    checkAdmin();
})();
