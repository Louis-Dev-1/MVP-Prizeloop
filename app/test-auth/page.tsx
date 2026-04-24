'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function TestAuthPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [supabaseStatus, setSupabaseStatus] = useState<string>('Checking...')

  const supabase = createClient()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check Supabase connection
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
        
        if (sessionError) {
          setSupabaseStatus(`Error: ${sessionError.message}`)
        } else {
          setSupabaseStatus('Connected to Supabase')
          setUser(sessionData.session?.user || null)
        }
      } catch (error: any) {
        setSupabaseStatus(`Exception: ${error.message}`)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const handleTestSignup = async () => {
    const testEmail = `test${Date.now()}@example.com`
    const testPassword = 'testpassword123'
    
    const { data, error } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
    })

    if (error) {
      alert(`Signup error: ${error.message}`)
    } else {
      alert(`Test signup successful! Check ${testEmail} for confirmation.`)
    }
  }

  const handleTestLogin = async () => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: 'test@example.com',
      password: 'testpassword',
    })

    if (error) {
      alert(`Login error: ${error.message}`)
    } else {
      alert('Test login successful!')
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    alert('Logged out')
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Authentication Test Page</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Status Panel */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Status</h2>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-500">Supabase Connection</p>
              <p className={`font-medium ${supabaseStatus.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>
                {supabaseStatus}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Current User</p>
              <p className="font-medium">
                {loading ? 'Loading...' : user ? user.email : 'Not logged in'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">User ID</p>
              <p className="font-medium text-sm font-mono">
                {loading ? 'Loading...' : user?.id || 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Test Actions */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Test Actions</h2>
          <div className="space-y-3">
            <button
              onClick={handleTestSignup}
              className="w-full py-2 px-4 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Test Signup (Random Email)
            </button>
            
            <button
              onClick={handleTestLogin}
              className="w-full py-2 px-4 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
            >
              Test Login (test@example.com)
            </button>
            
            <button
              onClick={handleLogout}
              className="w-full py-2 px-4 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
            >
              Logout
            </button>
            
            <div className="pt-4 border-t">
              <h3 className="font-medium mb-2">Navigation</h3>
              <div className="space-y-2">
                <Link href="/login" className="block py-2 px-4 bg-gray-100 rounded hover:bg-gray-200 transition-colors">
                  Go to Login Page
                </Link>
                <Link href="/signup" className="block py-2 px-4 bg-gray-100 rounded hover:bg-gray-200 transition-colors">
                  Go to Signup Page
                </Link>
                <Link href="/dashboard" className="block py-2 px-4 bg-gray-100 rounded hover:bg-gray-200 transition-colors">
                  Go to Dashboard
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Environment Check */}
      <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h3 className="font-semibold text-yellow-800 mb-2">Environment Check</h3>
        <p className="text-yellow-700 text-sm mb-2">
          Make sure your Supabase environment variables are set in <code className="bg-yellow-100 px-1">.env.local</code>:
        </p>
        <div className="text-sm font-mono bg-yellow-100 p-3 rounded">
          NEXT_PUBLIC_SUPABASE_URL=your-project-url<br />
          NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
        </div>
        <p className="text-yellow-700 text-sm mt-2">
          Also ensure you've enabled Email/Password auth in Supabase Dashboard → Authentication → Providers
        </p>
      </div>
    </div>
  )
}