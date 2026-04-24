#!/usr/bin/env node

/**
 * Supabase Setup Verification Script
 * Run this to verify your Supabase integration is properly configured
 */

const fs = require('fs')
const path = require('path')

console.log('🔍 Verifying Supabase setup...\n')

// Check 1: Environment file exists
const envExamplePath = path.join(__dirname, '..', '.env.example')
const envLocalPath = path.join(__dirname, '..', '.env.local')

console.log('1. Checking environment files:')
if (fs.existsSync(envExamplePath)) {
  console.log('   ✅ .env.example exists')
  
  const envExampleContent = fs.readFileSync(envExamplePath, 'utf8')
  const hasSupabaseUrl = envExampleContent.includes('NEXT_PUBLIC_SUPABASE_URL')
  const hasSupabaseKey = envExampleContent.includes('NEXT_PUBLIC_SUPABASE_ANON_KEY')
  
  console.log(`   ${hasSupabaseUrl ? '✅' : '❌'} NEXT_PUBLIC_SUPABASE_URL variable defined`)
  console.log(`   ${hasSupabaseKey ? '✅' : '❌'} NEXT_PUBLIC_SUPABASE_ANON_KEY variable defined`)
} else {
  console.log('   ❌ .env.example missing')
}

if (fs.existsSync(envLocalPath)) {
  console.log('   ✅ .env.local exists (make sure to fill in your Supabase values)')
} else {
  console.log('   ⚠️  .env.local missing - copy .env.example to .env.local and fill in values')
}

// Check 2: Supabase client files exist
console.log('\n2. Checking Supabase client files:')

const supabaseFiles = [
  'lib/supabase/client.ts',
  'lib/supabase/server.ts',
  'lib/supabase/middleware.ts',
  'lib/supabase/index.ts'
]

let allFilesExist = true
supabaseFiles.forEach(file => {
  const filePath = path.join(__dirname, '..', file)
  const exists = fs.existsSync(filePath)
  console.log(`   ${exists ? '✅' : '❌'} ${file}`)
  if (!exists) allFilesExist = false
})

// Check 3: Package dependencies
console.log('\n3. Checking package dependencies:')
const packageJsonPath = path.join(__dirname, '..', 'package.json')
if (fs.existsSync(packageJsonPath)) {
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'))
  
  const hasSupabaseJs = packageJson.dependencies && packageJson.dependencies['@supabase/supabase-js']
  const hasSupabaseSsr = packageJson.dependencies && packageJson.dependencies['@supabase/ssr']
  
  console.log(`   ${hasSupabaseJs ? '✅' : '❌'} @supabase/supabase-js installed`)
  console.log(`   ${hasSupabaseSsr ? '✅' : '❌'} @supabase/ssr installed`)
}

// Check 4: Middleware file
console.log('\n4. Checking middleware configuration:')
const middlewarePath = path.join(__dirname, '..', 'middleware.ts')
if (fs.existsSync(middlewarePath)) {
  console.log('   ✅ middleware.ts exists')
} else {
  console.log('   ❌ middleware.ts missing')
}

// Summary
console.log('\n📋 Setup Summary:')
console.log('-----------------')
console.log('To complete setup:')
console.log('1. Copy .env.example to .env.local')
console.log('2. Fill in your Supabase values:')
console.log('   - NEXT_PUBLIC_SUPABASE_URL (from Supabase dashboard)')
console.log('   - NEXT_PUBLIC_SUPABASE_ANON_KEY (from Supabase dashboard)')
console.log('3. Run: npm run dev')
console.log('4. Visit: http://localhost:3000/test-supabase')
console.log('\n⚠️  Security Note: NEVER expose SUPABASE_SERVICE_ROLE_KEY to the frontend!')

if (!fs.existsSync(envLocalPath)) {
  console.log('\n🚨 ACTION REQUIRED: Create .env.local with your Supabase credentials')
}