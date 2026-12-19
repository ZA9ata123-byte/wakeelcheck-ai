/**
 * استمارة البدء بعد دفع خدمة (خطة الإصلاح، المتابعة) — 18 ديسمبر 2026.
 *
 * ## ما لا يُحفظ هنا أبداً: كلمة سرّ
 *
 * الدخول إلى المتجر بإضافة الفريق موظّفاً (سلة، زد، شوبيفاي تسمح بذلك بصلاحيات
 * محدّدة)، لا بكلمة سرّ تُكتب في استمارة. كلمات سرّ متاجر في جدولٍ واحد هدفُ
 * اختراق لا أصل (القاعدة 01). والحقل `staff_access` يقول فقط إن التاجر أضافنا.
 */

import type { SqlClient } from './client.ts';
import { schemaRunner } from './archive.ts';

const MIGRATIONS: readonly string[] = [
  `CREATE TABLE IF NOT EXISTS onboarding (
     id           bigserial   PRIMARY KEY,
     plan         text        NOT NULL,
     order_id     text,
     domain       text        NOT NULL,
     platform     text        NOT NULL,
     name         text        NOT NULL,
     email        text        NOT NULL,
     phone        text,
     staff_access boolean     NOT NULL DEFAULT false,
     offering     text,
     competitors  text,
     goals        text,
     notes        text,
     locale       text        NOT NULL DEFAULT 'ar',
     created_at   timestamptz NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS onboarding_created_idx ON onboarding (created_at DESC)`,
];

export interface OnboardingForm {
  plan: string;
  orderId: string | null;
  domain: string;
  platform: string;
  name: string;
  email: string;
  phone: string | null;
  staffAccess: boolean;
  offering: string | null;
  competitors: string | null;
  goals: string | null;
  notes: string | null;
  locale: string;
  createdAt: Date;
}

export interface OnboardingBook {
  add(form: OnboardingForm): Promise<void>;
  /** الأحدث أولاً — للرئيس وحده. */
  recent(limit: number): Promise<OnboardingForm[]>;
}

interface Row {
  plan: string;
  order_id: string | null;
  domain: string;
  platform: string;
  name: string;
  email: string;
  phone: string | null;
  staff_access: boolean;
  offering: string | null;
  competitors: string | null;
  goals: string | null;
  notes: string | null;
  locale: string;
  created_at: Date | string;
}

const COLUMNS = 'plan, order_id, domain, platform, name, email, phone, staff_access, offering, competitors, goals, notes, locale, created_at';

export function sqlOnboarding(client: SqlClient): OnboardingBook {
  const run = schemaRunner(client, MIGRATIONS);
  return {
    async add(f) {
      await run(`INSERT INTO onboarding (${COLUMNS}) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`, [
        f.plan,
        f.orderId,
        f.domain.trim().toLowerCase().replace(/^www\./, ''),
        f.platform,
        f.name,
        f.email.trim().toLowerCase(),
        f.phone,
        f.staffAccess,
        f.offering,
        f.competitors,
        f.goals,
        f.notes,
        f.locale,
        f.createdAt.toISOString(),
      ]);
    },
    async recent(limit) {
      const rows = await run<Row>(`SELECT ${COLUMNS} FROM onboarding ORDER BY created_at DESC, id DESC LIMIT $1`, [limit]);
      return rows.map((r) => ({
        plan: r.plan,
        orderId: r.order_id,
        domain: r.domain,
        platform: r.platform,
        name: r.name,
        email: r.email,
        phone: r.phone,
        staffAccess: r.staff_access,
        offering: r.offering,
        competitors: r.competitors,
        goals: r.goals,
        notes: r.notes,
        locale: r.locale,
        createdAt: r.created_at instanceof Date ? r.created_at : new Date(r.created_at),
      }));
    },
  };
}
