const fetch = require('node-fetch');

async function testApi() {
  const url = 'https://entrega-final-production-d7ad.up.railway.app/api/autenticacion/olvide-contrasena';
  console.log(`Testing ${url}...`);
  try {
    const start = Date.now();
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'auralink61@gmail.com' }),
      timeout: 10000
    });
    console.log(`Status: ${res.status} (in ${Date.now() - start}ms)`);
    const text = await res.text();
    console.log(`Response: ${text}`);
  } catch (err) {
    console.error('Error:', err.message);
  }
}

testApi();
