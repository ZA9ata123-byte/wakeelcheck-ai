import { handleInternalReview } from '@/lib/internal-scan';
import { internalDeps } from '@/lib/scans';

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }): Promise<Response> {
  return handleInternalReview(req, (await ctx.params).id, internalDeps());
}
