import { after } from 'next/server';
import { tokenKey } from '@/lib/salla';
import { handleSallaScan } from '@/lib/salla-embed';
import { sallaStores, startScan, store } from '@/lib/scans';

/** يطابق `/api/scan`: الفحص يكمل خلف الردّ، والدالة حيّة حتى يُخزَّن. */
export const maxDuration = 120;

/** فحصٌ من داخل لوحة سلة. المنطق في `lib/salla-embed.ts`. */
export function POST(req: Request): Promise<Response> {
  return handleSallaScan(req, {
    key: tokenKey(process.env['SALLA_TOKEN_KEY']),
    book: sallaStores,
    store,
    start: startScan,
    schedule: (task) => after(task),
    env: (name) => process.env[name],
    now: () => new Date(),
  });
}
