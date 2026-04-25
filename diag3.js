// Test the actual HTTP endpoints, not just the DB
const http = require('http');

function doRequest(method, path, body) {
    return new Promise((resolve, reject) => {
        const postData = body ? JSON.stringify(body) : null;
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
            headers: { 'Content-Type': 'application/json' }
        };
        if (postData) options.headers['Content-Length'] = Buffer.byteLength(postData);

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', () => {
                console.log(`${method} ${path} => ${res.statusCode}`);
                try { console.log('  Body:', JSON.parse(data)); } catch { console.log('  Body:', data.substring(0, 200)); }
                resolve(res.statusCode);
            });
        });
        req.on('error', (e) => { console.log(`${method} ${path} => ERR: ${e.message}`); resolve(0); });
        if (postData) req.write(postData);
        req.end();
    });
}

async function main() {
    console.log('--- Testing Register ---');
    await doRequest('POST', '/api/auth/register', { name: 'Diag User', email: 'diag@test.com', password: 'password123', phone: '1234567890' });

    console.log('--- Testing Search ---');
    await doRequest('GET', '/api/flights/search?src=BOM&dst=DEL&date=2026-04-23&passengers=1&class=economy');

    console.log('--- Testing Airports ---');
    await doRequest('GET', '/api/airports');

    console.log('--- Testing Login ---');
    await doRequest('POST', '/api/auth/login', { email: 'test@user.com', password: 'Test@1234' });
}
main();
