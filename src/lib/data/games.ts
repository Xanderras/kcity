import { supabase } from '../supabase'
import type { Game, GameStatus } from '../../types'

/** Zoekt een spel op basis van de (case-insensitive) spelcode. */
export async function findGameByCode(code: string): Promise<Game | null> {
  const { data, error } = await supabase
    .from('games')
    .select('*')
    .ilike('code', code.trim())
    .maybeSingle()
  if (error) throw error
  return data
}

export async function listGames(): Promise<Game[]> {
  const { data, error } = await supabase
    .from('games')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function createGame(name: string, code: string): Promise<Game> {
  const { data, error } = await supabase
    .from('games')
    .insert({ name, code: code.trim().toUpperCase() })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateGameStatus(id: string, status: GameStatus): Promise<void> {
  const { error } = await supabase.from('games').update({ status }).eq('id', id)
  if (error) throw error
}
