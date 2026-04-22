const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, 'public');

// Helper to replace within file
function patchFile(filename, replacements) {
    const filePath = path.join(publicDir, filename);
    let html = fs.readFileSync(filePath, 'utf8');
    for (const [search, replace] of replacements) {
        if (typeof search === 'string') {
            html = html.split(search).join(replace);
        } else {
            html = html.replace(search, replace);
        }
    }
    fs.writeFileSync(filePath, html);
    console.log('Patched:', filename);
}

// ============================================
// 1. index.html
// ============================================
patchFile('index.html', [
    // Fix nav links
    ['<a class="text-blue-100/70 hover:bg-blue-50/10 transition-all duration-300 px-4 py-2 rounded-lg text-sm font-medium tracking-widest uppercase" href="#">My Trips</a>',
     '<a class="text-blue-100/70 hover:bg-blue-50/10 transition-all duration-300 px-4 py-2 rounded-lg text-sm font-medium tracking-widest uppercase" href="/my-bookings.html">My Trips</a>'],
    ['<a class="text-blue-100/70 hover:bg-blue-50/10 transition-all duration-300 px-4 py-2 rounded-lg text-sm font-medium tracking-widest uppercase" href="#">Login</a>',
     '<a class="text-blue-100/70 hover:bg-blue-50/10 transition-all duration-300 px-4 py-2 rounded-lg text-sm font-medium tracking-widest uppercase" href="/login.html" id="nav-login">Login</a>'],
    ['<a class="signature-gradient text-white px-6 py-2.5 rounded-lg text-sm font-bold tracking-widest uppercase shadow-lg shadow-blue-900/40 hover:scale-105 transition-all" href="#">Sign Up</a>',
     '<a class="signature-gradient text-white px-6 py-2.5 rounded-lg text-sm font-bold tracking-widest uppercase shadow-lg shadow-blue-900/40 hover:scale-105 transition-all" href="/register.html" id="nav-signup">Sign Up</a>'],
    // Add name attributes to form inputs
    ['placeholder="BOM (Mumbai)" type="text">', 'placeholder="BOM (Mumbai)" type="text" name="src">'],
    ['placeholder="DEL (Delhi)" type="text">', 'placeholder="DEL (Delhi)" type="text" name="dst">'],
    ['type="date">', 'type="date" name="date">'],
    // Fix selects - passengers
    ['<option>1 Adult</option>\n<option>2 Adults</option>\n</select>',
     '<option value="1">1 Adult</option><option value="2">2 Adults</option></select>'],
    // Fix form method to use proper params
    ['<form action="search.html" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" method="GET">',
     '<form id="searchForm" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">'],
    // Replace the old script  
    [/\/\/ Form Interactivity[\s\S]*?\/\/ Logic would go here to show a dropdown list\s*\}\);\s*\}\);\s*<\/script>/,
     `// Form Interactivity
        document.getElementById('searchForm').addEventListener('submit', function(e) {
            e.preventDefault();
            const src = this.querySelector('input[name="src"]').value.trim().substring(0,3).toUpperCase() || 'BOM';
            const dst = this.querySelector('input[name="dst"]').value.trim().substring(0,3).toUpperCase() || 'DEL';
            const date = this.querySelector('input[name="date"]').value || new Date().toISOString().split('T')[0];
            const passengers = this.querySelector('select').value || '1';
            const classEl = this.querySelectorAll('select')[1];
            const travelClass = classEl ? classEl.value.toLowerCase() : 'economy';
            
            const params = new URLSearchParams({ src, dst, date, passengers, class: travelClass });
            window.location.href = '/search.html?' + params.toString();
        });

        // Auth-aware nav
        (function() {
            const user = JSON.parse(localStorage.getItem('skyscout_user') || 'null');
            const loginLink = document.getElementById('nav-login');
            const signupLink = document.getElementById('nav-signup');
            if (user && loginLink && signupLink) {
                loginLink.textContent = user.name || user.email;
                loginLink.href = '#';
                signupLink.textContent = 'Logout';
                signupLink.href = '#';
                signupLink.addEventListener('click', async (e) => {
                    e.preventDefault();
                    try { await fetch('/api/auth/logout', { method: 'POST' }); } catch(e) {}
                    localStorage.removeItem('skyscout_user');
                    window.location.href = '/index.html';
                });
            }
        })();
    </script>`],
]);

// ============================================
// 2. login.html
// ============================================
patchFile('login.html', [
    // Fix Sign Up link
    ["<a class=\"text-primary font-bold hover:underline ml-1\" href=\"#\">Sign Up</a>",
     "<a class=\"text-primary font-bold hover:underline ml-1\" href=\"/register.html\">Sign Up</a>"],
    // Fix nav links
    ["<a class=\"text-slate-500 font-semibold text-sm tracking-wide uppercase hover:opacity-80 transition-opacity\" href=\"#\">Explore</a>",
     "<a class=\"text-slate-500 font-semibold text-sm tracking-wide uppercase hover:opacity-80 transition-opacity\" href=\"/index.html\">Home</a>"],
    ["<a class=\"text-slate-500 font-semibold text-sm tracking-wide uppercase hover:opacity-80 transition-opacity\" href=\"#\">Bookings</a>",
     "<a class=\"text-slate-500 font-semibold text-sm tracking-wide uppercase hover:opacity-80 transition-opacity\" href=\"/my-bookings.html\">Bookings</a>"],
    ["<a class=\"text-slate-500 font-semibold text-sm tracking-wide uppercase hover:opacity-80 transition-opacity\" href=\"#\">Profile</a>",
     ""],
]);

// ============================================
// 3. register.html 
// ============================================
patchFile('register.html', [
    // Fix the API call - send correct field name 'name' not 'fullName'
    ["const formData = { fullName, email, phone, password };",
     "const formData = { name: fullName, email, phone, password };"],
    // Fix the catch block that mocks success
    [/\/\/ Demo override:[\s\S]*?window\.location\.href = 'index\.html';/,
     `showError(error.message);`],
    // Fix the success handler to also auto-login
    ["window.location.href = 'index.html';",
     `response.json().then(data => {
                        // Auto-login after registration
                        fetch('/api/auth/login', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ email, password })
                        })
                        .then(r => r.json())
                        .then(loginData => {
                            if (loginData.success) {
                                localStorage.setItem('skyscout_user', JSON.stringify(loginData.user));
                            }
                            window.location.href = '/index.html';
                        })
                        .catch(() => { window.location.href = '/login.html'; });
                    });`],
    // Fix back arrow 
    ["<span class=\"material-symbols-outlined text-blue-700 dark:text-blue-400 cursor-pointer active:scale-95 transition-transform\">arrow_back</span>",
     "<a href=\"/index.html\"><span class=\"material-symbols-outlined text-blue-700 dark:text-blue-400 cursor-pointer active:scale-95 transition-transform\">arrow_back</span></a>"],
]);

// ============================================
// 4. search.html - MAJOR REWRITE of functionality
// ============================================
(function() {
    const filePath = path.join(publicDir, 'search.html');
    let html = fs.readFileSync(filePath, 'utf8');

    // Add real JS before </body>
    const searchScript = `
<script>
    // Read URL params
    const params = new URLSearchParams(window.location.search);
    const src = params.get('src') || 'BOM';
    const dst = params.get('dst') || 'DEL';
    const date = params.get('date') || '';
    const passengers = params.get('passengers') || '1';
    const travelClass = params.get('class') || 'economy';

    // Update header
    const headerDiv = document.querySelector('header .flex.flex-col');
    if (headerDiv) {
        headerDiv.innerHTML = \`
            <span class="text-xl font-extrabold tracking-tighter text-blue-900 dark:text-white font-headline">\${src} <span class="text-xs opacity-50 mx-1">→</span> \${dst}</span>
            <span class="text-[10px] uppercase tracking-widest text-slate-500 font-bold">\${date || 'Any Date'} · \${passengers} Passenger(s)</span>
        \`;
    }

    // Edit button goes back to home
    const editBtn = document.querySelector('header button');
    if (editBtn) editBtn.addEventListener('click', () => window.location.href = '/index.html');

    const resultsSection = document.querySelector('section.space-y-4');
    const flightsCountEl = resultsSection ? resultsSection.querySelector('h4') : null;
    
    // Show loading
    if (resultsSection) {
        const cards = resultsSection.querySelectorAll('.bg-surface-container-lowest');
        cards.forEach(c => c.classList.add('skeleton'));
    }

    async function loadFlights() {
        try {
            const res = await fetch(\`/api/flights/search?src=\${src}&dst=\${dst}&date=\${date}\`);
            const data = await res.json();
            
            if (!data.success || !data.flights || data.flights.length === 0) {
                if (resultsSection) {
                    resultsSection.innerHTML = \`
                        <div class="text-center py-20">
                            <span class="material-symbols-outlined text-6xl text-outline-variant mb-4" style="display:block;">flight_takeoff</span>
                            <h3 class="text-xl font-bold font-headline mb-2">No flights found</h3>
                            <p class="text-on-surface-variant">Try different dates or routes</p>
                            <a href="/index.html" class="inline-block mt-6 bg-primary text-white px-8 py-3 rounded-xl font-bold">Search Again</a>
                        </div>\`;
                }
                return;
            }

            const flights = data.flights;
            if (flightsCountEl) flightsCountEl.textContent = flights.length + ' flights found';

            let cardsHTML = \`<div class="flex items-center justify-between px-2 mb-2">
                <h4 class="text-sm font-bold text-on-surface-variant">\${flights.length} flights found</h4>
            </div>\`;

            flights.forEach(f => {
                const dep = new Date(f.departure_time);
                const arr = new Date(f.arrival_time);
                const depTime = dep.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
                const arrTime = arr.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
                const duration = f.durationMinutes ? Math.floor(f.durationMinutes / 60) + 'h ' + (f.durationMinutes % 60) + 'm' : '';
                const fare = travelClass === 'business' ? f.fare_business : f.fare_economy;
                const statusColor = f.status === 'scheduled' ? 'bg-green-100 text-green-700' : f.status === 'delayed' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700';
                const statusText = f.status === 'scheduled' ? 'On Time' : f.status.charAt(0).toUpperCase() + f.status.slice(1);
                const seatsWarning = f.available_seats < 5 ? \`<span class="text-[10px] font-bold px-2 py-1 bg-orange-100 text-orange-700 rounded-lg">Only \${f.available_seats} seats left</span>\` : '';

                cardsHTML += \`
                <div class="bg-surface-container-lowest rounded-[28px] p-5 shadow-sm border border-outline-variant/10 relative overflow-hidden group active:scale-[0.98] transition-transform">
                    <div class="flex justify-between items-start mb-4">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center border border-outline-variant/20">
                                <span class="material-symbols-outlined text-primary">flight</span>
                            </div>
                            <div>
                                <h4 class="text-sm font-bold font-headline">\${f.airline_name || 'Airline'}</h4>
                                <p class="text-[10px] font-medium text-on-surface-variant tracking-wider">\${f.flight_number}</p>
                            </div>
                        </div>
                        <div class="flex flex-col items-end gap-1">
                            <span class="text-[10px] font-bold px-2 py-1 \${statusColor} rounded-lg">\${statusText}</span>
                            \${seatsWarning}
                        </div>
                    </div>
                    <div class="flex items-center justify-between mb-6 relative">
                        <div class="text-center">
                            <p class="text-lg font-bold font-headline">\${depTime}</p>
                            <p class="text-xs font-bold text-on-surface-variant">\${f.source_iata || src}</p>
                        </div>
                        <div class="flex-1 px-4 flex flex-col items-center">
                            <p class="text-[10px] font-bold text-slate-400 mb-1">\${duration}</p>
                            <div class="w-full h-[2px] bg-outline-variant relative">
                                <div class="absolute -top-1.5 left-1/2 -translate-x-1/2 bg-surface-container-lowest px-1">
                                    <span class="material-symbols-outlined text-sm text-primary" style="transform:rotate(90deg);">flight</span>
                                </div>
                            </div>
                            <p class="text-[9px] font-bold text-primary mt-1 uppercase tracking-tighter">Non-stop</p>
                        </div>
                        <div class="text-center">
                            <p class="text-lg font-bold font-headline">\${arrTime}</p>
                            <p class="text-xs font-bold text-on-surface-variant">\${f.dest_iata || dst}</p>
                        </div>
                    </div>
                    <div class="flex items-center justify-between pt-4 border-t border-dashed border-outline-variant/30">
                        <div>
                            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Starting from</p>
                            <p class="text-xl font-extrabold text-primary">₹\${Number(fare).toLocaleString('en-IN')}</p>
                        </div>
                        <a href="/booking.html?flightId=\${f.flight_id}&class=\${travelClass}&passengers=\${passengers}" class="bg-primary text-on-primary px-6 py-2.5 rounded-xl font-bold text-sm shadow-md no-underline">Book Now</a>
                    </div>
                </div>\`;
            });

            if (resultsSection) resultsSection.innerHTML = cardsHTML;
        } catch (err) {
            console.error('Failed to load flights:', err);
            if (resultsSection) {
                resultsSection.innerHTML = \`
                    <div class="text-center py-20">
                        <span class="material-symbols-outlined text-6xl text-outline-variant mb-4" style="display:block;">error</span>
                        <h3 class="text-xl font-bold font-headline mb-2">Could not load flights</h3>
                        <p class="text-on-surface-variant">Please check your connection and try again</p>
                        <a href="/index.html" class="inline-block mt-6 bg-primary text-white px-8 py-3 rounded-xl font-bold">Go Home</a>
                    </div>\`;
            }
        }
    }
    
    loadFlights();
</script>`;

    // Insert before closing </body>
    html = html.replace('</body>', searchScript + '\n</body>');
    fs.writeFileSync(filePath, html);
    console.log('Patched: search.html (full API integration)');
})();

// ============================================
// 5. booking.html - Wire up real API
// ============================================
(function() {
    const filePath = path.join(publicDir, 'booking.html');
    let html = fs.readFileSync(filePath, 'utf8');

    const bookingScript = `
<script>
    // Parse URL params
    const params = new URLSearchParams(window.location.search);
    const flightId = params.get('flightId');
    const travelClass = params.get('class') || 'economy';
    const numPassengers = parseInt(params.get('passengers')) || 1;

    let flightData = null;

    // Load flight details
    async function loadFlight() {
        if (!flightId) { window.location.href = '/index.html'; return; }
        try {
            const res = await fetch('/api/flights/' + flightId);
            const data = await res.json();
            if (!data.success) throw new Error('Flight not found');
            flightData = data.flight;
            
            // Update summary card
            const summaryCard = document.querySelector('#step1 .bg-surface-container-lowest');
            if (summaryCard) {
                const dep = new Date(flightData.departure_time);
                const arr = new Date(flightData.arrival_time);
                const dur = Math.round((arr - dep) / 60000);
                summaryCard.innerHTML = \`
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <span class="text-[10px] font-bold text-primary uppercase tracking-widest bg-primary-fixed px-2 py-1 rounded-full">\${travelClass.charAt(0).toUpperCase() + travelClass.slice(1)}</span>
                            <h2 class="text-2xl font-extrabold mt-2 font-headline tracking-tight">\${flightData.source_city || 'Source'} <span class="text-primary mx-2">→</span> \${flightData.dest_city || 'Dest'}</h2>
                            <p class="text-on-surface-variant text-sm font-medium">\${flightData.airline_name} · \${dep.toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'})}</p>
                        </div>
                        <div class="text-right">
                            <p class="text-xl font-bold font-headline">\${dep.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false})}</p>
                            <p class="text-xs text-on-surface-variant">\${Math.floor(dur/60)}h \${dur%60}m</p>
                        </div>
                    </div>
                    <div class="flex gap-2 items-center text-on-surface-variant text-sm border-t border-dashed border-outline-variant pt-4">
                        <span class="material-symbols-outlined text-base">flight</span>
                        <span>\${flightData.flight_number} · \${flightData.aircraft_model || ''}</span>
                    </div>\`;
            }
            
            // Generate passenger fields dynamically
            const passengerContainer = document.querySelector('#step1 .space-y-6');
            if (passengerContainer && numPassengers > 1) {
                const existingForm = passengerContainer.querySelector('.bg-surface-container-low');
                let formsHTML = '';
                for (let i = 0; i < numPassengers; i++) {
                    formsHTML += \`
                    <h3 class="text-lg font-bold font-headline px-1">Passenger \${i+1}</h3>
                    <div class="bg-surface-container-low rounded-2xl p-6 space-y-4">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div class="space-y-1">
                                <label class="text-[11px] font-bold text-on-surface-variant uppercase ml-1">Full Name</label>
                                <input class="passenger-name w-full bg-surface-container-lowest border-none rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary/40 transition-all" placeholder="Full Name" type="text" required>
                            </div>
                            <div class="grid grid-cols-2 gap-4">
                                <div class="space-y-1">
                                    <label class="text-[11px] font-bold text-on-surface-variant uppercase ml-1">Age</label>
                                    <input class="w-full bg-surface-container-lowest border-none rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary/40" placeholder="25" type="number">
                                </div>
                                <div class="space-y-1">
                                    <label class="text-[11px] font-bold text-on-surface-variant uppercase ml-1">Gender</label>
                                    <select class="w-full bg-surface-container-lowest border-none rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary/40">
                                        <option>Male</option><option>Female</option><option>Other</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>\`;
                }
                // Replace with generated
                const h3Passenger = passengerContainer.querySelector('h3');
                if (h3Passenger) h3Passenger.remove();
                if (existingForm) existingForm.remove();
                const contactH3 = passengerContainer.querySelector('h3');
                if (contactH3) contactH3.insertAdjacentHTML('beforebegin', formsHTML);
            }
        } catch (err) {
            console.error('Failed to load flight:', err);
        }
    }
    loadFlight();

    // Override confirmBooking to actually call the API
    window.confirmBooking = async function() {
        const user = JSON.parse(localStorage.getItem('skyscout_user') || 'null');
        if (!user) { window.location.href = '/login.html'; return; }
        
        const names = document.querySelectorAll('.passenger-name, #step1 input[placeholder*="Name"], #step1 input[placeholder*="name"], #step1 input[placeholder*="Doe"]');
        const passengers = [];
        names.forEach(inp => { if (inp.value.trim()) passengers.push({ name: inp.value.trim() }); });
        if (passengers.length === 0) passengers.push({ name: 'Guest' });

        const btn = document.querySelector('#step2 button:last-child');
        if (btn) { btn.disabled = true; btn.textContent = 'Processing...'; }

        try {
            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({
                    flight_id: parseInt(flightId),
                    class: travelClass,
                    num_passengers: passengers.length,
                    passengers
                })
            });
            const data = await res.json();
            if (data.success) {
                window.location.href = '/booking-success.html?bookingId=' + data.booking_id + '&pnr=' + data.pnr_list.join(',') + '&amount=' + data.total_amount;
            } else {
                throw new Error(data.message || 'Booking failed');
            }
        } catch (err) {
            if (btn) { btn.disabled = false; btn.textContent = 'Confirm Booking'; }
            alert('Booking failed: ' + err.message);
        }
    };
</script>`;

    html = html.replace('</body>', bookingScript + '\n</body>');
    fs.writeFileSync(filePath, html);
    console.log('Patched: booking.html (full API integration)');
})();

// ============================================
// 6. booking-success.html
// ============================================
(function() {
    const filePath = path.join(publicDir, 'booking-success.html');
    let html = fs.readFileSync(filePath, 'utf8');

    // Fix "View My Bookings" button
    html = html.replace(
        '<button class="w-full py-5 px-6 rounded-lg border-2 border-primary text-primary font-headline font-bold text-lg flex items-center justify-center gap-3 transition-all duration-300 hover:bg-primary/5 active:scale-95">',
        '<button onclick="window.location.href=\'/my-bookings.html\'" class="w-full py-5 px-6 rounded-lg border-2 border-primary text-primary font-headline font-bold text-lg flex items-center justify-center gap-3 transition-all duration-300 hover:bg-primary/5 active:scale-95">'
    );

    const successScript = `
<script>
    // Read booking details from URL params
    const params = new URLSearchParams(window.location.search);
    const bookingId = params.get('bookingId');
    const pnrList = params.get('pnr') || '';
    const amount = params.get('amount') || '0';

    // Update PNR display
    const pnrEl = document.querySelector('.font-headline.font-black.text-4xl');
    if (pnrEl && pnrList) {
        pnrEl.textContent = pnrList.split(',')[0] || 'N/A';
    }

    // Copy PNR
    const copyBtn = document.querySelector('button[class*="surface-container-high"]');
    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(pnrList.split(',')[0] || '').then(() => alert('PNR copied!'));
        });
    }

    // If we have a bookingId, fetch full details
    if (bookingId) {
        fetch('/api/bookings/' + bookingId, { credentials: 'same-origin' })
        .then(r => r.json())
        .then(data => {
            if (data.success && data.booking) {
                // Could update the UI with real details here
                console.log('Booking details loaded:', data);
            }
        }).catch(console.error);
    }
</script>`;

    html = html.replace('</body>', successScript + '\n</body>');
    fs.writeFileSync(filePath, html);
    console.log('Patched: booking-success.html');
})();

// ============================================
// 7. my-bookings.html - Fetch real bookings
// ============================================
(function() {
    const filePath = path.join(publicDir, 'my-bookings.html');
    let html = fs.readFileSync(filePath, 'utf8');

    const myBookingsScript = `
<script>
    // Check auth
    const user = JSON.parse(localStorage.getItem('skyscout_user') || 'null');
    if (!user) { window.location.href = '/login.html'; }

    const container = document.getElementById('bookings-container');

    async function loadBookings() {
        try {
            const res = await fetch('/api/bookings/my', { credentials: 'same-origin' });
            const data = await res.json();
            if (!data.success) throw new Error(data.message);

            if (data.bookings.length === 0) {
                container.innerHTML = '<div class="text-center py-16"><span class="material-symbols-outlined text-6xl text-outline-variant mb-4" style="display:block;">airplane_ticket</span><h3 class="text-xl font-bold mb-2">No bookings yet</h3><p class="text-on-surface-variant">Book your first flight!</p><a href="/index.html" class="inline-block mt-4 bg-primary text-white px-8 py-3 rounded-xl font-bold no-underline">Search Flights</a></div>';
                return;
            }

            let html = '';
            data.bookings.forEach(b => {
                const dep = new Date(b.departure_time);
                const statusColors = { confirmed: 'bg-emerald-100 text-emerald-700', cancelled: 'bg-red-100 text-red-700', completed: 'bg-blue-100 text-blue-700' };
                const statusClass = statusColors[b.status] || 'bg-gray-100 text-gray-700';
                const cancelBtn = b.status === 'confirmed' ? \`<button class="px-4 text-error text-xs font-bold py-3 rounded-lg bg-error-container/30 hover:bg-error-container/50 transition-colors" onclick="confirmCancel(\${b.booking_id})">Cancel</button>\` : '';
                
                html += \`
                <article class="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.03)] group transition-all duration-300 hover:scale-[1.02]">
                    <div class="p-6">
                        <div class="flex justify-between items-start mb-6">
                            <div>
                                <p class="text-[10px] font-bold text-outline tracking-[0.2em] uppercase mb-1">\${b.flight_number} · \${b.airline_name}</p>
                                <div class="flex items-center gap-3">
                                    <span class="text-2xl font-black text-on-surface">\${b.source_city}</span>
                                    <div class="flex flex-col items-center px-4 flex-1">
                                        <div class="w-full h-[2px] bg-outline-variant relative">
                                            <span class="material-symbols-outlined absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary bg-surface-container-lowest px-1" style="font-size:16px;">flight</span>
                                        </div>
                                    </div>
                                    <span class="text-2xl font-black text-on-surface">\${b.dest_city}</span>
                                </div>
                            </div>
                            <div class="text-right">
                                <span class="inline-flex items-center px-3 py-1 rounded-full \${statusClass} text-[10px] font-bold uppercase tracking-wider">
                                    \${b.status}
                                </span>
                            </div>
                        </div>
                        <div class="grid grid-cols-2 gap-4 py-4 border-y border-surface-container-low">
                            <div>
                                <p class="text-[10px] font-bold text-outline uppercase tracking-wider mb-1">Departure</p>
                                <p class="text-sm font-semibold text-on-surface">\${dep.toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'})}</p>
                                <p class="text-xs text-secondary">\${dep.toLocaleTimeString('en-IN', {hour:'2-digit',minute:'2-digit'})}</p>
                            </div>
                            <div class="text-right">
                                <p class="text-[10px] font-bold text-outline uppercase tracking-wider mb-1">Fare</p>
                                <p class="text-sm font-bold text-primary">₹\${Number(b.total_amount).toLocaleString('en-IN')}</p>
                                <p class="text-xs text-secondary">\${b.class}</p>
                            </div>
                        </div>
                        <div class="mt-6 flex gap-3">
                            <a href="/booking-success.html?bookingId=\${b.booking_id}" class="flex-1 signature-gradient text-white text-xs font-bold py-3 rounded-lg shadow-lg text-center no-underline">View Details</a>
                            \${cancelBtn}
                        </div>
                    </div>
                </article>\`;
            });
            container.innerHTML = html;
        } catch (err) {
            console.error('Failed to load bookings:', err);
            container.innerHTML = '<div class="text-center py-10"><p class="text-error font-bold">Failed to load bookings. Please log in.</p><a href="/login.html" class="inline-block mt-4 bg-primary text-white px-8 py-3 rounded-xl font-bold no-underline">Login</a></div>';
        }
    }

    // Override cancel functions  
    window.confirmCancel = function(bookingId) {
        window._cancelBookingId = bookingId;
        document.getElementById('cancel-modal').classList.remove('hidden');
    };
    window.closeModal = function() {
        document.getElementById('cancel-modal').classList.add('hidden');
    };
    window.executeCancel = async function() {
        const bookingId = window._cancelBookingId;
        try {
            const res = await fetch('/api/bookings/' + bookingId + '/cancel', { method: 'PUT', credentials: 'same-origin' });
            const data = await res.json();
            if (data.success) {
                closeModal();
                loadBookings();
            } else {
                alert(data.message || 'Cancel failed');
                closeModal();
            }
        } catch (err) {
            alert('Error: ' + err.message);
            closeModal();
        }
    };

    loadBookings();
</script>`;

    html = html.replace('</body>', myBookingsScript + '\n</body>');
    // Remove old hardcoded script
    html = html.replace(/let currentPnr = null;[\s\S]*?function executeCancel\(\) \{[\s\S]*?\}\s*<\/script>/, '</script>');
    fs.writeFileSync(filePath, html);
    console.log('Patched: my-bookings.html');
})();

// ============================================
// 8. admin.html - Auth check + data API
// ============================================
(function() {
    const filePath = path.join(publicDir, 'admin.html');
    let html = fs.readFileSync(filePath, 'utf8');

    const adminScript = `
<script>
    // Auth check - must be admin
    (async function() {
        try {
            const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
            const data = await res.json();
            if (!data.success || data.user.role !== 'admin') {
                window.location.href = '/login.html';
            }
        } catch(e) {
            window.location.href = '/login.html';
        }
    })();
</script>`;

    html = html.replace('</body>', adminScript + '\n</body>');
    fs.writeFileSync(filePath, html);
    console.log('Patched: admin.html (auth check)');
})();

// ============================================
// 9. Also mount /api/airports at top level
// ============================================
// Already available at /api/flights/airports but let's ensure server.js mounts it
const serverPath = path.join(__dirname, 'server.js');
let serverJS = fs.readFileSync(serverPath, 'utf8');
if (!serverJS.includes('/api/airports')) {
    serverJS = serverJS.replace(
        "app.use('/api/bookings', require('./routes/bookings'));",
        "app.use('/api/bookings', require('./routes/bookings'));\n\n// Expose airports at top level\napp.get('/api/airports', async (req, res) => {\n    try {\n        const db = require('./models/db');\n        const [airports] = await db.query('SELECT * FROM airports');\n        res.json({ success: true, airports });\n    } catch (e) {\n        res.status(500).json({ success: false, message: 'Internal server error' });\n    }\n});"
    );
    fs.writeFileSync(serverPath, serverJS);
    console.log('Patched: server.js (added /api/airports)');
}

console.log('\\n✅ All files patched successfully!');
console.log('Please restart the server: node server.js');
