import { supabase } from '../supabase'
import type { LatLng, Team } from '../../types'
import { findGameByCode } from './games'

export interface JoinResult {
  team: Team
  gameName: string
}

/**
 * Laat een team toetreden tot een spel via spelcode + teamnaam.
 * Bestaat het team al (zelfde naam in dat spel), dan loggen we gewoon opnieuw in.
 */
export async function joinGame(code: string, teamName: string): Promise<JoinResult> {
  const game = await findGameByCode(code)
  if (!game) throw new Error('Geen spel gevonden met deze code.')

  const name = teamName.trim()
  if (!name) throw new Error('Geef een teamnaam op.')

  // Bestaat het team al?
  const { data: existing, error: findErr } = await supabase
    .from('teams')
    .select('*')
    .eq('game_id', game.id)
    .ilike('name', name)
    .maybeSingle()
  if (findErr) throw findErr
  if (existing) return { team: existing, gameName: game.name }

  const { data, error } = await supabase
    .from('teams')
    .insert({ game_id: game.id, name })
    .select()
    .single()
  if (error) throw error
  return { team: data, gameName: game.name }
}

export async function getTeam(id: string): Promise<Team | null> {
  const { data, error } = await supabase.from('teams').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data
}

export async function listTeams(gameId: string): Promise<Team[]> {
  const { data, error } = await supabase
    .from('teams')
    .select('*')
    .eq('game_id', gameId)
    .order('score', { ascending: false })
  if (error) throw error
  return data ?? []
}

/** Werkt de laatst bekende positie van een team bij (voor live tracking). */
export async function updateTeamPosition(teamId: string, pos: LatLng): Promise<void> {
  const { error } = await supabase
    .from('teams')
    .update({ last_lat: pos.lat, last_lng: pos.lng, last_seen: new Date().toISOString() })
    .eq('id', teamId)
  if (error) throw error
}
