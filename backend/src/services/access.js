// Règle unique de confidentialité, utilisée partout.
export function visibleTo(user) {
  const rules = [{ uploaderId: user.id }, { visibility: 'PUBLIC', status: 'ACTIVE' }];
  if (user.role === 'ARCHIVISTE') rules.push({ visibility: { in: ['PENDING', 'PUBLIC'] } });
  return { organizationId: user.organizationId, status: { not: 'DELETED' }, AND: [{ OR: rules }] };
}
export const DEFAULT_CATEGORIES = ['Roman', 'TP', 'TD', 'Cours', 'Informatique', 'Chimie']
  .map((name) => ({ name, retentionDays: 365 }));
