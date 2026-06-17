import { supabase } from '../supabase'
import type { Point } from '../../types'

export type NewPoint = Omit<Point, 'id'>

export async function listPoints(gameId: string): Promise<Point[]> {
  const { data, error } = await supabase
    .from('points')
    .select('*')
    .eq('game_id', gameId)
    .order('name', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function createPoint(point: NewPoint): Promise<Point> {
  const { data, error } = await supabase.from('points').insert(point).select().single()
  if (error) throw error
  return data
}

export async function updatePoint(id: string, patch: Partial<NewPoint>): Promise<void> {
  const { error } = await supabase.from('points').update(patch).eq('id', id)
  if (error) throw error
}

export async function deletePoint(id: string): Promise<void> {
  const { error } = await supabase.from('points').delete().eq('id', id)
  if (error) throw error
}
