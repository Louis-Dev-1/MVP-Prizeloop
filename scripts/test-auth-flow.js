#!/usr/bin/env node

/**
 * Authentication Flow Test Script
 * Tests the full PrizeLoop authentication integration
 */

const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

async function testAuthenticationFlow() {
  console.log('🔍 Testing PrizeLoop Authentication Flow...\n')
  
  // Check environment variables
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  if (!supabaseUrl || !supabaseKey) {
    console.log('❌ Missing Supabase environment variables')
    console.log('   Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local')
    return
  }
  
  console.log('✅ Supabase environment variables found')
  console.log(`   URL: ${supabaseUrl.substring(0, 30)}...`)
  console.log(`   Key: ${supabaseKey.substring(0, 20)}...\n`)
  
  // Initialize Supabase client
  const supabase = createClient(supabaseUrl, supabaseKey)
  
  // Test credentials
  const testEmail = 'test@example.com'
  const testPassword = 'password123'
  
  try {
    // Step 1: Clean up any existing test user
    console.log('1. Cleaning up existing test user...')
    const { data: existingUser } = await supabase.auth.admin.listUsers()
    const testUser = existingUser.users.find(u => u.email === testEmail)
    
    if (testUser) {
      console.log('   ⚠️  Test user exists, attempting to delete...')
      const { error: deleteError } = await supabase.auth.admin.deleteUser(testUser.id)
      if (deleteError) {
        console.log(`   ⚠️  Could not delete user: ${deleteError.message}`)
      } else {
        console.log('   ✅ Test user deleted')
      }
    } else {
      console.log('   ✅ No existing test user found')
    }
    
    // Step 2: Test Registration
    console.log('\n2. Testing Registration...')
    console.log(`   Email: ${testEmail}`)
    console.log(`   Password: ${testPassword}`)
    
    const { data: signupData, error: signupError } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
      options: {
        emailRedirectTo: 'http://localhost:3001/auth/callback',
      },
    })
    
    if (signupError) {
      console.log(`   ❌ Registration failed: ${signupError.message}`)
      
      if (signupError.message.includes('User already registered')) {
        console.log('   ℹ️  User exists, testing login instead...')
      } else {
        return
      }
    } else {
      console.log('   ✅ Registration successful!')
      console.log(`   User ID: ${signupData.user?.id}`)
      console.log(`   Email confirmed: ${signupData.user?.email_confirmed_at ? 'Yes' : 'No'}`)
      
      if (!signupData.user?.email_confirmed_at) {
        console.log('   ⚠️  Email confirmation required')
        console.log('   ℹ️  Check email for confirmation link')
      }
    }
    
    // Step 3: Test Login
    console.log('\n3. Testing Login...')
    
    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: testPassword,
    })
    
    if (loginError) {
      console.log(`   ❌ Login failed: ${loginError.message}`)
      
      if (loginError.message.includes('Email not confirmed')) {
        console.log('   ℹ️  Need to confirm email first')
        console.log('   ℹ️  Disable email confirmation in Supabase for development')
      }
    } else {
      console.log('   ✅ Login successful!')
      console.log(`   User ID: ${loginData.user?.id}`)
      console.log(`   Email: ${loginData.user?.email}`)
      console.log(`   Session created: ${loginData.session ? 'Yes' : 'No'}`)
    }
    
    // Step 4: Test Session
    console.log('\n4. Testing Session...')
    
    const { data: sessionData } = await supabase.auth.getSession()
    
    if (sessionData.session) {
      console.log('   ✅ Session active')
      console.log(`   Access token: ${sessionData.session.access_token.substring(0, 20)}...`)
    } else {
      console.log('   ❌ No active session')
    }
    
    // Step 5: Test Logout
    console.log('\n5. Testing Logout...')
    
    const { error: logoutError } = await supabase.auth.signOut()
    
    if (logoutError) {
      console.log(`   ❌ Logout failed: ${logoutError.message}`)
    } else {
      console.log('   ✅ Logout successful')
    }
    
    // Step 6: Verify session cleared
    console.log('\n6. Verifying session cleared...')
    
    const { data: postLogoutSession } = await supabase.auth.getSession()
    
    if (!postLogoutSession.session) {
      console.log('   ✅ Session cleared successfully')
    } else {
      console.log('   ❌ Session still active after logout')
    }
    
    // Summary
    console.log('\n📋 Authentication Flow Test Summary:')
    console.log('-----------------------------------')
    
    if (signupError && !signupError.message.includes('already registered')) {
      console.log('❌ Registration: Failed')
    } else {
      console.log('✅ Registration: Working (or user exists)')
    }
    
    if (loginError) {
      console.log(`❌ Login: ${loginError.message}`)
    } else {
      console.log('✅ Login: Working')
    }
    
    if (sessionData.session) {
      console.log('✅ Session: Active after login')
    } else {
      console.log('❌ Session: Not active')
    }
    
    if (!logoutError) {
      console.log('✅ Logout: Working')
    } else {
      console.log('❌ Logout: Failed')
    }
    
    if (!postLogoutSession.session) {
      console.log('✅ Session clearing: Working')
    } else {
      console.log('❌ Session clearing: Failed')
    }
    
    console.log('\n🎉 Authentication flow test complete!')
    console.log('\nNext steps:')
    console.log('1. Visit http://localhost:3001/signup to test UI')
    console.log('2. Visit http://localhost:3001/login to test login UI')
    console.log('3. Visit http://localhost:3001/dashboard to test protected route')
    console.log('4. Check Supabase Dashboard → Authentication → Users')
    
  } catch (error) {
    console.log('❌ Test failed with error:', error.message)
  }
}

// Run test
testAuthenticationFlow().catch(console.error)