const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const htmlFiles = fs.readdirSync('public').filter(f => f.endsWith('.html') && f !== '404.html');

for (const file of htmlFiles) {
    const filePath = path.join('public', file);
    const html = fs.readFileSync(filePath, 'utf8');
    const $ = cheerio.load(html);

    // 1. Meta / SEO
    const titleText = file.replace('.html', '').toUpperCase() + ' - SkyScout';
    if (!$('title').length) {
        $('head').append(`<title>${titleText}</title>`);
    } else {
        $('title').text($('title').text() || titleText);
    }
    
    if (!$('meta[name="description"]').length) {
        $('head').append(`<meta name="description" content="SkyScout - ${titleText}">`);
    }

    if (file === 'index.html') {
        $('head').append(`
            <meta property="og:title" content="SkyScout Flight Booking">
            <meta property="og:description" content="Find the best flights with SkyScout">
            <meta property="og:image" content="/images/og-image.jpg">
            <meta property="og:url" content="https://skyscout.com">
        `);
    }

    // 2. Accessibility
    $('button').each((i, el) => {
        const text = $(el).text().trim();
        if (!text && !$(el).attr('aria-label')) {
            $(el).attr('aria-label', 'Button');
        }
    });

    $('img').each((i, el) => {
        if (!$(el).attr('alt')) {
            $(el).attr('alt', 'SkyScout Image');
        }
    });

    // 3. Styles (Responsive, Toasts, Skeletons)
    const customStyles = `
    <style id="custom-polish-styles">
        /* Skeletons */
        .skeleton {
            background: #e0e0e0;
            background: linear-gradient(90deg, #f0f3ff 25%, #e7eeff 50%, #f0f3ff 75%);
            background-size: 200% 100%;
            animation: pulse 1.5s infinite;
            border-radius: 4px;
            color: transparent !important;
            min-height: 20px;
        }
        .skeleton * { visibility: hidden; }
        @keyframes pulse {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
        }

        /* Spinner */
        .spinner {
            border: 4px solid rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            border-top: 4px solid #1565c0;
            width: 24px;
            height: 24px;
            animation: spin 1s linear infinite;
            display: none;
        }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

        /* Toast */
        #global-toast {
            visibility: hidden;
            min-width: 250px;
            background-color: #ba1a1a;
            color: #fff;
            text-align: center;
            border-radius: 8px;
            padding: 16px;
            position: fixed;
            z-index: 10000;
            right: 20px;
            top: 20px;
            font-family: 'Inter', sans-serif;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            opacity: 0;
            transition: opacity 0.3s, visibility 0.3s;
        }
        #global-toast.show {
            visibility: visible;
            opacity: 1;
        }

        /* Responsive Fixes */
        @media (max-width: 768px) {
            form, .search-form { flex-direction: column !important; }
            .flight-card { width: 100% !important; margin: 0 0 1rem 0 !important; }
            .table-container { overflow-x: auto; width: 100%; }
            table { min-width: 600px; }
            .sidebar { width: 100% !important; position: static !important; }
        }
    </style>
    `;
    $('head').append(customStyles);

    // Add toast div
    if (!$('#global-toast').length) {
        $('body').append('<div id="global-toast">Error!</div>');
    }

    // 4. Global JS for Toast and API monitoring
    const customJs = `
    <script id="custom-polish-script">
        function showGlobalToast(msg) {
            const toast = document.getElementById('global-toast');
            if (toast) {
                toast.innerText = msg;
                toast.classList.add('show');
                setTimeout(() => { toast.classList.remove('show'); }, 4000);
            }
        }

        // Monkey patch fetch to catch errors globally
        const originalFetch = window.fetch;
        window.fetch = async function() {
            try {
                const response = await originalFetch.apply(this, arguments);
                if (!response.ok) {
                    const clone = response.clone();
                    clone.json().then(err => {
                        showGlobalToast(err.message || 'API Error: ' + response.status);
                    }).catch(() => {
                        showGlobalToast('API Error: ' + response.status);
                    });
                }
                return response;
            } catch (err) {
                showGlobalToast('Network Error: ' + err.message);
                throw err;
            }
        };
    </script>
    `;
    $('body').append(customJs);

    fs.writeFileSync(filePath, $.html());
    console.log('Polished:', file);
}
