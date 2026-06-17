import { supabase, SUBMISSIONS_BUCKET } from '../supabase'
import type { Submission, SubmissionStatus, SubmissionWithRefs, TaskType } from '../../types'

export interface CreateSubmissionInput {
  teamId: string
  pointId: string
  type: TaskType
  textAnswer?: string | null
  mediaFile?: File | null
}

/** Upload een foto/video naar storage en geef de publieke URL terug. */
async function uploadMedia(teamId: string, pointId: string, file: File): Promise<string> {
  const ext = file.name.split('.').pop() || 'bin'
  // Geen Date.now()/random nodig: team+punt is uniek; cache-buster via upsert.
  const path = `${teamId}/${pointId}.${ext}`
  const { error } = await supabase.storage
    .from(SUBMISSIONS_BUCKET)
    .upload(path, file, { upsert: true, contentType: file.type })
  if (error) throw error
  const { data } = supabase.storage.from(SUBMISSIONS_BUCKET).getPublicUrl(path)
  return data.publicUrl
}

/** Maakt (of vervangt) een inzending voor een team op een punt. */
export async function createSubmission(input: CreateSubmissionInput): Promise<Submission> {
  let mediaUrl: string | null = null
  if (input.mediaFile) {
    mediaUrl = await uploadMedia(input.teamId, input.pointId, input.mediaFile)
  }

  const { data, error } = await supabase
    .from('submissions')
    .upsert(
      {
        team_id: input.teamId,
        point_id: input.pointId,
        type: input.type,
        text_answer: input.textAnswer ?? null,
        media_url: mediaUrl,
        status: 'pending',
        awarded_points: 0,
      },
      { onConflict: 'team_id,point_id' },
    )
    .select()
    .single()
  if (error) throw error
  return data
}

/** Inzendingen van één team (om in de speler-UI te tonen wat al ingediend is). */
export async function listTeamSubmissions(teamId: string): Promise<Submission[]> {
  const { data, error } = await supabase.from('submissions').select('*').eq('team_id', teamId)
  if (error) throw error
  return data ?? []
}

/** Alle inzendingen van een spel, met team- en punt-info, voor de beoordelingspagina. */
export async function listGameSubmissions(gameId: string): Promise<SubmissionWithRefs[]> {
  const { data, error } = await supabase
    .from('submissions')
    .select(
      'id, team_id, point_id, type, text_answer, media_url, status, awarded_points, created_at, ' +
        'team:teams!inner(id, name, game_id), ' +
        'point:points!inner(id, name, task_prompt, points, correct_answer)',
    )
    .eq('team.game_id', gameId)
    .order('created_at', { ascending: true })
  if (error) throw error
  // Supabase geeft relaties als array terug bij sommige clients; normaliseren.
  return (data ?? []).map((row: any) => ({
    ...row,
    team: Array.isArray(row.team) ? row.team[0] : row.team,
    point: Array.isArray(row.point) ? row.point[0] : row.point,
  })) as SubmissionWithRefs[]
}

/**
 * Beoordeelt een inzending: keurt goed (met punten) of af.
 * Past de teamscore aan op basis van het verschil met eerder toegekende punten.
 */
export async function gradeSubmission(
  submission: SubmissionWithRefs,
  status: Exclude<SubmissionStatus, 'pending'>,
  points: number,
): Promise<void> {
  const awarded = status === 'approved' ? points : 0

  const { error } = await supabase
    .from('submissions')
    .update({ status, awarded_points: awarded })
    .eq('id', submission.id)
  if (error) throw error

  // Teamscore herberekenen op basis van het verschil t.o.v. de vorige toekenning.
  const delta = awarded - submission.awarded_points
  if (delta !== 0) {
    const { data: team, error: teamErr } = await supabase
      .from('teams')
      .select('score')
      .eq('id', submission.team_id)
      .single()
    if (teamErr) throw teamErr
    const { error: updErr } = await supabase
      .from('teams')
      .update({ score: (team?.score ?? 0) + delta })
      .eq('id', submission.team_id)
    if (updErr) throw updErr
  }
}
