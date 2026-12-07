export const LEGACY_MAX_TICKS = 432000;
export const LONG_MATCH_MAX_TICKS = 540000;

export function sourceTickLimit(protocol, tickRate, exporterRevision) {
  if (protocol === 9871 && (exporterRevision === undefined || exporterRevision >= 62))
    return tickRate * 4500;
  return LEGACY_MAX_TICKS;
}
