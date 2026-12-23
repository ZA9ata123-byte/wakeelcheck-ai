import { handleInternalCreate } from '@/lib/internal-scan';
import { internalDeps } from '@/lib/scans';

/** يطابق `PLATFORM_LIMIT_MS`: السؤال الواحد يكمل خلف الردّ. */
export const maxDuration = 120;

export function POST(req: Request): Promise<Response> {
  return handleInternalCreate(req, internalDeps());
}
