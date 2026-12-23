import { handleInternalRead } from '@/lib/internal-scan';
import { internalDeps } from '@/lib/scans';

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }): Promise<Response> {
  return handleInternalRead(req, (await ctx.params).id, internalDeps());
}
