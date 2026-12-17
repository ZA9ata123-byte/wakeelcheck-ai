/**
 * متاجر سلة التي ثبّتت تطبيقنا.
 *
 * سلة تُرسل مفتاح الوصول في حدث `app.store.authorize` حين يثبّت التاجر
 * التطبيق (Easy Mode). نحفظه هنا مع رابط المتجر، فيُفتح التطبيق داخل لوحة سلة
 * ومتجر التاجر معروف بلا أن يكتب شيئاً.
 *
 * ## المفاتيح مشفّرة قبل أن تصل هنا — القاعدة 01
 *
 * هذه الوحدة لا تعرف التشفير: تحفظ ما يُعطى لها نصّاً. والتشفير في
 * `apps/web/lib/salla.ts` بمفتاحٍ من البيئة، فلا يدخل القاعدة مفتاحٌ مقروء.
 * وعند الإزالة يُمحى المفتاحان، ويبقى سطر المتجر شاهداً على أنه ثبّت وأزال.
 *
 * ## الأحدث يغلب
 *
 * الأحداث تصل بلا ترتيب مضمون، وتُعاد عند الفشل. فلا يُكتب تفويضٌ فوق ما هو
 * أحدث منه، ولا تمحو إزالةٌ قديمة تثبيتاً جاء بعدها: `created_at` من سلة هو
 * الحَكَم، كما في الاشتراكات.
 *
 * ## مفتاح التجديد يُستعمل مرّة واحدة
 *
 * سلة تُبطل المفتاح وكلّ ما صدر به إن استُعمل مفتاح التجديد مرّتين — ثم لا
 * عودة إلا بإعادة التثبيت. فالتجديد يُحجز في القاعدة بعبارةٍ واحدة ذرّية
 * (`claimRefresh`) قبل أيّ نداء، ولا يجدّد إلا من فاز بالحجز.
 */

import type { SqlClient } from './client.ts';
import { schemaRunner } from './archive.ts';

const MIGRATIONS: readonly string[] = [
  `CREATE TABLE IF NOT EXISTS salla_stores (
     merchant_id      text        PRIMARY KEY,
     store_id         text,
     url              text,
     domain           text,
     name             text,
     access_token     text,
     refresh_token    text,
     expires_at       timestamptz,
     scope            text        NOT NULL DEFAULT '',
     authorized_at    timestamptz NOT NULL,
     installed_at     timestamptz NOT NULL,
     uninstalled_at   timestamptz,
     refreshing_until timestamptz,
     updated_at       timestamptz NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS salla_stores_domain_idx ON salla_stores (domain)`,
];

export interface SallaTokens {
  /** مشفّر. */
  accessToken: string;
  /** مشفّر. `null` حين لا تمنح سلة مفتاح تجديد (بلا `offline_access`). */
  refreshToken: string | null;
  expiresAt: Date;
  scope: string;
}

export interface SallaStoreInfo {
  storeId: string;
  /** الرابط كما تعطيه سلة — قد يحمل مساراً (`salla.sa/اسم-المتجر`). */
  url: string;
  /** المضيف بلا `www.` وبحروفٍ صغيرة. */
  domain: string;
  name: string;
}

export interface SallaStore {
  merchantId: string;
  storeId: string | null;
  url: string | null;
  domain: string | null;
  name: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: Date | null;
  scope: string;
  authorizedAt: Date;
  installedAt: Date;
  uninstalledAt: Date | null;
}

export interface SallaStoreBook {
  /**
   * تفويضٌ جديد: تثبيتٌ أو تحديثٌ للتطبيق. يُكتب إن لم يكن عندنا أحدث منه،
   * ويُرجع `true` إن كُتب.
   */
  authorize(merchantId: string, tokens: SallaTokens, at: Date): Promise<boolean>;
  setStoreInfo(merchantId: string, info: SallaStoreInfo, at: Date): Promise<void>;
  /** يمحو المفتاحين. لا يمحو تفويضاً أحدث من الإزالة. */
  uninstall(merchantId: string, at: Date): Promise<boolean>;
  get(merchantId: string): Promise<SallaStore | null>;
  /** يحجز التجديد لنسخةٍ واحدة حتى `until`. `true` لمن فاز بالحجز. */
  claimRefresh(merchantId: string, now: Date, until: Date): Promise<boolean>;
  /** يحفظ ما أعادته سلة بعد التجديد ويفكّ الحجز. */
  saveRefreshed(merchantId: string, tokens: SallaTokens, at: Date): Promise<void>;
}

interface Row {
  merchant_id: string;
  store_id: string | null;
  url: string | null;
  domain: string | null;
  name: string | null;
  access_token: string | null;
  refresh_token: string | null;
  expires_at: Date | string | null;
  scope: string;
  authorized_at: Date | string;
  installed_at: Date | string;
  uninstalled_at: Date | string | null;
}

const COLUMNS =
  'merchant_id, store_id, url, domain, name, access_token, refresh_token, expires_at, scope, authorized_at, installed_at, uninstalled_at';

const asDate = (v: Date | string): Date => (v instanceof Date ? v : new Date(v));
const asDateOrNull = (v: Date | string | null): Date | null => (v === null ? null : asDate(v));

function fromRow(r: Row): SallaStore {
  return {
    merchantId: r.merchant_id,
    storeId: r.store_id,
    url: r.url,
    domain: r.domain,
    name: r.name,
    accessToken: r.access_token,
    refreshToken: r.refresh_token,
    expiresAt: asDateOrNull(r.expires_at),
    scope: r.scope,
    authorizedAt: asDate(r.authorized_at),
    installedAt: asDate(r.installed_at),
    uninstalledAt: asDateOrNull(r.uninstalled_at),
  };
}

const normalizeDomain = (domain: string): string => domain.trim().toLowerCase().replace(/^www\./, '');

export function sqlSallaStores(client: SqlClient): SallaStoreBook {
  const run = schemaRunner(client, MIGRATIONS);

  return {
    async authorize(merchantId, tokens, at) {
      // إعادة التثبيت بعد إزالة: `installed_at` يتجدّد و`uninstalled_at` يُمحى.
      const rows = await run<{ merchant_id: string }>(
        `INSERT INTO salla_stores
           (merchant_id, access_token, refresh_token, expires_at, scope, authorized_at, installed_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $6, $6)
         ON CONFLICT (merchant_id) DO UPDATE
           SET access_token = EXCLUDED.access_token,
               refresh_token = EXCLUDED.refresh_token,
               expires_at = EXCLUDED.expires_at,
               scope = EXCLUDED.scope,
               authorized_at = EXCLUDED.authorized_at,
               installed_at = CASE WHEN salla_stores.uninstalled_at IS NULL
                                   THEN salla_stores.installed_at ELSE EXCLUDED.installed_at END,
               uninstalled_at = NULL,
               refreshing_until = NULL,
               updated_at = EXCLUDED.updated_at
         WHERE EXCLUDED.authorized_at >= salla_stores.authorized_at
           AND (salla_stores.uninstalled_at IS NULL OR EXCLUDED.authorized_at >= salla_stores.uninstalled_at)
         RETURNING merchant_id`,
        [merchantId, tokens.accessToken, tokens.refreshToken, tokens.expiresAt.toISOString(), tokens.scope, at.toISOString()]
      );
      return rows.length > 0;
    },

    async setStoreInfo(merchantId, info, at) {
      await run(
        `UPDATE salla_stores
            SET store_id = $2, url = $3, domain = $4, name = $5, updated_at = $6
          WHERE merchant_id = $1`,
        [merchantId, info.storeId, info.url, normalizeDomain(info.domain), info.name, at.toISOString()]
      );
    },

    async uninstall(merchantId, at) {
      const rows = await run<{ merchant_id: string }>(
        `UPDATE salla_stores
            SET access_token = NULL, refresh_token = NULL, expires_at = NULL,
                refreshing_until = NULL, uninstalled_at = $2, updated_at = $2
          WHERE merchant_id = $1 AND authorized_at <= $2
          RETURNING merchant_id`,
        [merchantId, at.toISOString()]
      );
      return rows.length > 0;
    },

    async get(merchantId) {
      const rows = await run<Row>(`SELECT ${COLUMNS} FROM salla_stores WHERE merchant_id = $1`, [merchantId]);
      return rows[0] === undefined ? null : fromRow(rows[0]);
    },

    async claimRefresh(merchantId, now, until) {
      const rows = await run<{ merchant_id: string }>(
        `UPDATE salla_stores SET refreshing_until = $3
          WHERE merchant_id = $1 AND uninstalled_at IS NULL AND refresh_token IS NOT NULL
            AND (refreshing_until IS NULL OR refreshing_until < $2)
          RETURNING merchant_id`,
        [merchantId, now.toISOString(), until.toISOString()]
      );
      return rows.length > 0;
    },

    async saveRefreshed(merchantId, tokens, at) {
      await run(
        `UPDATE salla_stores
            SET access_token = $2, refresh_token = $3, expires_at = $4, scope = $5,
                refreshing_until = NULL, updated_at = $6
          WHERE merchant_id = $1 AND uninstalled_at IS NULL`,
        [merchantId, tokens.accessToken, tokens.refreshToken, tokens.expiresAt.toISOString(), tokens.scope, at.toISOString()]
      );
    },
  };
}
