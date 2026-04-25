// Shared auth utilities for SkyScout frontend
// Include this script on every page for consistent nav behavior

function getUser() {
    const data = localStorage.getItem('skyscout_user');
    return data ? JSON.parse(data) : null;
}

function setUser(user) {
    localStorage.setItem('skyscout_user', JSON.stringify(user));
}

function clearUser() {
    localStorage.removeItem('skyscout_user');
}

async function checkAuth() {
    try {
        const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
        if (res.ok) {
            const data = await res.json();
            setUser(data.user);
            return data.user;
        }
    } catch (e) {}
    clearUser();
    return null;
}

async function logout() {
    try { await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }); } catch(e) {}
    clearUser();
    window.location.href = '/index.html';
}

function showToast(msg, isError = true) {
    let toast = document.getElementById('global-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'global-toast';
        toast.style.cssText = 'visibility:hidden;min-width:250px;color:#fff;text-align:center;border-radius:8px;padding:16px;position:fixed;z-index:10000;right:20px;top:20px;font-family:Inter,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,0.15);opacity:0;transition:opacity 0.3s,visibility 0.3s;';
        document.body.appendChild(toast);
    }
    toast.style.backgroundColor = isError ? '#ba1a1a' : '#16a34a';
    toast.innerText = msg;
    toast.style.visibility = 'visible';
    toast.style.opacity = '1';
    setTimeout(() => { toast.style.visibility = 'hidden'; toast.style.opacity = '0'; }, 4000);
}

// Build nav HTML for auth state
function updateNav() {
    const user = getUser();
    const navContainer = document.getElementById('nav-auth-container');
    
    if (navContainer) {
        if (user) {
            navContainer.innerHTML = `
                <a class="text-xs font-bold tracking-widest uppercase text-white/70 hover:text-white transition-colors" href="/my-bookings.html">My Trips</a>
                <span class="text-xs font-bold tracking-widest uppercase text-white">Hi, ${user.name ? user.name.split(' ')[0] : 'User'}</span>
                <button onclick="logout()" class="text-xs font-bold tracking-widest uppercase text-[#ff4d4d] hover:text-[#ff8080] transition-colors">Logout</button>
            `;
            // Also update mobile nav if it exists
            const loginMob = document.getElementById('nav-login-mob');
            const signupMob = document.getElementById('nav-signup-mob');
            if (loginMob) loginMob.parentElement.innerHTML = `<span class="text-[10px] font-bold text-white uppercase px-2">Hi, ${user.name ? user.name.split(' ')[0] : 'User'}</span> <button onclick="logout()" class="text-[10px] font-bold text-[#ff4d4d] uppercase px-2">Logout</button>`;
        }
    }
}

document.addEventListener('DOMContentLoaded', updateNav);
