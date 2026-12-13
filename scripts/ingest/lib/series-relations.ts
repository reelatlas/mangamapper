// RM58 fix 5 (row d-53, I16): series_relations is rewritten whole, in ONE
// transaction. The database function replace_series_relations (migration
// 20261212213000) deletes and inserts inside one call, so a failed insert
// leaves the table as it was; the client never deletes the table itself.

export type RelationRow = { from_series: string; to_series: string; kind: string };

type RpcClient = {
  rpc(fn: string, args: Record<string, unknown>): PromiseLike<{ data: unknown; error: { message: string } | null }>;
};

export const REPLACE_RELATIONS_FN = 'replace_series_relations';

export async function replaceSeriesRelations(client: RpcClient, rows: readonly RelationRow[]): Promise<number> {
  const { data, error } = await client.rpc(REPLACE_RELATIONS_FN, { rows });
  if (error) throw new Error(`${REPLACE_RELATIONS_FN}: ${error.message} (the table is as it was)`);
  if (typeof data !== 'number') throw new Error(`${REPLACE_RELATIONS_FN}: no row count returned`);
  if (data !== rows.length) throw new Error(`${REPLACE_RELATIONS_FN}: ${data} rows stored, ${rows.length} sent`);
  return data;
}
