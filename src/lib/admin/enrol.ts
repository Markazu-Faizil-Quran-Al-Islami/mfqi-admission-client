// Who may be enrolled now (docs/01 → step 8; docs/05 → "Status rules", D-8): a pass whose result
// is published, or an old (পুরাতন) student before the exam. Shared by the action and the profile.
export function canEnrol(row: { status: string; result_published_at: string | null; admission_type: string }): boolean {
  return (row.status === "passed" && !!row.result_published_at) || (row.admission_type === "old" && (row.status === "pending" || row.status === "exam_scheduled"));
}
