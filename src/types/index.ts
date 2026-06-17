// Gedeelde types voor het hele spel.
// Komen overeen met de tabellen in supabase/schema.sql.

export type GameStatus = 'lobby' | 'active' | 'finished'
export type TaskType = 'photo' | 'video' | 'question'
export type SubmissionStatus = 'pending' | 'approved' | 'rejected'

export interface Game {
  id: string
  name: string
  code: string
  status: GameStatus
  created_at: string
}

export interface Team {
  id: string
  game_id: string
  name: string
  score: number
  last_lat: number | null
  last_lng: number | null
  last_seen: string | null
  created_at: string
}

export interface Point {
  id: string
  game_id: string
  name: string
  lat: number
  lng: number
  radius_m: number
  task_type: TaskType
  task_prompt: string
  correct_answer: string | null
  points: number
}

export interface Submission {
  id: string
  team_id: string
  point_id: string
  type: TaskType
  text_answer: string | null
  media_url: string | null
  status: SubmissionStatus
  awarded_points: number
  created_at: string
}

// Handige afgeleide types voor de UI.
export interface SubmissionWithRefs extends Submission {
  team?: Pick<Team, 'id' | 'name'>
  point?: Pick<Point, 'id' | 'name' | 'task_prompt' | 'points' | 'correct_answer'>
}

export interface LatLng {
  lat: number
  lng: number
}
