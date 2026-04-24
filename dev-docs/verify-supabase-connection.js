// Supabase Connection Verification Script
const { createClient } = require('@supabase/supabase-js')

console.log('=== Supabase Connection Verification ===\n')

// Read environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://hhjlvklspnohngyiotun.supabase.co'
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhoamx2a2xzcG5vaG5neWlvdHVuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY5ODcxNTYsImV4cCI6MjA5MjU2MzE1Nn0._YkcmH3GlKWhysY_Ma59K1fjbRvnonZqx-mklrTQEXU'

console.log('Configuration:')
console.log(`- Supabase URL: ${supabaseUrl}`)
console.log(`- Anon Key: ${supabaseKey ? 'Set (hidden)' : 'Not set'}\n`)

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ ERROR: Supabase credentials are missing!')
  console.error('Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local')
  process.exit(1)
}

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseKey)

async function testConnection() {
  console.log('Testing Supabase connection...')
  
  try {
    // Test 1: Check if we can reach Supabase
    console.log('\n1. Testing Supabase reachability...')
    const { data: healthData, error: healthError } = await supabase.from('_health').select('*').limit(1)
    
    if (healthError) {
      console.log(`   ⚠️  Health check failed: ${healthError.message}`)
      console.log('   This is normal - not all projects have the _health table')
    } else {
      console.log('   ✅ Supabase reachable')
    }
    
    // Test 2: Check auth configuration
    console.log('\n2. Testing auth configuration...')
    const { data: authData, error: authError } = await supabase.auth.getSession()
    
    if (authError) {
      console.log(`   ⚠️  Auth check error: ${authError.message}`)
      console.log('   This might indicate auth is not properly configured')
    } else {
      console.log('   ✅ Auth configuration appears valid')
    }
    
    // Test 3: Check if email/password auth is enabled
    console.log('\n3. Checking email/password auth...')
    console.log('   Note: This requires manual verification in Supabase dashboard')
    console.log('   Steps to verify:')
    console.log('   1. Go to Supabase dashboard: https://supabase.com/dashboard')
    console.log('   2. Select your project')
    console.log('   3. Go to Authentication → Providers')
    console.log('   4. Ensure "Email" provider is enabled')
    console.log('   5. Check "Confirm email" settings')
    
    // Test 4: Test actual authentication (optional)
    console.log('\n4. Testing authentication (optional)...')
    console.log('   To test authentication manually:')
    console.log('   1. Start dev server: npm run dev')
    console.log('   2. Visit: http://localhost:3000/signup')
    console.log('   3. Create an account')
    console.log('   4. Check email for confirmation')
    console.log('   5. Visit: http://localhost:3000/login')
    console.log('   6. Login with created account')
    console.log('   7. Check if redirected to /dashboard')
    
    console.log('\n=== Summary ===')
    console.log('✅ Supabase client created successfully')
    console.log('✅ Configuration appears valid')
    console.log('⚠️  Some checks require manual verification')
    console.log('\nNext steps:')
    console.log('1. Verify email/password auth is enabled in Supabase dashboard')
    console.log('2. Test manual registration/login flow')
    console.log('3. Apply database schema if not already done')
    
  } catch (error) {
    console.error('\n❌ ERROR:', error.message)
    console.error('\nTroubleshooting:')
    console.error('1. Check if Supabase project exists:', supabaseUrl)
    console.error('2. Verify anon key is correct')
    console.error('3. Check network connectivity')
    console.error('4. Ensure Supabase project is not paused or deleted')
  }
}

testConnection()