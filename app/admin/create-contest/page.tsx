'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function CreateContestPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'draft' as 'draft' | 'active' | 'closed',
    jackpot_amount: '',
    start_at: '',
    end_at: ''
  })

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
    } catch (error) {
      console.error('Error checking admin access:', error)
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const validateForm = () => {
    if (!formData.title.trim()) {
      setError('Title is required')
      return false
    }

    if (!formData.jackpot_amount || isNaN(Number(formData.jackpot_amount)) || Number(formData.jackpot_amount) < 0) {
      setError('Jackpot amount must be a valid positive number')
      return false
    }

    if (formData.start_at && formData.end_at) {
      const startDate = new Date(formData.start_at)
      const endDate = new Date(formData.end_at)
      
      if (endDate <= startDate) {
        setError('End date must be after start date')
        return false
      }
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!validateForm()) {
      return
    }

    setSubmitting(true)

    try {
      // Prepare contest data
      const contestData = {
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        status: formData.status,
        jackpot_amount: Number(formData.jackpot_amount),
        start_at: formData.start_at || null,
        end_at: formData.end_at || null
      }

      const { data, error } = await supabase
        .from('contests')
        .insert(contestData)
        .select()
        .single()

      if (error) {
        console.error('Error creating contest:', error)
        setError('Failed to create contest. Please try again.')
      } else {
        // Log admin action
        await supabase
          .from('admin_logs')
          .insert({
            admin_user_id: user.id,
            action_type: 'contest_create',
            target_type: 'contest',
            target_id: data.id,
            notes: 
                    <p className="text-sm text-green-700 mt-1">Redirecting to admin dashboard...</p>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end space-x-4">
              <Link
                href="/admin"
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 font-medium"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-md font-medium hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Creating Contest...' : 'Create Contest'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}