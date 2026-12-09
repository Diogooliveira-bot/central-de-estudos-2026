const ALLOWED_IDS = new Set([
  'amc-fortaleza',
  'gmf-fortaleza-monitoramento',
  'conselheiro-tutelar-maracanau-2023'
]);
const TRIBUNAL_PATTERN = /\\btribunal\\b|\\b(tj|tce|tcm|tcu|trt|trf|tre|stj|stf|tst)[a-z0-9-]*\\b/i;

export function isInContestCatalogScope(item) {
  const id = String(item?.id || item?.contest_id || '').trim().toLowerCase();
  if (ALLOWED_IDS.has(id)) return true;
  const identity = [item?.name, item?.organ, id].filter(Boolean).join(' ');
  return TRIBUNAL_PATTERN.test(identity);
}
