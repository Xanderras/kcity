import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate, useOutletContext } from 'react-router-dom'
import { createGame, listGames, updateGameStatus } from '../../lib/data'
import { isAdmin, logoutAdmin } from '../../lib/adminAuth'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import type { Game, GameStatus } from '../../types'

const GAME_KEY = 'kazou.admin.gameId'

export interface AdminContext {
  game: Game
  refreshGames: () => void
}

export function useAdminGame(): AdminContext {
  return useOutletContext<AdminContext>()
}

const STATUS_LABEL: Record<GameStatus, string> = {
  lobby: 'Lobby',
  active: 'Actief',
  finished: 'Afgelopen',
}

export default function AdminLayout() {
  const navigate = useNavigate()
  const [games, setGames] = useState<Game[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(
    () => localStorage.getItem(GAME_KEY),
  )
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')
  const [newCode, setNewCode] = useState('')

  useEffect(() => {
    if (!isAdmin()) navigate('/admin/login', { replace: true })
  }, [navigate])

  function refreshGames() {
    listGames()
      .then((g) => {
        setGames(g)
        setSelectedId((cur) => cur ?? g[0]?.id ?? null)
      })
      .catch((e) => console.error('[Kazou] games laden mislukt', e))
      .finally(() => setLoading(false))
  }

  useEffect(refreshGames, [])

  useEffect(() => {
    if (selectedId) localStorage.setItem(GAME_KEY, selectedId)
  }, [selectedId])

  const game = games.find((g) => g.id === selectedId) ?? null

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    try {
      const g = await createGame(newName, newCode)
      setNewName('')
      setNewCode('')
      setCreating(false)
      setGames((prev) => [g, ...prev])
      setSelectedId(g.id)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Aanmaken mislukt')
    }
  }

  async function cycleStatus() {
    if (!game) return
    const order: GameStatus[] = ['lobby', 'active', 'finished']
    const next = order[(order.indexOf(game.status) + 1) % order.length]
    await updateGameStatus(game.id, next)
    refreshGames()
  }

  const tabs = [
    { to: 'dashboard', label: '📍 Teams' },
    { to: 'punten', label: '🗺️ Punten' },
    { to: 'beoordelen', label: '✅ Beoordelen' },
  ]

  return (
    <div className="flex h-full flex-col bg-gray-100">
      <header className="z-[600] border-b bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-lg font-bold text-gray-900">🛠️ Kazou Beheer</h1>
          <div className="flex items-center gap-2">
            {!loading && games.length > 0 && (
              <select
                value={selectedId ?? ''}
                onChange={(e) => setSelectedId(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
              >
                {games.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.code})
                  </option>
                ))}
              </select>
            )}
            <Button variant="secondary" onClick={() => setCreating((c) => !c)} className="!px-3 !py-1.5 !text-sm">
              + Spel
            </Button>
            <button
              onClick={() => {
                logoutAdmin()
                navigate('/admin/login', { replace: true })
              }}
              className="text-sm text-gray-400 hover:text-gray-600"
            >
              Uitloggen
            </button>
          </div>
        </div>

        {creating && (
          <form onSubmit={handleCreate} className="mt-3 flex flex-wrap items-end gap-2">
            <div>
              <label className="block text-xs font-semibold text-gray-600">Spelnaam</label>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
                placeholder="Stadsspel Gent"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600">Spelcode</label>
              <input
                value={newCode}
                onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                className="w-28 rounded-lg border border-gray-300 px-3 py-1.5 text-sm uppercase tracking-widest"
                placeholder="GENT01"
                required
              />
            </div>
            <Button type="submit" className="!px-3 !py-1.5 !text-sm">
              Aanmaken
            </Button>
          </form>
        )}

        {game && (
          <div className="mt-3 flex items-center gap-2 border-t pt-3">
            <nav className="flex flex-1 gap-1">
              {tabs.map((t) => (
                <NavLink
                  key={t.to}
                  to={t.to}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-1.5 text-sm font-semibold ${
                      isActive ? 'bg-brand text-white' : 'text-gray-600 hover:bg-gray-100'
                    }`
                  }
                >
                  {t.label}
                </NavLink>
              ))}
            </nav>
            <button onClick={cycleStatus} title="Klik om status te wijzigen">
              <Badge tone={game.status === 'active' ? 'green' : game.status === 'finished' ? 'red' : 'amber'}>
                {STATUS_LABEL[game.status]}
              </Badge>
            </button>
          </div>
        )}
      </header>

      <main className="relative flex-1 overflow-hidden">
        {loading ? (
          <p className="p-6 text-center text-gray-500">Laden…</p>
        ) : !game ? (
          <p className="p-6 text-center text-gray-500">
            Nog geen spel. Maak er één aan met “+ Spel”.
          </p>
        ) : (
          <Outlet context={{ game, refreshGames } satisfies AdminContext} />
        )}
      </main>
    </div>
  )
}
