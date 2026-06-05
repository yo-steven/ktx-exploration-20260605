import { z } from 'zod';
import type { SlConnectionCatalogPort } from '../../../sl/ports.js';
import { BaseTool, type ToolContext, type ToolOutput } from '../../../tools/base-tool.js';

const inputSchema = z.object({
  connectionId: z.string(),
  schema: z.string(),
  table: z.string(),
}).strict();

type Input = z.input<typeof inputSchema>;

interface StatRow {
  column_name: string;
  cardinality: number;
}

interface Structured {
  schema: string;
  table: string;
  stats: StatRow[];
  error?: string;
}

export class MysqlColumnStatsTool extends BaseTool<typeof inputSchema> {
  readonly name = 'mysql_column_stats';

  constructor(private readonly connections: SlConnectionCatalogPort) {
    super();
  }

  get description(): string {
    return 'Fetch column cardinality for a MySQL table using INFORMATION_SCHEMA.STATISTICS.';
  }

  get inputSchema() {
    return inputSchema;
  }

  async call(input: Input, context: ToolContext): Promise<ToolOutput<Structured>> {
    const allowed = context.session?.allowedConnectionNames;
    if (allowed && !allowed.has(input.connectionId)) {
      return {
        markdown: `Connection "${input.connectionId}" is not available.`,
        structured: { schema: input.schema, table: input.table, stats: [], error: 'connection_not_allowed' },
      };
    }

    const sql = `SELECT COLUMN_NAME as column_name, CARDINALITY as cardinality FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = '${input.schema.replace(/'/g, "\\'")}' AND TABLE_NAME = '${input.table.replace(/'/g, "\\'")}' AND INDEX_NAME = 'PRIMARY'`;

    try {
      const result = await this.connections.executeQuery(input.connectionId, sql);
      const headers = result.headers ?? [];
      const rows = result.rows ?? [];
      const colIdx = headers.indexOf('column_name');
      const cardIdx = headers.indexOf('cardinality');
      const stats: StatRow[] = rows.map(row => ({
        column_name: String(row[colIdx] ?? ''),
        cardinality: Number(row[cardIdx] ?? 0),
      }));
      return {
        markdown: `Column stats for ${input.schema}.${input.table}:\n` + stats.map(s => `- ${s.column_name}: ${s.cardinality}`).join('\n'),
        structured: { schema: input.schema, table: input.table, stats },
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      return {
        markdown: `Error fetching column stats: ${msg}`,
        structured: { schema: input.schema, table: input.table, stats: [], error: msg },
      };
    }
  }
}
