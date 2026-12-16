/**
 * أسطر بطاقة الوكلاء الثلاثة، ومفاتيح القواعد تحت كل سطر.
 *
 * هنا لا في `@wakeelcheck/readiness` لأن الواجهة تقرؤها في المتصفّح، وتلك
 * الحزمة تجرّ cheerio. ويحرس اختبارٌ أن كل قاعدة وكيلٍ في سطرٍ واحد بالضبط.
 */
export const AGENT_GROUPS = [
  { key: 'find', rules: ['agent.ucp_profile', 'agent.ucp_catalog', 'agent.user_fetchers'] },
  { key: 'understand', rules: ['agent.product_ids', 'agent.product_basics', 'agent.shipping', 'agent.returns'] },
  { key: 'buy', rules: ['agent.ucp_checkout'] },
] as const;

export type AgentGroupKey = (typeof AGENT_GROUPS)[number]['key'];
