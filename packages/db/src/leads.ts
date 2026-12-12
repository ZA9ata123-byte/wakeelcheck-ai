/**
 * من ترك بريده ليكمل الفحص.
 *
 * الفحص الأوّل مجاني بلا شيء. الثاني يطلب بريداً — لأن متجراً فحص نفسه
 * مرّتين في 12 ديسمبر 2026، وثلاثة فحوصٍ ليلية عادت فارغة، ولم تكن هناك
 * طريقة للوصول إلى أيٍّ منهم.
 *
 * ## بيانات شخصية: البريد وحده
 *
 * لا اسم ولا عنوان IP. والبريد لا يُكتب في سجلّ ولا في ردّ، ولا يُرسل إلى
 * طرفٍ ثالث. يُستعمل للتواصل مع صاحبه عن متجره فقط — كما تقول صفحة الخصوصية.
 */

import type { SqlClient } from './client.ts';
import { schemaRunner } from './archive.ts';

const MIGRATIONS: readonly string[] = [
  `CREATE TABLE IF NOT EXISTS leads (
     id         bigserial   PRIMARY KEY,
     email      text        NOT NULL,
     domain     text        NOT NULL,
     scan_id    text        NOT NULL,
     locale     text        NOT NULL DEFAULT 'ar',
     created_at timestamptz NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS leads_email_idx ON leads (email)`,
];

export interface Lead {
  email: string;
  domain: string;
  scanId: string;
  locale: string;
  createdAt: Date;
}

export interface LeadBook {
  add(lead: Lead): Promise<void>;
  /** الأحدث أولاً — للرئيس وحده، لا لأيّ مسارٍ عامّ. */
  recent(limit: number): Promise<Lead[]>;
}

interface Row {
  email: string;
  domain: string;
  scan_id: string;
  locale: string;
  created_at: Date | string;
}

const normalizeDomain = (domain: string): string => domain.trim().toLowerCase().replace(/^www\./, '');
export const normalizeEmail = (email: string): string => email.trim().toLowerCase();

export function sqlLeads(client: SqlClient): LeadBook {
  const run = schemaRunner(client, MIGRATIONS);

  return {
    async add(lead) {
      await run(
        `INSERT INTO leads (email, domain, scan_id, locale, created_at) VALUES ($1, $2, $3, $4, $5)`,
        [normalizeEmail(lead.email), normalizeDomain(lead.domain), lead.scanId, lead.locale, lead.createdAt.toISOString()]
      );
    },

    async recent(limit) {
      const rows = await run<Row>(
        `SELECT email, domain, scan_id, locale, created_at FROM leads ORDER BY created_at DESC, id DESC LIMIT $1`,
        [limit]
      );
      return rows.map((r) => ({
        email: r.email,
        domain: r.domain,
        scanId: r.scan_id,
        locale: r.locale,
        createdAt: r.created_at instanceof Date ? r.created_at : new Date(r.created_at),
      }));
    },
  };
}
