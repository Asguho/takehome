import pg from "pg";

// By default the pg driver parses DATE columns into JS Date objects, which
// then serialize as full ISO timestamps. We want plain YYYY-MM-DD strings
// so that date comparisons work correctly without timezone surprises.
// PostgreSQL OID 1082 = date type.
pg.types.setTypeParser(1082, (val: string) => val);

export const pool = new pg.Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgres://postgres:postgres@localhost:5432/takehome",
});
