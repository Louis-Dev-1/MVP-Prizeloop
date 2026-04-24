# Supabase Database Migrations

## Migration Files
- `001_initial_schema.sql` - Core tables for MVP Milestone 1

## How to Apply Migrations

### Option 1: Supabase Dashboard (Recommended)
1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy the contents of `001_initial_schema.sql`
4. Paste into the SQL Editor
5. Click **Run**

### Option 2: Supabase CLI
```bash
# Install Supabase CLI if not installed
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Run migration
supabase db push
```

### Option 3: Direct SQL Connection
Use your preferred PostgreSQL client (pgAdmin, DBeaver, etc.) to connect to your Supabase database and run the SQL.

## Database Schema Overview

### 1. `profiles`
**Purpose**: User profiles linked to Supabase Auth
- `id`: UUID matching Supabase Auth user ID
- `email`: User email (unique)
- `display_name`: Optional display name
- `role`: User role ('user', 'admin', 'moderator')
- `created_at`/`updated_at`: Timestamps

**Why needed**: Stores user profile data beyond basic auth info

### 2. `wallet_balances`
**Purpose**: Tracks user entry balances
- `user_id`: References profiles.id
- `available_entries`: Number of available contest entries
- `created_at`/`updated_at`: Timestamps

**Why needed**: Manages user entry currency for contests

### 3. `contests`
**Purpose**: Contest information and lifecycle
- `title`: Contest title
- `description`: Optional description
- `status`: 'draft', 'active', 'closed', 'drawn'
- `jackpot_amount`: Prize amount in dollars
- `start_at`/`end_at`: Contest timing
- `created_at`/`updated_at`: Timestamps

**Why needed**: Core contest data for the platform

### 4. `contest_entries`
**Purpose**: User entries into contests
- `user_id`: References profiles.id
- `contest_id`: References contests.id
- `entries_used`: Number of entries used (default 1)
- `created_at`: Entry timestamp

**Why needed**: Tracks which users entered which contests

### 5. `admin_logs`
**Purpose**: Administrative action audit trail
- `admin_user_id`: References profiles.id
- `action_type`: Type of action performed
- `target_type`: Type of target (contest, user, etc)
- `target_id`: Target record ID
- `notes`: Optional notes
- `created_at`: Action timestamp

**Why needed**: Security and audit trail for admin actions

## Assumptions Made

1. **UUIDs for all primary keys**: Consistent with Supabase Auth
2. **One entry per user per contest**: Unique constraint on (user_id, contest_id)
3. **Entry validation in app logic**: Wallet balance checks handled in application code
4. **Admin-only contest management**: Only admins can create/modify contests
5. **Public contest viewing**: Active contests visible to all users
6. **Simple wallet system**: Basic entry tracking without transaction history (for MVP)

## Completion Check

After applying the schema, verify:

### ✅ Tables Exist
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```
Should show: `admin_logs`, `contest_entries`, `contests`, `profiles`, `wallet_balances`

### ✅ RLS Enabled
```sql
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
```
All tables should have `rowsecurity = t`

### ✅ Foreign Keys
```sql
SELECT
  tc.table_name, 
  kcu.column_name, 
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name 
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
WHERE constraint_type = 'FOREIGN KEY';
```
Should show foreign key relationships between tables

### ✅ Indexes Created
```sql
SELECT tablename, indexname, indexdef 
FROM pg_indexes 
WHERE schemaname = 'public' 
ORDER BY tablename, indexname;
```
Should show indexes for performance optimization

### ✅ Test Data (Optional)
```sql
-- Insert a test profile (adjust ID to match your auth user)
INSERT INTO profiles (id, email, role) 
VALUES ('11111111-1111-1111-1111-111111111111', 'test@example.com', 'admin');

-- Insert a test wallet
INSERT INTO wallet_balances (user_id, available_entries) 
VALUES ('11111111-1111-1111-1111-111111111111', 10);

-- Insert a test contest
INSERT INTO contests (title, status, jackpot_amount) 
VALUES ('Test Contest', 'active', 100.00);
```

## Next Steps

1. **Set up environment variables** in `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

2. **Test the connection** by visiting `/test-supabase`

3. **Create TypeScript types** for the database schema (optional but recommended)

4. **Implement application logic** using the Supabase client utilities in `lib/supabase/`