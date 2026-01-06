export interface UserInsight {
  id: number;
  user_id: number;
  insight_type: string;
  note_number: number | null;
  related_note: number | null;
  confidence: number;
  detail_text: string;
  created_at: number;
}
