import { describe, expect, it } from 'vitest';
import { HANDOFF_HISTORY, KAMALA_NOTES, KAMALA_RECAP, deferralPatterns } from '../src/v01/data';
import { fhirBundle, shiftCsv } from '../src/v01/ehrExport';
import { initialTasks } from '../src/v01/data';

describe('V.2 deferral patterns (D8)', () => {
  it("flags Emeka's bath, handed off 3 shifts in a row", () => {
    const p = deferralPatterns(HANDOFF_HISTORY, []);
    const bath = p.find((x) => x.kind === 'task');
    expect(bath?.title).toMatch(/Bath for Emeka Okafor/);
    expect(bath?.detail).toMatch(/3 shifts in a row/);
  });
  it('counts today\'s hand-off toward the run', () => {
    const p = deferralPatterns(HANDOFF_HISTORY, [{ res: ['r212'], title: 'Bath, try again after breakfast' }]);
    expect(p.find((x) => x.kind === 'task')?.detail).toMatch(/4 shifts in a row/);
  });
  it('flags a heavy workload pattern for one person, worded as workload not performance', () => {
    const staff = deferralPatterns(HANDOFF_HISTORY, []).filter((x) => x.kind === 'staff');
    expect(staff).toHaveLength(1);
    expect(staff[0].title).toMatch(/Daniel O\./);
    expect(staff[0].suggestion).toMatch(/not performance/);
  });
  it('flags nothing when hand-offs are spread out', () => {
    expect(deferralPatterns([{ date: 'Mon', shift: 'day', by: 's1', resident: 'r212', title: 'Bath' }], [])).toEqual([]);
  });
});

describe('V.2 grounded family recap (D8)', () => {
  it('every recap line cites at least one existing nurse-reviewed note', () => {
    for (const it of [...KAMALA_RECAP.went_well, ...KAMALA_RECAP.support]) {
      expect(it.sources.length).toBeGreaterThan(0);
      for (const id of it.sources) expect(KAMALA_NOTES[id]?.reviewed_by).toBeTruthy();
    }
  });
});

describe('V.2 EHR export', () => {
  it('builds a FHIR R4 Bundle with one Task per task and a CSV row each', () => {
    const tasks = initialTasks();
    const b = fhirBundle(tasks, [{ res: ['r212'], title: 'Bath', note: 'Cold', kind: 'handoff' }], []);
    expect(b.resourceType).toBe('Bundle');
    expect(b.entry.filter((e: any) => e.resource.resourceType === 'Task')).toHaveLength(tasks.length);
    expect(b.entry.some((e: any) => e.resource.resourceType === 'Communication')).toBe(true);
    expect(shiftCsv(tasks).trim().split('\n')).toHaveLength(tasks.length + 1);
  });
});
