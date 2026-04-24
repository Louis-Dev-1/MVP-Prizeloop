-- PrizeLoop MVP Milestone 1 - Fix RLS Policies
-- Created: $(date)
-- Description: Correct Row Level Security policies based on requirements

-- ============================================================================
-- 1. profiles - Fix RLS policies
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;

-- Recreate policies with proper requirements:
-- 1. A user can read only their own profile
-- 2. A user can update only their own profile
-- 3. A user cannot read or update other users' profiles
-- 4. Insert behavior should remain compatible with automatic profile creation

-- Policy 1: Users can read only their own profile
CREATE POLICY "users_read_own_profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Policy 2: Users can update only their own profile
CREATE POLICY "users_update_own_profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Policy 3: Allow profile creation (for Supabase Auth triggers)
-- This allows INSERT without checking auth.uid() since profiles
-- are typically created by Supabase Auth triggers
CREATE POLICY "allow_profile_creation" ON profiles
  FOR INSERT WITH CHECK (true);

-- Policy 4: Admins can read all profiles (for admin panel)
CREATE POLICY "admins_read_all_profiles" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p 
      WHERE p.id = auth.uid() AND p.role IN ('admin', 'moderator')
    )
  );

-- ============================================================================
-- 2. wallet_balances - Fix RLS policies
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own wallet" ON wallet_balances;
DROP POLICY IF EXISTS "No direct wallet modifications" ON wallet_balances;
DROP POLICY IF EXISTS "Admins can view all wallets" ON wallet_balances;

-- Recreate policies with proper requirements:
-- 1. A user can read only their own wallet balance
-- 2. A user must NOT be allowed to directly insert, update, or delete their wallet balance from the frontend
-- 3. Only backend/service-role logic should manage balance changes later

-- Policy 1: Users can read only their own wallet
CREATE POLICY "users_read_own_wallet" ON wallet_balances
  FOR SELECT USING (auth.uid() = user_id);

-- Policy 2: Block all modifications from frontend
-- This prevents INSERT, UPDATE, DELETE from frontend
-- Backend/service-role will manage wallet changes via service role key
CREATE POLICY "block_frontend_wallet_modifications" ON wallet_balances
  FOR ALL USING (false);

-- Policy 3: Admins can read all wallets
CREATE POLICY "admins_read_all_wallets" ON wallet_balances
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p 
      WHERE p.id = auth.uid() AND p.role IN ('admin', 'moderator')
    )
  );

-- ============================================================================
-- 3. contests - Fix RLS policies
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Everyone can view active contests" ON contests;
DROP POLICY IF EXISTS "Users can view closed/drawn contests" ON contests;
DROP POLICY IF EXISTS "Admins can view all contests" ON contests;
DROP POLICY IF EXISTS "Only admins can modify contests" ON contests;

-- Recreate policies with proper requirements:
-- 1. Active contests should be publicly readable if appropriate for MVP
-- 2. Normal users must NOT be able to create, update, or delete contests
-- 3. Admin write access can be prepared for later, but do not overcomplicate it

-- Policy 1: Public can view active contests
CREATE POLICY "public_view_active_contests" ON contests
  FOR SELECT USING (status = 'active');

-- Policy 2: Authenticated users can view closed/drawn contests
CREATE POLICY "users_view_closed_contests" ON contests
  FOR SELECT USING (
    auth.uid() IS NOT NULL AND status IN ('closed', 'drawn')
  );

-- Policy 3: Admins can view all contests
CREATE POLICY "admins_view_all_contests" ON contests
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p 
      WHERE p.id = auth.uid() AND p.role IN ('admin', 'moderator')
    )
  );

-- Policy 4: Only admins can modify contests
-- Using FOR ALL to block all modifications for non-admins
CREATE POLICY "admins_modify_contests" ON contests
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p 
      WHERE p.id = auth.uid() AND p.role IN ('admin', 'moderator')
    )
  );

-- ============================================================================
-- 4. contest_entries - Fix RLS policies
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own entries" ON contest_entries;
DROP POLICY IF EXISTS "Users can create entries" ON contest_entries;
DROP POLICY IF EXISTS "Admins can view all entries" ON contest_entries;

-- Recreate policies with proper requirements:
-- 1. A user can read only their own contest entries
-- 2. A user must NOT be able to directly create fake entries freely from the frontend unless explicitly intended
-- 3. Keep future backend-controlled contest entry creation in mind

-- Policy 1: Users can read only their own entries
CREATE POLICY "users_read_own_entries" ON contest_entries
  FOR SELECT USING (auth.uid() = user_id);

-- Policy 2: Block all modifications from frontend
-- This prevents users from creating fake entries
-- Entry creation will be handled by backend logic with wallet validation
CREATE POLICY "block_frontend_entry_creation" ON contest_entries
  FOR ALL USING (false);

-- Policy 3: Admins can read all entries
CREATE POLICY "admins_read_all_entries" ON contest_entries
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p 
      WHERE p.id = auth.uid() AND p.role IN ('admin', 'moderator')
    )
  );

-- ============================================================================
-- 5. admin_logs - Fix RLS policies
-- ============================================================================

-- Drop existing policy
DROP POLICY IF EXISTS "Only admins can view admin logs" ON admin_logs;

-- Recreate policy with proper requirements:
-- 1. Only admins/backend should access this table
-- 2. Normal users must have no access

-- Policy: Only admins can access admin logs
CREATE POLICY "admins_access_admin_logs" ON admin_logs
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p 
      WHERE p.id = auth.uid() AND p.role IN ('admin', 'moderator')
    )
  );

-- ============================================================================
-- Summary of RLS Policies Applied
-- ============================================================================

COMMENT ON TABLE profiles IS 'RLS: Users read/update own, admins read all, allow creation';
COMMENT ON TABLE wallet_balances IS 'RLS: Users read own, no frontend modifications, admins read all';
COMMENT ON TABLE contests IS 'RLS: Public view active, users view closed, admins modify all';
COMMENT ON TABLE contest_entries IS 'RLS: Users read own, no frontend modifications, admins read all';
COMMENT ON TABLE admin_logs IS 'RLS: Admins only access';