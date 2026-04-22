// ===== SkyScout Booking Success Page =====
// #11: Uses id="pnr-display" for reliable PNR rendering
(function() {
    var params = new URLSearchParams(window.location.search);
    var bookingId = params.get('bookingId');
    var pnrList = params.get('pnr') || '';
    var amount = params.get('amount') || '0';

    // Update PNR display — use stable element ID instead of DOM heuristics
    var pnrDisplay = document.getElementById('pnr-display');
    if (pnrDisplay) {
        pnrDisplay.textContent = pnrList.split(',')[0] || 'N/A';
    } else {
        // Fallback: look for large text elements (backward compat)
        var headings = document.querySelectorAll('.font-black, .font-extrabold');
        headings.forEach(function(el) {
            if (el.textContent.match(/^[A-Z0-9]{6,}$/) || el.textContent === 'PNR') {
                el.textContent = pnrList.split(',')[0] || 'N/A';
            }
        });
    }

    // Fix "View My Bookings" button
    var buttons = document.querySelectorAll('button, a');
    buttons.forEach(function(btn) {
        var text = btn.textContent.trim().toLowerCase();
        if (text.includes('my booking') || text.includes('my trips') || text.includes('view booking')) {
            btn.onclick = function() { window.location.href = '/my-bookings.html'; };
            if (btn.tagName === 'A') btn.href = '/my-bookings.html';
        }
        if (text.includes('home') || text.includes('back to')) {
            btn.onclick = function() { window.location.href = '/index.html'; };
            if (btn.tagName === 'A') btn.href = '/index.html';
        }
    });

    // Copy PNR functionality
    var copyBtn = document.getElementById('copy-pnr-btn');
    if (copyBtn) {
        copyBtn.addEventListener('click', function() {
            navigator.clipboard.writeText(pnrList.split(',')[0] || '').then(function() {
                alert('PNR copied to clipboard!');
            });
        });
    } else {
        // Fallback
        var copyBtns = document.querySelectorAll('button');
        copyBtns.forEach(function(btn) {
            if (btn.textContent.includes('copy') || btn.querySelector('.material-symbols-outlined[data-icon="content_copy"]') ||
                (btn.querySelector('.material-symbols-outlined') && btn.querySelector('.material-symbols-outlined').textContent === 'content_copy')) {
                btn.addEventListener('click', function() {
                    navigator.clipboard.writeText(pnrList.split(',')[0] || '').then(function() {
                        alert('PNR copied to clipboard!');
                    });
                });
            }
        });
    }

    // E-ticket / Print
    var printBtns = document.querySelectorAll('button');
    printBtns.forEach(function(btn) {
        if (btn.textContent.toLowerCase().includes('download') || btn.textContent.toLowerCase().includes('e-ticket') || btn.textContent.toLowerCase().includes('print')) {
            btn.addEventListener('click', function() {
                window.print();
            });
        }
    });
})();
