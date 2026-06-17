import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import { joinGame } from '../lib/data'
import { isSupabaseConfigured } from '../lib/supabase'
import { loadSession, saveSession } from '../lib/session'

export default function JoinPage() {
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [teamName, setTeamName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Al ingelogd? Ga direct naar het spel.
  useEffect(() => {
    if (loadSession()) navigate('/spel', { replace: true })
  }, [navigate])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const { team, gameName } = await joinGame(code, teamName)
      saveSession(team, gameName)
      navigate('/spel', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Er ging iets mis.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-full flex-col bg-gradient-to-b from-brand to-brand-dark px-6 py-10 text-white">
      <div className="flex flex-1 flex-col justify-center">
        <div className="mb-8 text-center">
          <div className="mb-2 text-5xl">🗺️</div>
          <h1 className="text-3xl font-extrabold tracking-tight">Kazou Stadspel</h1>
          <p className="mt-2 text-white/80">Doe mee met je team en verover de stad!</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mx-auto w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 text-gray-900 shadow-xl"
        >
          {!isSupabaseConfigured && (
            <p className="rounded-lg bg-amber-100 p-3 text-sm text-amber-800">
              ⚠️ Supabase is nog niet ingesteld. Vul <code>.env</code> in (zie README).
            </p>
          )}

          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">Spelcode</label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="bv. DEMO"
              autoCapitalize="characters"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-lg tracking-widest focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">Teamnaam</label>
            <input
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="bv. De Snelle Vossen"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-lg focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
              required
            />
          </div>

          {error && <p className="text-sm font-medium text-red-600">{error}</p>}

          <Button type="submit" block disabled={loading}>
            {loading ? 'Bezig…' : 'Start het spel'}
          </Button>
        </form>
      </div>

      <Link to="/admin/login" className="mt-6 text-center text-sm text-white/70 hover:text-white">
        Beheerder? Log hier in →
      </Link>
    </div>
  )
}
