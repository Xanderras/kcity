import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
// Publishable key (sb_publishable_...) — veilig in de browser met RLS aan.
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !publishableKey) {
  // Geen harde crash: zo blijft de UI laden en kan je de melding zien.
  console.warn(
    '[Kazou] VITE_SUPABASE_URL of VITE_SUPABASE_PUBLISHABLE_KEY ontbreekt. ' +
      'Kopieer .env.example naar .env en vul je Supabase-gegevens in.',
  )
}

export const supabase = createClient(url ?? '', publishableKey ?? '', {
  realtime: { params: { eventsPerSecond: 5 } },
})

export const isSupabaseConfigured = Boolean(url && publishableKey)

// Naam van de storage-bucket voor foto/video-inzendingen.
export const SUBMISSIONS_BUCKET = 'submissions'
