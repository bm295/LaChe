import { describe, expect, it } from 'vitest';
import { partitionAvailableTables, summarizeTablePartition, findAvailableTableGroups, type TableSnapshot } from '../src/domain/available-table-groups.ts';

const table = (number: number, area = 'Dining', status: TableSnapshot['status'] = 'available'): TableSnapshot =>
  ({ number, area, status, capacity: 2 });

describe('table workload partitioning', () => {
  it('keeps cross-area connections and separates disconnected tables in the same area', () => {
    const tables = [table(1), table(2, 'Terrace'), table(3), table(4)];
    const edges = [{ from: 1, to: 2 }, { from: 3, to: 4 }];
    const partitions = partitionAvailableTables(tables, edges);
    expect(partitions.map(p => p.tables.map(t => t.number))).toEqual([[1, 2], [3, 4]]);
    expect(partitions.map(summarizeTablePartition)).toEqual(findAvailableTableGroups(tables, edges));
    expect(summarizeTablePartition(partitions[1])).toEqual({ tableNumbers: [3, 4], totalCapacity: 4 });
  });

  it('splits at unavailable bridges and retains isolated tables', () => {
    const partitions = partitionAvailableTables([table(1), table(2, 'Dining', 'reserved'), table(3), table(4)],
      [{ from: 1, to: 2 }, { from: 2, to: 3 }]);
    expect(partitions.map(p => p.tables.map(t => t.number))).toEqual([[1], [3], [4]]);
  });

  it('copies snapshots so later input changes cannot alter a partition', () => {
    const input = { ...table(1) };
    const [partition] = partitionAvailableTables([input], []);
    input.capacity = 20;
    expect(summarizeTablePartition(partition).totalCapacity).toBe(2);
  });

  it('validates the entire layout before partitioning', () => {
    expect(() => partitionAvailableTables([table(1)], [{ from: 1, to: 99 }])).toThrow();
  });

  it('handles many independent partitions without losing or duplicating tables', () => {
    const tables = Array.from({ length: 1000 }, (_, i) => table(i + 1));
    const partitions = partitionAvailableTables(tables, []);
    expect(partitions).toHaveLength(1000);
    expect(partitions.flatMap(p => summarizeTablePartition(p).tableNumbers)).toEqual(tables.map(t => t.number));
  });
});
