// ===== SkyScout Admin Dashboard - Advanced Logic & Navigation =====

let currentView = 'dashboard';
let allData = [];

async function loadStats() {
  try {
    const res = await fetch('/api/admin/stats');
    const data = await res.json();
    if (data.success && data.stats) {
      const s = data.stats;
      document.getElementById('stat-flights').textContent   = s.active_flights || 0;
      document.getElementById('stat-bookings').textContent  = s.active_bookings || 0;
      document.getElementById('stat-revenue').textContent   = '₹' + Number(s.monthly_revenue || 0).toLocaleString('en-IN');
      document.getElementById('stat-users').textContent     = s.total_users || 0;
    }
  } catch (e) { console.error('Stats load failed', e); }
}

async function loadDashboard() {
  currentView = 'dashboard';
  setActiveLink('nav-dashboard');
  
  const tbody = document.querySelector('table tbody');
  const thead = document.querySelector('table thead tr');
  const title = document.querySelector('h1');
  const totalCount = document.getElementById('table-total-count');
  const pagInfo = document.getElementById('pagination-info');

  title.textContent = 'System Overview';
  totalCount.textContent = 'Live System Metrics';
  pagInfo.textContent = 'Showing real-time system health';
  
  thead.innerHTML = `
    <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Metric</th>
    <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Value</th>
    <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Trend</th>
    <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase text-right">Status</th>
  `;

  try {
    const res = await fetch('/api/admin/stats');
    const { stats: s } = await res.json();
    tbody.innerHTML = `
      <tr class="hover:bg-surface-container-low/30 transition-colors">
        <td class="px-8 py-6 text-sm font-bold">Active Flights</td>
        <td class="px-8 py-6 text-sm font-black text-green-600">${s.active_flights}</td>
        <td class="px-8 py-6 text-xs text-slate-400">Scheduled & on time</td>
        <td class="px-8 py-6 text-right"><span class="px-2 py-1 bg-green-100 text-green-700 rounded-lg text-[10px] font-bold">LIVE</span></td>
      </tr>
      <tr class="hover:bg-surface-container-low/30 transition-colors">
        <td class="px-8 py-6 text-sm font-bold">Active Bookings</td>
        <td class="px-8 py-6 text-sm font-black text-blue-600">${s.active_bookings}</td>
        <td class="px-8 py-6 text-xs text-slate-400">Confirmed this month</td>
        <td class="px-8 py-6 text-right"><span class="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-[10px] font-bold">OK</span></td>
      </tr>
      <tr class="hover:bg-surface-container-low/30 transition-colors">
        <td class="px-8 py-6 text-sm font-bold">Monthly Revenue</td>
        <td class="px-8 py-6 text-sm font-black text-primary">₹${Number(s.monthly_revenue).toLocaleString('en-IN')}</td>
        <td class="px-8 py-6 text-xs text-slate-400">Last 30 days</td>
        <td class="px-8 py-6 text-right"><span class="px-2 py-1 bg-primary-container text-white rounded-lg text-[10px] font-bold">OK</span></td>
      </tr>
      <tr class="hover:bg-surface-container-low/30 transition-colors">
        <td class="px-8 py-6 text-sm font-bold">Cancellations</td>
        <td class="px-8 py-6 text-sm font-black text-red-600">${s.cancellations}</td>
        <td class="px-8 py-6 text-xs text-slate-400">Total cancelled</td>
        <td class="px-8 py-6 text-right"><span class="px-2 py-1 bg-red-100 text-red-700 rounded-lg text-[10px] font-bold">REVIEW</span></td>
      </tr>
    `;
  } catch (error) {
    console.error('Failed to load stats for dashboard:', error);
  }
}

async function fetchData(view, navId) {
  currentView = view;
  if (navId) setActiveLink(navId);

  const res = await fetch(`/api/admin/${view}`);
  const data = await res.json();
  if (data.success) {
    allData = data[view] || data.users || data.flights || data.bookings || data.airlines || data.airports || [];
    handleSearchAndFilter(); // Trigger search/filter and render
  }
}

function renderTable(data) {
  const tbody = document.querySelector('table tbody');
  const thead = document.querySelector('table thead tr');
  const title = document.querySelector('h1');
  const totalCount = document.getElementById('table-total-count');
  const pagInfo = document.getElementById('pagination-info');
  
  tbody.innerHTML = '';
  totalCount.textContent = `Total Items Found: ${data.length}`;
  pagInfo.textContent = `Showing ${data.length} of ${data.length} active records`;

  if (currentView === 'flights') {
    title.textContent = 'Manage Flights';
    thead.innerHTML = `
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Flight No.</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Route</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Date & Time</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Aircraft</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase text-center">Seats Left</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Status</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase text-right">Actions</th>
    `;
    tbody.innerHTML = data.map(f => {
      const dep = new Date(f.departure_time);
      const statusColor = f.status === 'scheduled' ? 'bg-green-100 text-green-700' : (f.status === 'delayed' ? 'bg-red-100 text-red-700' : (f.status === 'cancelled' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-700'));
      return `
        <tr class="hover:bg-surface-container-low/30 transition-colors">
          <td class="px-8 py-4 font-bold text-sm">${f.flight_number}<br><span class="text-[10px] text-slate-400 font-normal">${f.airline_name}</span></td>
          <td class="px-8 py-4 text-sm font-medium">${f.source_city} &rarr; ${f.dest_city}</td>
          <td class="px-8 py-4 text-xs font-medium text-slate-500">${dep.toLocaleDateString('en-IN')} <br> ${dep.toLocaleTimeString('en-IN', {hour:'2-digit', minute:'2-digit'})}</td>
          <td class="px-8 py-4 text-xs font-bold text-primary">${f.aircraft_model}</td>
          <td class="px-8 py-4 text-center text-sm font-black">${f.available_seats}</td>
          <td class="px-8 py-4"><span class="px-2 py-1 ${statusColor} rounded-lg text-[10px] font-bold uppercase">${f.status}</span></td>
          <td class="px-8 py-4 text-right">
            <button onclick="changeStatus(${f.flight_id})" class="text-primary hover:bg-primary/10 p-2 rounded-lg transition-colors">
              <span class="material-symbols-outlined text-sm">edit_square</span>
            </button>
          </td>
        </tr>
      `;
    }).join('');
  } else if (currentView === 'users') {
    title.textContent = 'Registered Users';
    thead.innerHTML = `
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">User ID</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Name</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Email</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Role</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Joined On</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase text-right">Actions</th>
    `;
    tbody.innerHTML = data.map(u => {
      const joined = new Date(u.created_at);
      const roleColor = u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700';
      return `
        <tr class="hover:bg-surface-container-low/30 transition-colors">
          <td class="px-8 py-4 font-mono text-xs">#${u.user_id}</td>
          <td class="px-8 py-4 font-bold text-sm text-on-surface">${u.name}</td>
          <td class="px-8 py-4 text-sm text-slate-500">${u.email}</td>
          <td class="px-8 py-4"><span class="px-2 py-1 ${roleColor} rounded-lg text-[10px] font-bold uppercase">${u.role}</span></td>
          <td class="px-8 py-4 text-xs text-slate-400">${joined.toLocaleDateString('en-IN')}</td>
          <td class="px-8 py-4 text-right"><span class="material-symbols-outlined text-sm text-slate-300">block</span></td>
        </tr>
      `;
    }).join('');
  } else if (currentView === 'bookings') {
    title.textContent = 'All Bookings';
    thead.innerHTML = `
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">ID</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">User</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Flight</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Amount</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Status</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase text-right">Paid Amount</th>
    `;
    tbody.innerHTML = data.map(b => {
      const statusColor = b.status === 'confirmed' ? 'text-green-600' : (b.status === 'cancelled' ? 'text-red-500' : 'text-slate-500');
      return `
        <tr class="hover:bg-surface-container-low/30 transition-colors text-xs font-medium">
          <td class="px-8 py-4 font-mono text-[10px]">#BK-${b.booking_id}</td>
          <td class="px-8 py-4 font-bold">${b.user_name}</td>
          <td class="px-8 py-4 text-primary">${b.flight_number} (${b.src}→${b.dst})</td>
          <td class="px-8 py-4 font-black">₹${b.total_amount.toLocaleString()}</td>
          <td class="px-8 py-4 uppercase font-bold ${statusColor}">${b.status}</td>
          <td class="px-8 py-4 text-right font-bold text-green-700">₹${(b.paid_amount || 0).toLocaleString()}</td>
        </tr>
      `;
    }).join('');
  } else if (currentView === 'airports') {
    title.textContent = 'Manage Airports';
    thead.innerHTML = `
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Code</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Name</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">City</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Country</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase text-right">Actions</th>
    `;
    tbody.innerHTML = data.map(a => `
      <tr class="hover:bg-surface-container-low/30 transition-colors">
        <td class="px-8 py-4 font-black text-primary">${a.iata_code}</td>
        <td class="px-8 py-4 text-sm font-bold">${a.name}</td>
        <td class="px-8 py-4 text-sm">${a.city}</td>
        <td class="px-8 py-4 text-xs text-slate-400 uppercase">${a.country}</td>
        <td class="px-8 py-4 text-right">
          <button onclick="editAirport(${a.airport_id}, '${a.name}', '${a.city}', '${a.country}')" class="text-primary hover:bg-primary/10 p-2 rounded-lg transition-colors">
            <span class="material-symbols-outlined text-sm">edit</span>
          </button>
        </td>
      </tr>
    `).join('');
  } else if (currentView === 'airlines') {
    title.textContent = 'Manage Airlines';
    thead.innerHTML = `
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Code</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Airline Name</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase">Country</th>
      <th class="px-8 py-5 text-xs font-bold text-on-surface-variant tracking-widest uppercase text-right">Actions</th>
    `;
    tbody.innerHTML = data.map(al => `
      <tr class="hover:bg-surface-container-low/30 transition-colors">
        <td class="px-8 py-4 font-black text-primary">${al.iata_code}</td>
        <td class="px-8 py-4 font-bold text-sm">${al.name}</td>
        <td class="px-8 py-4 text-xs text-slate-400 uppercase">${al.country}</td>
        <td class="px-8 py-4 text-right">
           <button onclick="editAirline(${al.airline_id}, '${al.name}', '${al.country}')" class="text-primary hover:bg-primary/10 p-2 rounded-lg transition-colors">
            <span class="material-symbols-outlined text-sm">edit</span>
          </button>
        </td>
      </tr>
    `).join('');
  }
}

function handleSearchAndFilter() {
  const searchTerm = document.getElementById('admin-search').value.toLowerCase();
  const statusFilter = document.getElementById('status-filter').value;

  if (currentView === 'dashboard') return;

  const filtered = allData.filter(item => {
    // Search across relevant fields
    const searchString = (item.flight_number || item.name || item.user_name || item.iata_code || item.city || '').toLowerCase();
    const matchesSearch = searchString.includes(searchTerm);
    
    // Status filter
    const matchesStatus = !statusFilter || (item.status === statusFilter);
    
    return matchesSearch && matchesStatus;
  });

  renderTable(filtered);
}

function setActiveLink(id) {
  const ids = ['nav-dashboard', 'nav-flights', 'nav-users', 'nav-bookings', 'nav-airports', 'nav-airlines'];
  ids.forEach(i => {
    const el = document.getElementById(i);
    if (el) {
      if (i === id) {
        el.classList.add('bg-gradient-to-r', 'from-[#004d99]', 'to-[#1565c0]', 'text-white', 'shadow-lg');
        el.classList.remove('text-slate-400');
      } else {
        el.classList.remove('bg-gradient-to-r', 'from-[#004d99]', 'to-[#1565c0]', 'text-white', 'shadow-lg');
        el.classList.add('text-slate-400');
      }
    }
  });
}

async function changeStatus(flightId) {
  const newStatus = prompt('Enter new status (scheduled, delayed, cancelled, departed):');
  if (!newStatus) return;
  const res = await fetch(`/api/flights/${flightId}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: newStatus, reason: 'Admin Manual Change' })
  });
  const data = await res.json();
  if (data.success) { fetchData('flights'); loadStats(); }
}

async function editAirport(id, oldName, oldCity, oldCountry) {
  const name = prompt('New Airport Name:', oldName);
  const city = prompt('New City:', oldCity);
  const country = prompt('New Country:', oldCountry);
  if (!name || !city || !country) return;

  const res = await fetch(`/api/admin/airports/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, city, country })
  });
  const data = await res.json();
  if (data.success) { alert('Airport updated!'); fetchData('airports'); }
}

async function editAirline(id, oldName, oldCountry) {
  const name = prompt('New Airline Name:', oldName);
  const country = prompt('New Country:', oldCountry);
  if (!name || !country) return;

  const res = await fetch(`/api/admin/airlines/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, country })
  });
  const data = await res.json();
  if (data.success) { alert('Airline updated!'); fetchData('airlines'); }
}

function initNav() {
  const links = {
    'nav-dashboard': loadDashboard,
    'nav-flights': () => fetchData('flights', 'nav-flights'),
    'nav-users': () => fetchData('users', 'nav-users'),
    'nav-bookings': () => fetchData('bookings', 'nav-bookings'),
    'nav-airports': () => fetchData('airports', 'nav-airports'),
    'nav-airlines': () => fetchData('airlines', 'nav-airlines')
  };

  Object.keys(links).forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.onclick = (e) => {
        e.preventDefault();
        links[id]();
      };
    }
  });

  document.getElementById('admin-search').addEventListener('input', handleSearchAndFilter);
  document.getElementById('status-filter').addEventListener('change', handleSearchAndFilter);
}

document.addEventListener('DOMContentLoaded', () => {
  loadStats();
  loadDashboard(); // Start with Dashboard view
  initNav();
});
