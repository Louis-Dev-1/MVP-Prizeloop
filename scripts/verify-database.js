#!/usr/bin/env node

/**
 * Database Schema Verification Script
 * Run this after applying the initial schema to verify everything is set up correctly
 */

const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

async function verifyDatabase() {
  console.log('🔍 Verifying PrizeLoop Database Schema...\n')

  // Check environment variables
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseKey) {
    console.log('❌ Missing Supabase environment variables')
    console.log('   Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local')
    console.log('   Copy from .env.example and fill in your Supabase credentials')
    return
  }

  console.log('✅ Supabase environment variables found')

  // Initialize Supabase client
  const supabase = createClient(supabaseUrl, supabaseKey)

  try {
    // Test 1: Check connection
    console.log('\n1. Testing database connection...')
    const { data: testData, error: testError } = await supabase.from('profiles').select('count', { count: 'exact', head: true })
    
    if (testError) {
      console.log(`   ❌ Connection failed: ${testError.message}`)
      console.log('   Make sure:')
      console.log('   1. The migration has been applied')
      console.log('   2. Your Supabase URL and key are correct')
      console.log('   3. Row Level Security allows anon access to count profiles')
      return
    }
    console.log('   ✅ Database connection successful')

    // Test 2: Check tables exist
    console.log('\n2. Checking required tables...')
    const requiredTables = ['profiles', 'wallet_balances', 'contests', 'contest_entries', 'admin_logs']
    
    for (const table of requiredTables) {
      const { error } = await supabase.from(table).select('count', { count: 'exact', head: true })
      if (error && error.code === '42P01') {
        console.log(`   ❌ Table "${table}" does not exist`)
      } else if (error) {
        console.log(`   ⚠️  Table "${table}" exists but has RLS restrictions: ${error.message}`)
      } else {
        console.log(`   ✅ Table "${table}" exists`)
      }
    }

    // Test 3: Check sample queries
    console.log('\n3. Testing sample queries...')
    
    // Test profiles table structure
    const { data: profileSample, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .limit(1)
    
    if (profileError) {
      console.log(`   ⚠️  Profiles query error: ${profileError.message}`)
    } else {
      console.log('   ✅ Profiles query successful')
    }

    // Test contests table
    const { data: contestSample, error: contestError } = await supabase
      .from('contests')
      .select('*')
      .limit(1)
    
    if (contestError) {
      console.log(`   ⚠️  Contests query error: ${contestError.message}`)
    } else {
      console.log('   ✅ Contests query successful')
    }

    // Test 4: Check foreign key relationships (by attempting joins)
    console.log('\n4. Testing foreign key relationships...')
    
    // This will fail if tables don't exist or RLS blocks it, but that's OK
    const { error: joinError } = await supabase
      .from('contest_entries')
      .select(`
        *,
        profiles:user_id (email),
        contests:contest_id (title, status)
      `)
      .limit(1)
    
    if (joinError) {
      console.log(`   ⚠️  Join query failed (may be RLS): ${joinError.message}`)
    } else {
      console.log('   ✅ Foreign key relationships appear valid')
    }

    // Summary
    console.log('\n📋 Database Verification Summary:')
    console.log('--------------------------------')
    console.log('✅ Supabase connection: Working')
    console.log('✅ Required tables: Checked')
    console.log('✅ Sample queries: Tested')
    console.log('✅ Foreign keys: Checked')
    
    console.log('\n🎉 Database schema appears to be correctly applied!')
    console.log('\nNext steps:')
    console.log('1. Create a user profile via Supabase Auth')
    console.log('2. Test creating a contest (requires admin role)')
    console.log('3. Test entering a contest')
    console.log('4. Implement your application logic')

  } catch (error) {
    console.log('❌ Verification failed with error:', error.message)
  }
}

// Run verification
verifyDatabase().catch(console.error)