'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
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

export default function AdminPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [contests, setContests] = useState<Contest[]>([])
  const [loadingContests, setLoadingContests] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    checkAdminAccess()
  }, [])

  const checkAdminAccess = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        router.push('/login')
        return
      }

      setUser(session.user)

      // Check if user has admin role
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single()

      if (error || !profile || profile.role !== 'admin') {
        router.push('/dashboard')
        return
      }

      setIsAdmin(true)
      loadContests()
    } catch (error) {
      console.error('Error checking admin access:', error)
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const loadContests = async () => {
    setLoadingContests(true)
    try {
      const { data, error } = await supabase
        .from('contests')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error loading contests:', error)
      } else {
        setContests(data || [])
      }
    } catch (error) {
      console.error('Error loading contests:', error)
    } finally {
      setLoadingContests(false)
    }
  }

  const updateContestStatus = async (contestId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('contests')
        .update({ status: newStatus })
        .eq('id', contestId)

      if (error) {
        console.error('Error updating contest status:', error)
        alert('Failed to update contest status')
      } else {
        // Reload contests to reflect changes
        loadContests()
        
        // Log admin action
        await supabase
          .from('admin_logs')
          .insert({
            admin_user_id: user.id,
            action_type: 'contest_status_update',
            target_type: 'contest',
            target_id: contestId,
            notes: `Changed status to ${newStatus}`
          })
      }
    } catch (error) {
      console.error('Error updating contest status:', error)
      alert('Failed to update contest status')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Checking admin access...</p>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return null // Will redirect
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white shadow rounded-lg p-6 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="mt-2 text-gray-600">Manage contests and system settings</p>
            </div>
            <Link
              href="/admin/create-contest"
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-colors"
            >
              Create New Contest
            </Link>
          </div>
        </div>

        {/* Contest Management */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Contest Management</h2>
            <button
              onClick={loadContests}
              disabled={loadingContests}
              className="text-blue-600 hover:text-blue-700 font-medium disabled:opacity-50"
            >
              {loadingContests ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {loadingContests ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Loading contests...</p>
            </div>
          ) : contests.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">No contests created yet.</p>
              <Link
                href="/admin/create-contest"
                className="mt-4 inline-block text-blue-600 hover:text-blue-700 font-medium"
              >
                Create your first contest
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contest
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Jackpot
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Schedule
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {contests.map((contest) => (
                    <tr key={contest.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {contest.title}
                          </div>
                          <div className="text-sm text-gray-500">
                            {contest.description ? 
                              (contest.description.length > 50 ? 
                                contest.description.substring(0, 50) + '...' : 
                                contest.description
                              ) : 
                              'No description'
                            }
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          contest.status === 'active' ? 'bg-green-100 text-green-800' :
                          contest.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                          contest.status === 'closed' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {contest.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${contest.jackpot_amount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div>
                          {contest.start_at ? 
                            `Start: ${new Date(contest.start_at).toLocaleDateString()}` : 
                            'No start date'
                          }
                        </div>
                        <div>
                          {contest.end_at ? 
                            `End: ${new Date(contest.end_at).toLocaleDateString()}` : 
                            'No end date'
                          }
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          {contest.status === 'draft' && (
                            <button
                              onClick={() => updateContestStatus(contest.id, 'active')}
                              className="text-green-600 hover:text-green-700"
                            >
                              Activate
                            </button>
                          )}
                          {contest.status === 'active' && (
                            <button
                              onClick={() => updateContestStatus(contest.id, 'closed')}
                              className="text-red-600 hover:text-red-700"
                            >
                              Close
                            </button>
                          )}
                          {contest.status === 'draft' && (
                            <Link
                              href={`/admin/edit-contest/${contest.id}`}
                              className="text-blue-600 hover:text-blue-700"
                            >
                              Edit
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}