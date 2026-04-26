'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

interface Contest {
  id: string
  title: string
  description: string | null
  status: 'draft' | 'active' | 'closed' | 'drawn'
  jackpot_amount: number
  start_at: string | null
  end_at: string | null
  created_at: string
}

export default function ContestDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [contest, setContest] = useState<Contest | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useState<any>(null)

  const supabase = createClient()
  const contestId = params.id as string

  useEffect(() => {
    checkAuth()
    loadContest()
  }, [contestId])

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    setUser(session?.user || null)
  }

  const loadContest = async () => {
    try {
      const { data, error } = await supabase
        .from('contests')
        .select('*')
        .eq('id', contestId)
        .single()

      if (error) {
        console.error('Error loading contest:', error)
        if (error.code === 'PGRST116') {
          setError('Contest not found')
        } else {
          setError('Failed to load contest. Please try again.')
        }
      } else if (data.status !== 'active') {
        // Only show active contests to public
        setError('This contest is not currently active')
      } else {
        setContest(data)
      }
    } catch (error) {
      console.error('Error loading contest:', error)
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const isContestActive = () => {
    if (!contest) return false
    
    const now = new Date()
    
    // Check if contest has started (if start_at is set)
    if (contest.start_at) {
      const startDate = new Date(contest.start_at)
      if (now < startDate) {
        return false // Contest hasn't started yet
      }
    }
    
    // Check if contest has ended (if end_at is set)
    if (contest.end_at) {
      const endDate = new Date(contest.end_at)
      if (now > endDate) {
        return false // Contest has ended
      }
    }
    
    return contest.status === 'active'
  }

  const getTimeRemaining = () => {
    if (!contest?.end_at) return null
    
    const now = new Date()
    const endDate = new Date(contest.end_at)
    const timeDiff = endDate.getTime() - now.getTime()
    
    if (timeDiff <= 0) return 'Contest has ended'
    
    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60))
    
    if (days > 0) {
      return `${days} day${days > 1 ? 's' : ''}, ${hours} hour${hours > 1 ? 's' : ''} remaining`
    } else if (hours > 0) {
      return `${hours} hour${hours > 1 ? 's' : ''}, ${minutes} minute${minutes > 1 ? 's' : ''} remaining`
    } else {
      return `${minutes} minute${minutes > 1 ? 's' : ''} remaining`
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading contest details...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !contest) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-12">
            <div className="mx-auto h-24 w-24 text-gray-400">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="mt-4 text-lg font-medium text-gray-900">Contest Not Available</h3>
            <p className="mt-2 text-gray-600">{error}</p>
            <div className="mt-6 space-x-4">
              <Link
                href="/contests"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-600 bg-blue-100 hover:bg-blue-200"
              >
                View All Contests
              </Link>
              <Link
                href="/"
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                Return Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-8">
          <ol className="flex items-center space-x-2 text-sm text-gray-600">
            <li>
              <Link href="/" className="hover:text-gray-900">Home</Link>
            </li>
            <li>/</li>
            <li>
              <Link href="/contests" className="hover:text-gray-900">Contests</Link>
            </li>
            <li>/</li>
            <li className="text-gray-900 font-medium">{contest.title}</li>
          </ol>
        </nav>

        {/* Contest Header */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-12 text-center">
            <h1 className="text-4xl font-bold text-white mb-4">{contest.title}</h1>
            <div className="text-blue-100 text-lg mb-2">Prize Pool</div>
            <div className="text-white text-5xl font-bold mb-4">
              ${contest.jackpot_amount.toFixed(2)}
            </div>
            <div className="flex items-center justify-center">
              <span className={`inline-flex px-4 py-2 text-sm font-semibold rounded-full ${
                isContestActive() 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {isContestActive() ? 'Active Contest' : 'Starting Soon'}
              </span>
            </div>
          </div>
        </div>

        {/* Contest Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Contest Details</h2>
              
              {contest.description ? (
                <div className="prose max-w-none">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {contest.description}
                  </p>
                </div>
              ) : (
                <p className="text-gray-600 italic">No description provided for this contest.</p>
              )}

              {/* Entry Information (Placeholder for future) */}
              <div className="mt-8 p-6 bg-blue-50 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">How to Enter</h3>
                <p className="text-blue-800">
                  Contest entry system is coming soon! Stay tuned for updates on how to participate.
                </p>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contest Info */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contest Information</h3>
              
              <div className="space-y-4">
                {/* Status */}
                <div>
                  <div className="text-sm font-medium text-gray-700 mb-1">Status</div>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    contest.status === 'active' ? 'bg-green-100 text-green-800' :
                    contest.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                    contest.status === 'closed' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {contest.status.charAt(0).toUpperCase() + contest.status.slice(1)}
                  </span>
                </div>

                {/* Timing */}
                {contest.start_at && (
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-1">Start Date</div>
                    <div className="text-sm text-gray-900">{formatDate(contest.start_at)}</div>
                  </div>
                )}

                {contest.end_at && (
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-1">End Date</div>
                    <div className="text-sm text-gray-900">{formatDate(contest.end_at)}</div>
                  </div>
                )}

                {/* Time Remaining */}
                {contest.end_at && isContestActive() && (
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-1">Time Remaining</div>
                    <div className="text-sm text-red-600 font-medium">{getTimeRemaining()}</div>
                  </div>
                )}

                {/* Created Date */}
                <div>
                  <div className="text-sm font-medium text-gray-700 mb-1">Created</div>
                  <div className="text-sm text-gray-900">{formatDate(contest.created_at)}</div>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Participate</h3>
              
              {!user ? (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    You need to be logged in to participate in contests.
                  </p>
                  <div className="space-y-2">
                    <Link
                      href="/login"
                      className="block w-full text-center px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-md font-medium hover:from-blue-700 hover:to-purple-700"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/signup"
                      className="block w-full text-center px-4 py-2 border border-gray-300 text-gray-700 rounded-md font-medium hover:bg-gray-50"
                    >
                      Create Account
                    </Link>
                  </div>
                </div>
              ) : isContestActive() ? (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    Contest entry system is coming soon!
                  </p>
                  <button
                    disabled
                    className="w-full px-4 py-2 bg-gray-300 text-gray-500 rounded-md font-medium cursor-not-allowed"
                  >
                    Entry System Coming Soon
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    This contest is not currently accepting entries.
                  </p>
                  <button
                    disabled
                    className="w-full px-4 py-2 bg-gray-300 text-gray-500 rounded-md font-medium cursor-not-allowed"
                  >
                    Contest Not Active
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}