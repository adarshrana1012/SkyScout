// ===== SkyScout Auth Check & Navigation Helper =====

(function() {
    function updateNav() {
        const user = JSON.parse(localStorage.getItem('skyscout_user') || 'null');
        
        // Desktop Nav
        const loginLink = document.getElementById('nav-login');
        const signupLink = document.getElementById('nav-signup');
        const loginMob = document.getElementById('nav-login-mob');
        const signupMob = document.getElementById('nav-signup-mob');
        
        if (user) {
            const target = user.role === 'admin' ? '/admin.html' : '/my-bookings.html';
            const name = user.name || user.email;

            if (loginLink) {
                loginLink.textContent = name;
                loginLink.href = target;
            }
            if (loginMob) {
                loginMob.textContent = name;
                loginMob.href = target;
            }

            const logoutFunc = async (e) => {
                e.preventDefault();
                try { await fetch('/api/auth/logout', { method: 'POST' }); } catch(e) {}
                localStorage.removeItem('skyscout_user');
                window.location.href = '/index.html';
            };

            if (signupLink) {
                signupLink.textContent = 'Logout';
                signupLink.href = '#';
                signupLink.onclick = logoutFunc;
            }
            if (signupMob) {
                signupMob.textContent = 'Logout';
                signupMob.href = '#';
                signupMob.onclick = logoutFunc;
            }
        }

        // Mobile Nav (Bottom bar profile icon)
        const profileLink = document.querySelector('nav.fixed.bottom-0 a[href="#"]:last-child, nav.fixed.bottom-0 a:has(span[data-icon="person"])');
        const profileDiv = document.getElementById('nav-profile-bottom');
        if (user) {
            const target = user.role === 'admin' ? '/admin.html' : '/my-bookings.html';
            if (profileLink) profileLink.href = target;
            if (profileDiv) profileDiv.onclick = () => window.location.href = target;
        }
    }

    document.addEventListener('DOMContentLoaded', updateNav);
})();
