-- PrizeLoop MVP Milestone 1 - Initial Schema
-- Created: $(date)
-- Description: Core tables for user profiles, contests, entries, and admin logs

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. profiles - User profiles linked to Supabase Auth
-- ============================================================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  display_name TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin', 'moderator')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can read their own profile
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p2 
      WHERE p2.id = auth.uid() AND p2.role IN ('admin', 'moderator')
    )
  );

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at 
  BEFORE UPDATE ON profiles 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- 2. wallet_balances - User wallet for contest entries
-- ============================================================================
CREATE TABLE wallet_balances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  available_entries INTEGER NOT NULL DEFAULT 0 CHECK (available_entries >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

ALTER TABLE wallet_balances ENABLE ROW LEVEL SECURITY;

-- Users can view their own wallet
CREATE POLICY "Users can view own wallet" ON wallet_balances
  FOR SELECT USING (auth.uid() = user_id);

-- Users cannot modify their wallet directly (only via transactions)
CREATE POLICY "No direct wallet modifications" ON wallet_balances
  FOR ALL USING (false);

-- Admins can view all wallets
CREATE POLICY "Admins can view all wallets" ON wallet_balances
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p 
      WHERE p.id = auth.uid() AND p.role IN ('admin', 'moderator')
    )
  );

CREATE TRIGGER update_wallet_balances_updated_at 
  BEFORE UPDATE ON wallet_balances 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- 3. contests - Contest information
-- ============================================================================
CREATE TABLE contests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'draft' 
    CHECK (status IN ('draft', 'active', 'closed', 'drawn')),
  jackpot_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (jackpot_amount >= 0),
  start_at TIMESTAMP WITH TIME ZONE,
  end_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE contests ENABLE ROW LEVEL SECURITY;

-- Everyone can view active contests
CREATE POLICY "Everyone can view active contests" ON contests
  FOR SELECT USING (status = 'active');

-- Users can view closed and drawn contests
CREATE POLICY "Users can view closed/drawn contests" ON contests
  FOR SELECT USING (status IN ('closed', 'drawn'));

-- Admins can view all contests
CREATE POLICY "Admins can view all contests" ON contests
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p 
      WHERE p.id = auth.uid() AND p.role IN ('admin', 'moderator')
    )
  );

-- Only admins can create/modify contests
CREATE POLICY "Only admins can modify contests" ON contests
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p 
      WHERE p.id = auth.uid() AND p.role IN ('admin', 'moderator')
    )
  );

CREATE TRIGGER update_contests_updated_at 
  BEFORE UPDATE ON contests 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- 4. contest_entries - User entries into contests
-- ============================================================================
CREATE TABLE contest_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  contest_id UUID NOT NULL REFERENCES contests(id) ON DELETE CASCADE,
  entries_used INTEGER NOT NULL DEFAULT 1 CHECK (entries_used > 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, contest_id) -- One entry per user per contest
);

ALTER TABLE contest_entries ENABLE ROW LEVEL SECURITY;

-- Users can view their own entries
CREATE POLICY "Users can view own entries" ON contest_entries
  FOR SELECT USING (auth.uid() = user_id);

-- Users can create entries (with proper wallet validation in app logic)
CREATE POLICY "Users can create entries" ON contest_entries
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Admins can view all entries
CREATE POLICY "Admins can view all entries" ON contest_entries
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p 
      WHERE p.id = auth.uid() AND p.role IN ('admin', 'moderator')
    )
  );

-- ============================================================================
-- 5. admin_logs - Administrative action logs
-- ============================================================================
CREATE TABLE admin_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  target_type TEXT,
  target_id UUID,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;

-- Only admins can view admin logs
CREATE POLICY "Only admins can view admin logs" ON admin_logs
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p 
      WHERE p.id = auth.uid() AND p.role IN ('admin', 'moderator')
    )
  );

-- ============================================================================
-- Indexes for performance
-- ============================================================================
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_wallet_balances_user_id ON wallet_balances(user_id);
CREATE INDEX idx_contests_status ON contests(status);
CREATE INDEX idx_contests_start_end ON contests(start_at, end_at);
CREATE INDEX idx_contest_entries_user_id ON contest_entries(user_id);
CREATE INDEX idx_contest_entries_contest_id ON contest_entries(contest_id);
CREATE INDEX idx_contest_entries_user_contest ON contest_entries(user_id, contest_id);
CREATE INDEX idx_admin_logs_admin_user_id ON admin_logs(admin_user_id);
CREATE INDEX idx_admin_logs_created_at ON admin_logs(created_at DESC);

-- ============================================================================
-- Comments for documentation
-- ============================================================================
COMMENT ON TABLE profiles IS 'User profiles linked to Supabase Auth users';
COMMENT ON COLUMN profiles.role IS 'User role: user, admin, or moderator';

COMMENT ON TABLE wallet_balances IS 'User wallet balances for contest entries';
COMMENT ON COLUMN wallet_balances.available_entries IS 'Number of available contest entries';

COMMENT ON TABLE contests IS 'Contest information and status';
COMMENT ON COLUMN contests.status IS 'Contest lifecycle: draft, active, closed, drawn';
COMMENT ON COLUMN contests.jackpot_amount IS 'Prize amount in dollars';

COMMENT ON TABLE contest_entries IS 'User entries into contests';
COMMENT ON COLUMN contest_entries.entries_used IS 'Number of entries used for this contest';

COMMENT ON TABLE admin_logs IS 'Administrative action audit log';
COMMENT ON COLUMN admin_logs.action_type IS 'Type of admin action performed';
COMMENT ON COLUMN admin_logs.target_type IS 'Type of target (contest, user, etc)';