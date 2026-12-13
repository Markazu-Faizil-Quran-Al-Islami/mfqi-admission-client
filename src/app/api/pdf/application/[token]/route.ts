// ভর্তি আবেদনপত্র by the application's access token (docs/04-ARCHITECTURE.md → "PDFs").
import { renderApplicationPdf } from "@/lib/pdf/application";
import { pdfResponse } from "@/lib/pdf/response";

export async function GET(_request: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  return pdfResponse(token, (a) => `${a.reg_no}.pdf`, renderApplicationPdf);
}
