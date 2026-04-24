import { createClient as createServerClient } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/client'

export default async function TestSupabasePage() {
  // Server-side usage example
  const supabaseServer = await createServerClient()
  const { data: serverData } = await supabaseServer.from('test_table').select('*').limit(1)

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Supabase Integration Test</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Server-side test */}
        <div className="p-6 border border-gray-200 rounded-lg">
          <h2 className="text-xl font-semibold mb-4">Server-side Client</h2>
          <p className="text-gray-600 mb-4">
            This client runs on the server and has access to cookies for session management.
          </p>
          <div className="bg-gray-50 p-4 rounded">
            <code className="text-sm">
              import {'{'} createServerClient {'}'} from &apos;@/lib/supabase/server&apos;
            </code>
          </div>
          <div className="mt-4">
            <p className="text-sm text-gray-500">Test query result:</p>
            <pre className="text-xs bg-gray-900 text-gray-100 p-3 rounded mt-2">
              {JSON.stringify(serverData, null, 2)}
            </pre>
          </div>
        </div>

        {/* Client-side test */}
        <div className="p-6 border border-gray-200 rounded-lg">
          <h2 className="text-xl font-semibold mb-4">Browser Client</h2>
          <p className="text-gray-600 mb-4">
            This client runs in the browser and is used for client-side operations.
          </p>
          <div className="bg-gray-50 p-4 rounded">
            <code className="text-sm">
              import {'{'} createClient {'}'} from &apos;@/lib/supabase/client&apos;
            </code>
          </div>
          <div className="mt-4">
            <p className="text-sm text-gray-500">Usage example:</p>
            <pre className="text-xs bg-gray-900 text-gray-100 p-3 rounded mt-2">
{`const supabase = createClient()

// Example query
const { data, error } = await supabase
  .from('users')
  .select('*')
  .eq('id', userId)`}
            </pre>
          </div>
        </div>
      </div>

      {/* Environment variables */}
      <div className="mt-8 p-6 border border-blue-200 bg-blue-50 rounded-lg">
        <h2 className="text-xl font-semibold mb-4">Required Environment Variables</h2>
        <div className="space-y-3">
          <div>
            <code className="text-sm font-mono bg-white px-2 py-1 rounded border">
              NEXT_PUBLIC_SUPABASE_URL
            </code>
            <p className="text-sm text-gray-600 mt-1">Your Supabase project URL</p>
          </div>
          <div>
            <code className="text-sm font-mono bg-white px-2 py-1 rounded border">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </code>
            <p className="text-sm text-gray-600 mt-1">Your Supabase anon key (frontend-safe)</p>
          </div>
        </div>
        <p className="text-sm text-gray-500 mt-4">
          Copy <code className="text-xs">.env.example</code> to <code className="text-xs">.env.local</code> and fill in your values.
        </p>
      </div>
    </div>
  )
}