// ===== SkyScout Booking Page - Real API Integration =====
// #11: Uses id="fare-display" for reliable fare element reference
(function() {
    var params = new URLSearchParams(window.location.search);
    var flightId = params.get('flightId');
    var travelClass = params.get('class') || 'economy';
    var numPassengers = parseInt(params.get('passengers')) || 1;

    if (!flightId) { window.location.href = '/index.html'; return; }

    var flightData = null;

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
                    (travelClass.charAt(0).toUpperCase() + travelClass.slice(1)) + '</span>' +
                    '<h2 class="text-2xl font-extrabold mt-2 font-headline tracking-tight">' +
                    (flightData.source_city || flightData.source_iata || 'Source') +
                    ' <span class="text-primary mx-2">\u2192</span> ' +
                    (flightData.dest_city || flightData.dest_iata || 'Dest') + '</h2>' +
                    '<p class="text-on-surface-variant text-sm font-medium">' +
                    (flightData.airline_name || '') + ' \u00B7 ' +
                    dep.toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'}) + '</p></div>' +
                    '<div class="text-right"><p class="text-xl font-bold font-headline">' +
                    dep.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false}) + '</p>' +
                    '<p class="text-xs text-on-surface-variant">' + Math.floor(dur/60) + 'h ' + (dur%60) + 'm</p></div></div>' +
                    '<div class="flex gap-2 items-center text-on-surface-variant text-sm border-t border-dashed border-outline-variant pt-4">' +
                    '<span class="material-symbols-outlined text-base">flight</span>' +
                    '<span>' + flightData.flight_number + ' \u00B7 ' + (flightData.aircraft_model || '') + '</span></div>';
            }

            // Update fare display — use id if available, fallback to class selector
            var fareDisplay = document.getElementById('fare-display');
            if (fareDisplay) {
                var fare = travelClass === 'business' ? (flightData.fare_business || flightData.fare_economy) : flightData.fare_economy;
                fareDisplay.textContent = '\u20B9' + Number(fare * numPassengers).toLocaleString('en-IN');
            } else {
                var fareEls = document.querySelectorAll('[class*="font-extrabold"][class*="text-primary"]');
                fareEls.forEach(function(el) {
                    if (el.textContent.includes('\u20B9')) {
                        var fare = travelClass === 'business' ? (flightData.fare_business || flightData.fare_economy) : flightData.fare_economy;
                        el.textContent = '\u20B9' + Number(fare * numPassengers).toLocaleString('en-IN');
                    }
                });
            }
        } catch (err) {
            console.error('Failed to load flight:', err);
            alert('Could not load flight details. Please go back and try again.');
        }
    }
    loadFlight();

    // Override confirmBooking to actually call the API
    window.confirmBooking = async function() {
        // #12-style: verify auth against server, not just localStorage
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

        var user = JSON.parse(localStorage.getItem('skyscout_user') || 'null');

        // Gather passenger names from form
        var nameInputs = document.querySelectorAll('input[placeholder*="Doe"], input[placeholder*="Name"], input[placeholder*="name"]');
        var passengers = [];
        nameInputs.forEach(function(inp) {
            if (inp.value.trim()) passengers.push({ name: inp.value.trim() });
        });
        if (passengers.length === 0) passengers.push({ name: (user && user.name) || 'Guest' });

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
                    passengers: passengers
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
