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
    // Find all nav containers that might have auth links
    const navContainers = document.querySelectorAll('nav, header');
    
    // Look for placeholder containers  
    const userCtx = document.getElementById('user-context');
    if (userCtx) {
        if (user) {
            userCtx.innerHTML = `
                <div style="display:flex;align-items:center;gap:12px;">
                    <span style="color:#fff;font-size:14px;font-weight:600;">${user.name || user.email}</span>
                    <button id="logoutBtn" style="background:rgba(255,255,255,0.15);color:#fff;border:none;padding:8px 16px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">Logout</button>
                </div>`;
            document.getElementById('logoutBtn').addEventListener('click', logout);
        } else {
            userCtx.innerHTML = `
                <a href="/login.html" style="color:#fff;font-size:14px;font-weight:500;text-decoration:none;">Login</a>
                <a href="/register.html" style="background:linear-gradient(135deg,#004d99,#1565c0);color:#fff;padding:8px 20px;border-radius:8px;font-size:13px;font-weight:700;text-decoration:none;">Sign Up</a>`;
        }
    }
}

document.addEventListener('DOMContentLoaded', updateNav);
