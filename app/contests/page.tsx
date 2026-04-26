'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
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

export default function ContestsPage() {
  const [contests, setContests] = useState<Contest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const supabase = createClient()

  useEffect(() => {
    loadActiveContests()
  }, [])

  const loadActiveContests = async () => {
    try {
      const { data, error } = await supabase
        .from('contests')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error loading contests:', error)
        setError('Failed to load contests. Please try again.')
      } else {
        setContests(data || [])
      }
    } catch (error) {
      console.error('Error loading contests:', error)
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

  const isContestActive = (contest: Contest) => {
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading contests...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Active Contests
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Participate in exciting contests and win amazing prizes! 
            Check out our current active contests below.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-8 rounded-md bg-red-50 p-4">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">{error}</h3>
                <div className="mt-2">
                  <button
                    onClick={loadActiveContests}
                    className="text-sm text-red-600 hover:text-red-500 font-medium"
                  >
                    Try again
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Contests Grid */}
        {contests.length === 0 ? (
          <div className="text-center py-12">
            <div className="mx-auto h-24 w-24 text-gray-400">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
              </svg>
            </div>
            <h3 className="mt-4 text-lg font-medium text-gray-900">No Active Contests</h3>
            <p className="mt-2 text-gray-600">
              There are currently no active contests. Check back soon for new opportunities to win!
            </p>
            <div className="mt-6">
              <Link
                href="/"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-600 bg-blue-100 hover:bg-blue-200"
              >
                Return Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {contests.map((contest) => (
              <div
                key={contest.id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                {/* Contest Header */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
                  <h3 className="text-xl font-bold text-white">{contest.title}</h3>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-blue-100 text-sm font-medium">
                      Prize Pool
                    </span>
                    <span className="text-white text-2xl font-bold">
                      ${contest.jackpot_amount.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Contest Body */}
                <div className="p-6">
                  {/* Description */}
                  {contest.description && (
                    <p className="text-gray-600 mb-4 line-clamp-3">
                      {contest.description}
                    </p>
                  )}

                  {/* Contest Status */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Status:</span>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        isContestActive(contest) 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {isContestActive(contest) ? 'Active' : 'Starting Soon'}
                      </span>
                    </div>
                  </div>

                  {/* Contest Timing */}
                  <div className="space-y-2 mb-6">
                    {contest.start_at && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Starts:</span>
                        <span className="text-gray-900 font-medium">
                          {formatDate(contest.start_at)}
                        </span>
                      </div>
                    )}
                    {contest.end_at && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Ends:</span>
                        <span className="text-gray-900 font-medium">
                          {formatDate(contest.end_at)}
                        </span>
                      </div>
                    )}
                    {!contest.start_at && !contest.end_at && (
                      <div className="text-sm text-gray-600 text-center">
                        Open-ended contest
                      </div>
                    )}
                  </div>

                  {/* Action Button */}
                  <div className="text-center">
                    {isContestActive(contest) ? (
                      <Link
                        href={`/contests/${contest.id}`}
                        className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-colors"
                      >
                        View Details
                      </Link>
                    ) : (
                      <button
                        disabled
                        className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-500 bg-gray-100 cursor-not-allowed"
                      >
                        Starting Soon
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Refresh Button */}
        {contests.length > 0 && (
          <div className="text-center mt-12">
            <button
              onClick={loadActiveContests}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh Contests
            </button>
          </div>
        )}
      </div>
    </div>
  )
}