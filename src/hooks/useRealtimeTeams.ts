import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { listTeams } from '../lib/data'
import type { Team } from '../types'

/**
 * Houdt de teams van een spel live bij voor de admin: laadt ze initieel en
 * abonneert op realtime wijzigingen (positie + score) van de teams-tabel.
 */
export function useRealtimeTeams(gameId: string | null): Team[] {
  const [teams, setTeams] = useState<Team[]>([])

  useEffect(() => {
    if (!gameId) {
      setTeams([])
      return
    }

    let active = true
    listTeams(gameId)
      .then((t) => {
        if (active) setTeams(t)
      })
      .catch((e) => console.error('[Kazou] teams laden mislukt', e))

    const channel = supabase
      .channel(`teams:${gameId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'teams', filter: `game_id=eq.${gameId}` },
        (payload) => {
          setTeams((prev) => {
            if (payload.eventType === 'DELETE') {
              return prev.filter((t) => t.id !== (payload.old as Team).id)
            }
            const row = payload.new as Team
            const idx = prev.findIndex((t) => t.id === row.id)
            const next = idx >= 0 ? prev.map((t) => (t.id === row.id ? row : t)) : [...prev, row]
            return next.sort((a, b) => b.score - a.score)
          })
        },
      )
      .subscribe()

    return () => {
      active = false
      supabase.removeChannel(channel)
    }
  }, [gameId])

  return teams
}
