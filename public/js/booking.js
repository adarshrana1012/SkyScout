// ===== SkyScout Booking Page - Real API Integration =====
// Bug #2 Fix: Dynamic passenger form generation
// Bug #3 Fix: Robust /api/auth/me check
(function() {
    // XSS escaping helper
    function esc(str) {
        return String(str || '')
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    var params = new URLSearchParams(window.location.search);
    var flightId = params.get('flightId');
    var travelClass = params.get('class') || 'economy';
    var numPassengers = parseInt(params.get('passengers')) || 1;

    if (!flightId) { window.location.href = '/index.html'; return; }

    var flightData = null;

    // --- Bug #2 Fix: Dynamically render passenger forms ---
    function renderPassengerForms(n) {
        var container = document.getElementById('passenger-forms');
        if (!container) return;
        
        var user = JSON.parse(localStorage.getItem('skyscout_user') || '{}');
        var html = '';
        
        for (var i = 0; i < n; i++) {
            // Auto-fill first passenger name if logged in
            var autoName = (i === 0 && user.name) ? user.name : '';
            
            html += '<div class="bg-surface-container-low rounded-2xl p-6 space-y-4 mb-4">' +
                '<p class="text-xs font-bold text-primary uppercase tracking-widest mb-2">Passenger ' + (i + 1) + '</p>' +
                '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
                '<div class="space-y-1">' +
                '<label class="text-[11px] font-bold text-on-surface-variant uppercase ml-1">Full Name</label>' +
                '<input data-passenger-name="true" id="pax-name-' + (i + 1) + '" ' +
                'class="w-full bg-surface-container-lowest border-none rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary/40 transition-all" ' +
                'placeholder="Full name as on ID" type="text" value="' + esc(autoName) + '" required>' +
                '</div>' +
                '<div class="grid grid-cols-2 gap-4">' +
                '<div class="space-y-1">' +
                '<label class="text-[11px] font-bold text-on-surface-variant uppercase ml-1">Age</label>' +
                '<input data-passenger-age="true" class="w-full bg-surface-container-lowest border-none rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary/40" placeholder="28" type="number">' +
                '</div>' +
                '<div class="flex flex-col space-y-1">' +
                '<label class="text-[11px] font-bold text-on-surface-variant uppercase ml-1">Gender</label>' +
                '<select class="w-full bg-surface-container-lowest border-none rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary/40">' +
                '<option>Male</option><option>Female</option><option>Other</option>' +
                '</select></div></div></div></div>';
        }
        container.innerHTML = html;

        // Auto-fill contact details
        const emailInput = document.querySelector('input[type="email"]');
        const phoneInput = document.querySelector('input[type="tel"]');
        if (user.email && emailInput) emailInput.value = user.email;
        if (user.phone && phoneInput) phoneInput.value = user.phone;
    }
    renderPassengerForms(numPassengers);

    // Load flight details and update summary card
    async function loadFlight() {
        try {
            var res = await fetch('/api/flights/' + flightId);
            var data = await res.json();
            if (!data.success) throw new Error('Flight not found');
            flightData = data.flight;

            // Update the first visible summary card
            var summaryCards = document.querySelectorAll('.bg-surface-container-lowest');
            if (summaryCards.length > 0) {
                var card = summaryCards[0];
                var dep = new Date(flightData.departure_time);
                var arr = new Date(flightData.arrival_time);
                var dur = Math.round((arr - dep) / 60000);
                card.innerHTML = '<div class="flex justify-between items-start mb-4">' +
                    '<div><span class="text-[10px] font-bold text-primary uppercase tracking-widest bg-primary-fixed px-2 py-1 rounded-full">' +
                    esc(travelClass.charAt(0).toUpperCase() + travelClass.slice(1)) + '</span>' +
                    '<h2 class="text-2xl font-extrabold mt-2 font-headline tracking-tight">' +
                    esc(flightData.source_city || flightData.source_iata || 'Source') +
                    ' <span class="text-primary mx-2">\u2192</span> ' +
                    esc(flightData.dest_city || flightData.dest_iata || 'Dest') + '</h2>' +
                    '<p class="text-on-surface-variant text-sm font-medium">' +
                    esc(flightData.airline_name || '') + ' \u00B7 ' +
                    esc(dep.toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'})) + '</p></div>' +
                    '<div class="text-right"><p class="text-xl font-bold font-headline">' +
                    esc(dep.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false})) + '</p>' +
                    '<p class="text-xs text-on-surface-variant">' + Math.floor(dur/60) + 'h ' + (dur%60) + 'm</p></div></div>' +
                    '<div class="flex gap-2 items-center text-on-surface-variant text-sm border-t border-dashed border-outline-variant pt-4">' +
                    '<span class="material-symbols-outlined text-base">flight</span>' +
                    '<span>' + esc(flightData.flight_number) + ' \u00B7 ' + esc(flightData.aircraft_model || '') + '</span></div>';
            }

            // Update fare display
            var fareDisplay = document.getElementById('fare-display');
            if (fareDisplay) {
                var fare = travelClass === 'business' ? (flightData.fare_business || flightData.fare_economy) : flightData.fare_economy;
                fareDisplay.textContent = '\u20B9' + Number(fare * numPassengers).toLocaleString('en-IN');
            }
        } catch (err) {
            console.error('Failed to load flight:', err);
            alert('Could not load flight details. Please go back and try again.');
        }
    }
    loadFlight();

    // Override confirmBooking to actually call the API
    window.confirmBooking = async function() {
        // --- Bug #3 Fix: Verify auth against server (endpoint exists) ---
        try {
            var authRes = await fetch('/api/auth/me', { credentials: 'same-origin' });
            var authData = await authRes.json();
            if (!authData.success) {
                alert('Please log in to book a flight');
                window.location.href = '/login.html';
                return;
            }
        } catch(e) {
            alert('Please log in to book a flight');
            window.location.href = '/login.html';
            return;
        }

        // --- Bug #2 Fix: Use data-passenger-name attribute for stable selection ---
        var nameInputs = document.querySelectorAll('input[data-passenger-name]');
        var passengers = [];
        var allValid = true;
        nameInputs.forEach(function(inp) {
            var name = inp.value.trim();
            if (name.length < 2) {
                allValid = false;
                inp.style.border = '2px solid #ba1a1a';
            } else {
                inp.style.border = '';
                passengers.push({ name: name });
            }
        });

        if (!allValid || passengers.length === 0) {
            alert('Please enter valid names (at least 2 characters) for all passengers.');
            return;
        }

        // Disable confirm button
        var btns = document.querySelectorAll('button');
        var confirmBtn = null;
        btns.forEach(function(b) {
            if (b.textContent.trim().includes('Confirm')) { confirmBtn = b; }
        });
        if (confirmBtn) { confirmBtn.disabled = true; confirmBtn.textContent = 'Processing...'; }

        try {
            var res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({
                    flight_id: parseInt(flightId),
                    class: travelClass,
                    num_passengers: passengers.length,
                    passengers: passengers,
                    contact_phone: document.getElementById('contact-phone').value.trim()
                })
            });
            var data = await res.json();
            if (data.success) {
                var pnrStr = (data.pnr_list || []).join(',');
                window.location.href = '/booking-success.html?bookingId=' + data.booking_id + '&pnr=' + pnrStr + '&amount=' + data.total_amount;
            } else {
                throw new Error(data.message || 'Booking failed');
            }
        } catch (err) {
            if (confirmBtn) { confirmBtn.disabled = false; confirmBtn.textContent = 'Confirm Booking'; }
            alert('Booking failed: ' + err.message);
        }
    };
})();
