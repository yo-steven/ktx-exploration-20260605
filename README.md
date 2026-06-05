# ktx-exploration-20260605

This repo is a learning experiment by Steven Li based on [Kaelio/ktx](https://github.com/Kaelio/ktx).

It is not affiliated with the original project. It records one day's experiment with the codebase.

## What's different from upstream

- Added a new file `packages/cli/src/context/ingest/tools/warehouse-verification/mysql-column-stats.tool.ts` (approx. 80 lines)
- Modified `packages/cli/src/context/ingest/tools/warehouse-verification/create-warehouse-verification-tools.ts` to register the new tool (2 lines changed)
- The new tool accepts a `connectionId`, `schema`, and `table`, then runs a query against `INFORMATION_SCHEMA.STATISTICS` to return column cardinality from the primary key index
- No new dependencies added. Total delta: 1 new file, 1 modified file, ~80 LOC added.

## Status

This repo is not maintained. Issues filed here will not be addressed. If you want the maintained version of the project, use [the upstream repo](https://github.com/Kaelio/ktx).

If something here is useful, port it upstream yourself or open an issue on the upstream repo with a link to this work.

The original project workflow files are stored in `UPSTREAM_WORKFLOWS_DISABLED/` for reference. They are not active in this snapshot.

## License

The original LICENSE file is preserved verbatim in this repository.

## Upstream attribution

Original project: Kaelio/ktx
Upstream commit at fork time: 5a8821073b40ec6ecd9fdab1c60373889422e7f7
