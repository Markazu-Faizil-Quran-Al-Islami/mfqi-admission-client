// ভর্তি পরীক্ষার ফলাফল পত্র by the application's access token (docs/04-ARCHITECTURE.md → "PDFs").
// Refused until the result is published (result_published_at). The staff-session exception
// ("unless the request carries a staff session") comes with requireStaff in Phase 5.
import { renderResultPdf } from "@/lib/pdf/result";
import { pdfResponse } from "@/lib/pdf/response";

export async function GET(_request: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  return pdfResponse(token, (a) => `${a.reg_no}-result.pdf`, renderResultPdf, (a) =>
    Boolean(a.result_published_at) && ["passed", "failed", "admitted"].includes(a.status),
  );
}
