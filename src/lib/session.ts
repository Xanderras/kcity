// Bewaart de spelsessie van het team lokaal (geen accounts nodig).
import type { Team } from '../types'

const KEY = 'kazou.session'

export interface Session {
  teamId: string
  gameId: string
  teamName: string
  gameName: string
}

export function saveSession(team: Team, gameName: string): Session {
  const session: Session = {
    teamId: team.id,
    gameId: team.game_id,
    teamName: team.name,
    gameName,
  }
  localStorage.setItem(KEY, JSON.stringify(session))
  return session
}

export function loadSession(): Session | null {
  const raw = localStorage.getItem(KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as Session
  } catch {
    return null
  }
}

export function clearSession(): void {
  localStorage.removeItem(KEY)
}
