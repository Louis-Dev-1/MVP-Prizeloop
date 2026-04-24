


# lib/

This directory contains shared utilities, helpers, and configuration files.

## Current Structure:
- `supabase/` - Supabase client utilities
  - `client.ts` - Browser/client-side Supabase client
  - `server.ts` - Server-side Supabase client with cookie handling
  - `middleware.ts` - Next.js middleware for session management
  - `index.ts` - Barrel exports for easy imports

## Planned Structure:
- `api/` - API client configuration and utilities
- `utils/` - Shared utility functions
- `constants/` - Application constants and configuration
- `types/` - TypeScript type definitions
- `validation/` - Data validation schemas (Zod, etc.)

## Supabase Usage Examples:

### Browser/Client-side Usage:
```typescript
import { createBrowserClient } from '@/lib/supabase'

const supabase = createBrowserClient()

// Query example
const { data, error } = await supabase
  .from('users')
  .select('*')
  .eq('id', userId)
```

### Server-side Usage:
```typescript
import { createServerClient } from '@/lib/supabase'

const supabase = createServerClient()

// Server component query
const { data } = await supabase
  .from('profiles')
  .select('*')
  .eq('user_id', userId)
```

## Environment Variables Required:
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon key (frontend-safe)

**NEVER** expose service role keys to the frontend.