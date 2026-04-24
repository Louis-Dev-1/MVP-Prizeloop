// Barrel exports for Supabase utilities
export { createClient } from './client'
export { createClient as createServerClient } from './server'
export { updateSession } from './middleware'

// For backward compatibility - export createClient as createBrowserClient too
export { createClient as createBrowserClient } from './client'