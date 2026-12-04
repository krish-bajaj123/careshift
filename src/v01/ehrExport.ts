/**
 * V.2 (D8 step-up "Plan EHR integration"): export the shift so it can go into the
 * home's charting system (e.g. PointClickCare) instead of being typed in again.
 *
 * Prototype only: it builds an HL7 FHIR R4 Bundle and a flat CSV from what
 * CareShift already holds. A real integration would post this to the vendor's
 * FHIR API after the charge nurse signs off. Nothing is sent anywhere here.
 */
import { Noticed, RESIDENTS, SHIFT, STAFF, Task } from './data';
import type { HandItem } from './CareTeamView';

const DAY = '2026-11-10';
const iso = (hhmm: string) => {
  const m = hhmm.match(/(\d{1,2}):(\d{2})\s*(am|pm)?/i);
  if (!m) return `${DAY}T10:05:00-05:00`;
  let h = Number(m[1]);
  if (m[3]?.toLowerCase() === 'pm' && h < 12) h += 12;
  if (m[3]?.toLowerCase() === 'am' && h === 12) h = 0;
  return `${DAY}T${String(h).padStart(2, '0')}:${m[2]}:00-05:00`;
};
const patient = (id: string) => ({ reference: `Patient/${id}`, display: `${RESIDENTS[id]?.name} (Rm ${RESIDENTS[id]?.room})` });
const practitioner = (id: string) => ({ reference: `Practitioner/${id}`, display: `${STAFF[id]?.name}, ${STAFF[id]?.role}` });
const STATUS: Record<Task['status'], string> = { open: 'ready', done: 'completed', handed: 'on-hold', flagged: 'on-hold' };

export function fhirBundle(tasks: Task[], hand: HandItem[], noticed: Noticed[]) {
  const entries: unknown[] = [];
  for (const t of tasks) {
    entries.push({ resource: {
      resourceType: 'Task', id: `careshift-${t.id}`, status: STATUS[t.status], intent: 'plan',
      priority: t.priority === 'essential' ? 'urgent' : 'routine',
      description: t.title, for: patient(t.res[0]), owner: practitioner(t.assignee),
      executionPeriod: { start: iso(t.due) },
      ...(t.lastNote ? { statusReason: { text: t.lastNote } } : {}),
      ...(t.status === 'handed' ? { note: [{ text: 'Handed off to the next shift in CareShift' }] } : {}),
    } });
  }
  hand.forEach((h, i) => entries.push({ resource: {
    resourceType: 'Communication', id: `careshift-handoff-${i + 1}`, status: 'completed',
    category: [{ text: h.kind === 'memo' ? 'Staff note (reviewed by author)' : h.kind === 'flag' ? 'Flag to nurse' : 'Shift handoff' }],
    subject: patient(h.res[0]), sent: iso(SHIFT.now), payload: [{ contentString: [h.title, h.note].filter(Boolean).join(': ') }],
  } }));
  noticed.filter((n) => n.status !== 'new').forEach((n) => entries.push({ resource: {
    resourceType: 'Observation', id: `careshift-noticed-${n.id}`, status: 'preliminary',
    category: [{ text: `I Noticed · ${n.category}` }], code: { text: 'Staff observation' },
    subject: patient(n.res), valueString: n.detail, note: [{ text: `${n.when}, ${n.where}. From ${n.by} (${n.source === 'slip' ? 'paper slip' : 'QR form'}). Outcome: ${n.outcome}` }],
  } }));
  return { resourceType: 'Bundle', type: 'collection', timestamp: iso(SHIFT.now), meta: { source: 'CareShift prototype (synthetic data)' }, entry: entries };
}

export function shiftCsv(tasks: Task[]) {
  const q = (s: string) => `"${String(s ?? '').replace(/"/g, '""')}"`;
  const rows = [['task_id', 'resident', 'room', 'task', 'priority', 'status', 'assigned_to', 'due', 'note']];
  for (const t of tasks) rows.push([t.id, RESIDENTS[t.res[0]]?.name, String(RESIDENTS[t.res[0]]?.room ?? ''), t.title, t.priority, t.status, STAFF[t.assignee]?.name, t.due, t.lastNote ?? '']);
  return rows.map((r) => r.map(q).join(',')).join('\n') + '\n';
}

export function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
