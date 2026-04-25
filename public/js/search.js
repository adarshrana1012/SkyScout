// ===== SkyScout Search Page - Real API Integration =====
(function() {
    function safeDate(raw) {
      if (!raw) return null;
      const d = new Date(raw);
      if (isNaN(d)) return null;
      const yyyy = d.getFullYear();
      if (yyyy < 2000 || yyyy > 2200) return null;
      return `${yyyy}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    }

    const params = new URLSearchParams(window.location.search);
    const src = params.get('src') || 'BOM';
    const dst = params.get('dst') || 'DEL';
    const date = safeDate(params.get('date'));
    if (!date) {
      const resultsSection = document.getElementById('search-results');
      if(resultsSection) resultsSection.innerHTML = '<p>Invalid date. Please go back and search again.</p>';
      return;
    }
    const passengers = params.get('passengers') || '1';
    const travelClass = params.get('class') || 'economy';

    // Update header with real search params
    const headerInfo = document.getElementById('search-header-info');
    if (headerInfo) {
        const span1 = document.createElement('span');
        span1.className = 'text-xl font-extrabold tracking-tighter text-blue-900 dark:text-white font-headline';
        span1.innerHTML = src + ' <span class="text-xs opacity-50 mx-1">&rarr;</span> ' + dst;
        const span2 = document.createElement('span');
        span2.className = 'text-[10px] uppercase tracking-widest text-slate-500 font-bold';
        span2.textContent = (date || 'Any Date') + ' \u00B7 ' + passengers + ' Passenger(s)';
        headerInfo.innerHTML = '';
        headerInfo.appendChild(span1);
        headerInfo.appendChild(span2);
    }

    const resultsSection = document.getElementById('results-section');
    if (!resultsSection) return;

    // Show loading state
    resultsSection.innerHTML = '<div class="text-center py-20"><div class="spinner" style="display:inline-block;width:40px;height:40px;border-width:4px;margin:0 auto;"></div><p class="text-on-surface-variant mt-4">Searching flights...</p></div>';

    async function loadFlights() {
        try {
            const res = await fetch('/api/flights/search?src=' + encodeURIComponent(src) + '&dst=' + encodeURIComponent(dst) + '&date=' + encodeURIComponent(date));
            const data = await res.json();

            if (!data.success || !data.flights || data.flights.length === 0) {
                resultsSection.innerHTML = '<div class="text-center py-20">' +
                    '<span class="material-symbols-outlined text-6xl text-outline-variant mb-4" style="display:block;">flight_takeoff</span>' +
                    '<h3 class="text-xl font-bold font-headline mb-2">No flights found</h3>' +
                    '<p class="text-on-surface-variant">Try different dates or routes</p>' +
                    '<a href="/index.html" class="inline-block mt-6 bg-primary text-white px-8 py-3 rounded-xl font-bold no-underline">Search Again</a>' +
                    '</div>';
                return;
            }

            let flights = data.flights;

            // --- Update Sort Bar Summary Values ---
            const cheapest = [...flights].sort((a, b) => a.fare_economy - b.fare_economy)[0];
            const fastest = [...flights].sort((a, b) => a.duration_min - b.duration_min)[0];
            
            if (document.getElementById('cheapest-price')) {
                document.getElementById('cheapest-price').textContent = '₹' + cheapest.fare_economy.toLocaleString();
            }
            if (document.getElementById('fastest-duration')) {
                const h = Math.floor(fastest.duration_min / 60);
                const m = fastest.duration_min % 60;
                document.getElementById('fastest-duration').textContent = h + 'h ' + m + 'm';
            }

            function renderFlights(sortedFlights) {
                var html = '<div class="flex items-center justify-between px-2 mb-2">' +
                    '<h4 class="text-sm font-bold text-on-surface-variant">' + sortedFlights.length + ' flights found</h4></div>';

                for (var i = 0; i < sortedFlights.length; i++) {
                    var f = sortedFlights[i];
                    var dep = new Date(f.departure_time);
                    var arr = new Date(f.arrival_time);
                    var depTime = dep.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
                    var arrTime = arr.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
                    var durH = Math.floor(f.duration_min / 60);
                    var durM = f.duration_min % 60;
                    var duration = durH + 'h ' + durM + 'm';
                    var fare = travelClass === 'business' ? (f.fare_business || f.fare_economy) : (f.dynamic_fare_economy || f.fare_economy);
                    var statusColor = f.status === 'scheduled' ? 'bg-green-100 text-green-700' : (f.status === 'delayed' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700');
                    var statusText = f.status === 'scheduled' ? 'On Time' : (f.status.charAt(0).toUpperCase() + f.status.slice(1));
                    var seatsWarning = f.available_seats < 5 ? '<span class="text-[10px] font-bold px-2 py-1 bg-orange-100 text-orange-700 rounded-lg">Only ' + f.available_seats + ' seats left</span>' : '';

                    html += '<div class="bg-surface-container-lowest rounded-[28px] p-5 shadow-sm border border-outline-variant/10 relative overflow-hidden group active:scale-[0.98] transition-transform">' +
                        '<div class="flex justify-between items-start mb-4">' +
                        '<div class="flex items-center gap-3">' +
                        '<div class="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center border border-outline-variant/20">' +
                        '<span class="material-symbols-outlined text-primary">flight</span></div>' +
                        '<div><h4 class="text-sm font-bold font-headline">' + (f.airline_name || 'Airline') + '</h4>' +
                        '<p class="text-[10px] font-medium text-on-surface-variant tracking-wider">' + f.flight_number + '</p></div></div>' +
                        '<div class="flex flex-col items-end gap-1">' +
                        '<span class="text-[10px] font-bold px-2 py-1 ' + statusColor + ' rounded-lg">' + statusText + '</span>' +
                        seatsWarning + '</div></div>' +
                        '<div class="flex items-center justify-between mb-6 relative">' +
                        '<div class="text-center"><p class="text-lg font-bold font-headline">' + depTime + '</p>' +
                        '<p class="text-xs font-bold text-on-surface-variant">' + (f.source_iata || src) + '</p></div>' +
                        '<div class="flex-1 px-4 flex flex-col items-center">' +
                        '<p class="text-[10px] font-bold text-slate-400 mb-1">' + duration + '</p>' +
                        '<div class="w-full h-[2px] bg-outline-variant relative">' +
                        '<div class="absolute -top-1.5 left-1/2 -translate-x-1/2 bg-surface-container-lowest px-1">' +
                        '<span class="material-symbols-outlined text-sm text-primary" style="transform:rotate(90deg);">flight</span>' +
                        '</div></div>' +
                        '<p class="text-[9px] font-bold text-primary mt-1 uppercase tracking-tighter">Non-stop</p></div>' +
                        '<div class="text-center"><p class="text-lg font-bold font-headline">' + arrTime + '</p>' +
                        '<p class="text-xs font-bold text-on-surface-variant">' + (f.dest_iata || dst) + '</p></div></div>' +
                        '<div class="flex items-center justify-between pt-4 border-t border-dashed border-outline-variant/30">' +
                        '<div><p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Starting from</p>' +
                        '<p class="text-xl font-extrabold text-primary">\u20B9' + Math.round(fare).toLocaleString('en-IN') + '</p></div>' +
                        '<a href="/booking.html?flightId=' + f.flight_id + '&class=' + travelClass + '&passengers=' + passengers + '" class="bg-primary text-on-primary px-6 py-2.5 rounded-xl font-bold text-sm shadow-md no-underline hover:shadow-lg transition-shadow">Book Now</a>' +
                        '</div></div>';
                }
                resultsSection.innerHTML = html;
            }

            // --- Sorting Logic ---
            const btnCheapest = document.getElementById('sort-cheapest');
            const btnFastest = document.getElementById('sort-fastest');
            const btnSoonest = document.getElementById('sort-soonest');

            function setActiveSort(btn) {
                [btnCheapest, btnFastest, btnSoonest].forEach(b => {
                    if (b) {
                        b.classList.remove('bg-surface-container-lowest', 'shadow-sm', 'text-primary');
                        b.classList.add('text-on-surface-variant');
                    }
                });
                if (btn) {
                    btn.classList.add('bg-surface-container-lowest', 'shadow-sm', 'text-primary');
                    btn.classList.remove('text-on-surface-variant');
                }
            }

            if (btnCheapest) btnCheapest.onclick = () => {
                flights.sort((a, b) => a.fare_economy - b.fare_economy);
                renderFlights(flights);
                setActiveSort(btnCheapest);
            };
            if (btnFastest) btnFastest.onclick = () => {
                flights.sort((a, b) => a.duration_min - b.duration_min);
                renderFlights(flights);
                setActiveSort(btnFastest);
            };
            if (btnSoonest) btnSoonest.onclick = () => {
                flights.sort((a, b) => new Date(a.departure_time) - new Date(b.departure_time));
                renderFlights(flights);
                setActiveSort(btnSoonest);
            };

            // Initial render
            renderFlights(flights);

        } catch (err) {
            console.error('Failed to load flights:', err);
            resultsSection.innerHTML = '<div class="text-center py-20">' +
                '<span class="material-symbols-outlined text-6xl text-outline-variant mb-4" style="display:block;">error</span>' +
                '<h3 class="text-xl font-bold font-headline mb-2">Could not load flights</h3>' +
                '<p class="text-on-surface-variant">Please check your connection and try again</p>' +
                '<a href="/index.html" class="inline-block mt-6 bg-primary text-white px-8 py-3 rounded-xl font-bold no-underline">Go Home</a>' +
                '</div>';
        }
    }

    loadFlights();
})();
