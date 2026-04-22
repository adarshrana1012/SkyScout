// ===== SkyScout Booking Success Page =====
(function() {
    var params = new URLSearchParams(window.location.search);
    var bookingId = params.get('bookingId');
    var pnrList = params.get('pnr') || '';
    var amount = params.get('amount') || '0';

    // Update PNR display - look for large text elements
    var headings = document.querySelectorAll('.font-black, .font-extrabold');
    headings.forEach(function(el) {
        if (el.textContent.match(/^[A-Z0-9]{6,}$/) || el.textContent === 'PNR') {
            el.textContent = pnrList.split(',')[0] || 'N/A';
        }
    });

    // Also look for elements that might be displaying a PNR placeholder
    var pnrEls = document.querySelectorAll('.text-4xl, .text-3xl');
    pnrEls.forEach(function(el) {
        if (el.className.includes('font-black') || el.className.includes('font-extrabold')) {
            var text = el.textContent.trim();
            if (text.length <= 10 && text.match(/[A-Z]/)) {
                el.textContent = pnrList.split(',')[0] || text;
            }
        }
    });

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
