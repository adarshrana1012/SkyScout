// ===== SkyScout My Bookings - Real API Integration =====
// #12: Uses server-side auth check (checkAuth from auth.js) instead of trusting localStorage
(function() {
    // Find the bookings container - look for the main content area
    var container = document.querySelector('main section') || document.querySelector('main');
    if (!container) return;

    // Store original container ID or class for reference
    container.id = 'bookings-container';

    // Show loading immediately
    container.innerHTML = '<div class="text-center py-20"><div class="spinner" style="display:inline-block;width:40px;height:40px;border-width:4px;margin:0 auto;"></div><p class="text-on-surface-variant mt-4">Loading your bookings...</p></div>';

    // #12: Verify auth against the server, not just localStorage
    async function verifyAndLoad() {
        try {
            var authRes = await fetch('/api/auth/me', { credentials: 'same-origin' });
            var authData = await authRes.json();
            if (!authData.success) {
                window.location.href = '/login.html';
                return;
            }
            // Auth verified, now load bookings
            loadBookings();
        } catch (e) {
            window.location.href = '/login.html';
        }
    }

    async function loadBookings() {
        try {
            var res = await fetch('/api/bookings/my', { credentials: 'same-origin' });
            var data = await res.json();
            if (!data.success) throw new Error(data.message);

            if (!data.bookings || data.bookings.length === 0) {
                container.innerHTML = '<div class="text-center py-16">' +
                    '<span class="material-symbols-outlined text-6xl text-outline-variant mb-4" style="display:block;">airplane_ticket</span>' +
                    '<h3 class="text-xl font-bold mb-2">No bookings yet</h3>' +
                    '<p class="text-on-surface-variant">Book your first flight!</p>' +
                    '<a href="/index.html" class="inline-block mt-4 bg-primary text-white px-8 py-3 rounded-xl font-bold no-underline">Search Flights</a></div>';
                return;
            }

            var html = '<div class="space-y-4 p-4">';
            for (var i = 0; i < data.bookings.length; i++) {
                var b = data.bookings[i];
                var dep = new Date(b.departure_time);
                var statusColors = { confirmed: 'bg-emerald-100 text-emerald-700', cancelled: 'bg-red-100 text-red-700', completed: 'bg-blue-100 text-blue-700' };
                var statusClass = statusColors[b.status] || 'bg-gray-100 text-gray-700';
                var cancelBtn = b.status === 'confirmed' ? '<button class="px-4 text-error text-xs font-bold py-3 rounded-lg bg-error-container/30 hover:bg-error-container/50 transition-colors" onclick="confirmCancel(' + b.booking_id + ')">Cancel</button>' : '';

                html += '<article class="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.03)] group transition-all duration-300 hover:scale-[1.01]">' +
                    '<div class="p-6">' +
                    '<div class="flex justify-between items-start mb-6">' +
                    '<div>' +
                    '<p class="text-[10px] font-bold text-outline tracking-[0.2em] uppercase mb-1">' + (b.flight_number || '') + ' \u00B7 ' + (b.airline_name || '') + '</p>' +
                    '<div class="flex items-center gap-3">' +
                    '<span class="text-2xl font-black text-on-surface">' + (b.source_city || b.source_iata || '') + '</span>' +
                    '<div class="flex flex-col items-center px-4 flex-1">' +
                    '<div class="w-full h-[2px] bg-outline-variant relative">' +
                    '<span class="material-symbols-outlined absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary bg-surface-container-lowest px-1" style="font-size:16px;">flight</span>' +
                    '</div></div>' +
                    '<span class="text-2xl font-black text-on-surface">' + (b.dest_city || b.dest_iata || '') + '</span>' +
                    '</div></div>' +
                    '<div class="text-right">' +
                    '<span class="inline-flex items-center px-3 py-1 rounded-full ' + statusClass + ' text-[10px] font-bold uppercase tracking-wider">' + b.status + '</span>' +
                    '</div></div>' +
                    '<div class="grid grid-cols-2 gap-4 py-4 border-y border-surface-container-low">' +
                    '<div><p class="text-[10px] font-bold text-outline uppercase tracking-wider mb-1">Departure</p>' +
                    '<p class="text-sm font-semibold text-on-surface">' + dep.toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'}) + '</p>' +
                    '<p class="text-xs text-secondary">' + dep.toLocaleTimeString('en-IN', {hour:'2-digit',minute:'2-digit'}) + '</p></div>' +
                    '<div class="text-right"><p class="text-[10px] font-bold text-outline uppercase tracking-wider mb-1">Fare</p>' +
                    '<p class="text-sm font-bold text-primary">\u20B9' + Number(b.total_amount || 0).toLocaleString('en-IN') + '</p>' +
                    '<p class="text-xs text-secondary">' + (b.class || 'economy') + '</p></div></div>' +
                    '<div class="mt-6 flex gap-3">' +
                    '<a href="/booking-success.html?bookingId=' + b.booking_id + '" class="flex-1 editorial-gradient text-white text-xs font-bold py-3 rounded-lg shadow-lg text-center no-underline" style="background:linear-gradient(135deg,#004d99,#1565c0);">View Details</a>' +
                    cancelBtn +
                    '</div></div></article>';
            }
            html += '</div>';
            container.innerHTML = html;
        } catch (err) {
            console.error('Failed to load bookings:', err);
            container.innerHTML = '<div class="text-center py-10">' +
                '<p class="text-error font-bold">Failed to load bookings. Please log in.</p>' +
                '<a href="/login.html" class="inline-block mt-4 bg-primary text-white px-8 py-3 rounded-xl font-bold no-underline">Login</a></div>';
        }
    }

    // Cancel booking functions
    window.confirmCancel = function(bookingId) {
        if (confirm('Are you sure you want to cancel this booking?')) {
            executeCancel(bookingId);
        }
    };

    async function executeCancel(bookingId) {
        try {
            var res = await fetch('/api/bookings/' + bookingId + '/cancel', { 
                method: 'PUT', 
                credentials: 'same-origin' 
            });
            var data = await res.json();
            if (data.success) {
                alert('Booking cancelled successfully');
                loadBookings();
            } else {
                alert(data.message || 'Cancel failed');
            }
        } catch (err) {
            alert('Error: ' + err.message);
        }
    }

    // Start with server-side auth verification
    verifyAndLoad();
})();
