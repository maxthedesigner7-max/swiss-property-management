// Prints the STRUCTURE (never row data) of a PostgreSQL database as JSON: tables and
// columns, enum values, indexes, constraints and applied Prisma migrations.
// Runs inside a READ ONLY transaction, so it cannot change anything.
//
// The connection string comes from DATABASE_URL, or from the DATABASE_URL line of the
// file named by ENV_FILE. It is never printed. Can be piped to a server:
//   ssh host 'cd ~/app && ENV_FILE=.env node -' < scripts/db-schema-snapshot.cjs
const fs = require("fs");
const { Client } = require("pg");

function databaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  if (!process.env.ENV_FILE) return null;
  const line = fs
    .readFileSync(process.env.ENV_FILE, "utf8")
    .split(/\r?\n/)
    .find((l) => /^\s*(export\s+)?DATABASE_URL\s*=/.test(l));
  if (!line) return null;
  return line.replace(/^\s*(export\s+)?DATABASE_URL\s*=\s*/, "").trim().replace(/^(['"])(.*)\1$/, "$2");
}

(async () => {
  const url = databaseUrl();
  if (!url) {
    console.error("No DATABASE_URL found");
    process.exit(2);
  }
  // Prisma's ?schema= parameter isn't a PostgreSQL option; use it as the schema to inspect.
  const schema = new URL(url).searchParams.get("schema") ?? "public";
  const cleaned = new URL(url);
  cleaned.searchParams.delete("schema");
  const client = new Client({ connectionString: cleaned.toString() });
  try {
    await client.connect();
    await client.query("BEGIN TRANSACTION READ ONLY");
    const q = async (text, params = [schema]) => (await client.query(text, params)).rows;
    const columns = await q(
      `select table_name, column_name, udt_name, is_nullable, column_default,
              character_maximum_length, numeric_precision, numeric_scale
         from information_schema.columns where table_schema = $1
        order by table_name, column_name`,
    );
    const enums = await q(
      `select t.typname as name, array_agg(e.enumlabel order by e.enumsortorder) as labels
         from pg_type t join pg_enum e on e.enumtypid = t.oid join pg_namespace n on n.oid = t.typnamespace
        where n.nspname = $1 group by t.typname order by t.typname`,
    );
    const indexes = await q(
      `select tablename, indexname, indexdef from pg_indexes where schemaname = $1 order by tablename, indexname`,
    );
    const constraints = await q(
      `select c.conrelid::regclass::text as table_name, c.conname as name, c.contype as type,
              pg_get_constraintdef(c.oid) as definition
         from pg_constraint c join pg_namespace n on n.oid = c.connamespace
        where n.nspname = $1 and c.contype in ('p','u','f','c')
        order by 1, 2`,
    );
    let migrations = null;
    if ((await q(`select 1 from information_schema.tables where table_schema = $1 and table_name = '_prisma_migrations'`)).length) {
      migrations = (await q(`select migration_name, finished_at is not null as finished, rolled_back_at is not null as rolled_back from "${schema}"._prisma_migrations order by started_at`, [])).map(
        (m) => `${m.migration_name}${m.finished ? "" : " (unfinished)"}${m.rolled_back ? " (rolled back)" : ""}`,
      );
    }
    const [{ version }] = await q("select current_setting('server_version') as version", []);
    await client.query("ROLLBACK");
    process.stdout.write(JSON.stringify({ schema, serverVersion: version, columns, enums, indexes, constraints, migrations }, null, 1));
  } catch (error) {
    // Report the failure without echoing the connection string.
    console.error(`snapshot failed: ${error.code ?? ""} ${String(error.message).replace(url, "<DATABASE_URL>")}`);
    process.exit(1);
  } finally {
    await client.end().catch(() => {});
  }
})();
