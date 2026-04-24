// Test PrizeLoop endpoints programmatically
const http = require('http');

console.log('=== PrizeLoop Endpoint Test ===\n');

const baseUrl = 'http://localhost:3000';
const endpoints = [
  { path: '/', name: 'Homepage' },
  { path: '/signup', name: 'Sign Up Page' },
  { path: '/login', name: 'Login Page' },
  { path: '/dashboard', name: 'Dashboard (Protected)' },
  { path: '/test-auth', name: 'Auth Test Page' },
  { path: '/test-supabase', name: 'Supabase Test Page' },
];

function testEndpoint(url, name) {
  return new Promise((resolve) => {
    const req = http.request(url, { method: 'GET' }, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          name,
          url,
          statusCode: res.statusCode,
          contentType: res.headers['content-type'],
          length: data.length,
        });
      });
    });

    req.on('error', (err) => {
      resolve({
        name,
        url,
        error: err.message,
        statusCode: 0,
      });
    });

    req.setTimeout(5000, () => {
      req.destroy();
      resolve({
        name,
        url,
        error: 'Timeout after 5 seconds',
        statusCode: 0,
      });
    });

    req.end();
  });
}

async function runTests() {
  console.log('Testing endpoints...\n');

  for (const endpoint of endpoints) {
    const result = await testEndpoint(`${baseUrl}${endpoint.path}`, endpoint.name);
    
    console.log(`${endpoint.name}:`);
    console.log(`  URL: ${result.url}`);
    
    if (result.error) {
      console.log(`  ❌ ERROR: ${result.error}`);
    } else {
      console.log(`  ✅ Status: ${result.statusCode}`);
      console.log(`  Content-Type: ${result.contentType || 'N/A'}`);
      console.log(`  Length: ${result.length} bytes`);
      
      if (result.statusCode === 200) {
        console.log(`  ✓ Accessible`);
      } else if (result.statusCode === 302 || result.statusCode === 307) {
        console.log(`  ⚠️  Redirecting (${result.statusCode})`);
      } else {
        console.log(`  ⚠️  Unexpected status: ${result.statusCode}`);
      }
    }
    console.log('');
  }

  console.log('=== Test Results Summary ===\n');
  
  // Provide instructions based on results
  console.log('INSTRUCTIONS FOR MANUAL TESTING:');
  console.log('1. Open browser to: http://localhost:3000');
  console.log('2. Check if homepage loads');
  console.log('3. Click "Sign Up" or go to: http://localhost:3000/signup');
  console.log('4. Create a test account');
  console.log('5. Go to: http://localhost:3000/login');
  console.log('6. Login with test account');
  console.log('7. Check if redirected to dashboard');
  console.log('8. Test logout functionality\n');
  
  console.log('EXPECTED BEHAVIOR:');
  console.log('- Homepage: Should load (200 OK)');
  console.log('- Sign Up: Should load (200 OK)');
  console.log('- Login: Should load (200 OK)');
  console.log('- Dashboard: May redirect if not logged in (302/307)');
  console.log('- Test pages: Should load (200 OK)\n');
  
  console.log('TROUBLESHOOTING:');
  console.log('If endpoints are not accessible:');
  console.log('1. Check if dev server is running: npm run dev');
  console.log('2. Check port 3000 is not blocked');
  console.log('3. Check firewall settings');
  console.log('4. Restart dev server if needed');
}

runTests().catch(console.error);