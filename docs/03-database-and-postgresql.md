# 3. TaskBoard — Database and PostgreSQL

## Database technology

TaskBoard uses PostgreSQL for persistent application data.

The currently supplied AWS RDS connection details are:

| Setting | Value |
|---|---|
| Engine | PostgreSQL |
| Endpoint | `database-2.c5uoiasy08xx.ap-southeast-2.rds.amazonaws.com` |
| Port | `5432` |
| Database name | `postgres` |
| Master username | `postgres` |
| AWS region | `ap-southeast-2` |
| RDS instance identifier | `database-2` |

The database name currently supplied is `postgres`. Do not assume that a separate database named `taskboard` exists. Check with `\\l`.

## Connect from Ubuntu

Install the PostgreSQL client:

```bash
sudo apt update
sudo apt install postgresql-client -y
```

Connect:

```bash
psql -h database-2.c5uoiasy08xx.ap-southeast-2.rds.amazonaws.com \
  -p 5432 \
  -U postgres \
  -d postgres \
  -W
```

Enter the password at the prompt. Do not put the password directly in a shell command or commit it to a file.

## Inspect databases, schemas, tables, and records

Inside `psql`:

```sql
-- List databases
\\l

-- Connect to the configured database
\\c postgres

-- List schemas
\\dn

-- List tables in the current search path
\\dt

-- List tables across schemas
\\dt *.*

-- Inspect a table's columns and indexes
\\d table_name

-- View records (replace table_name with an actual table)
SELECT * FROM table_name LIMIT 100;

-- Count records
SELECT COUNT(*) FROM table_name;

-- Show the current database and user
SELECT current_database(), current_user;
```

To discover application tables:

```sql
SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_type = 'BASE TABLE'
  AND table_schema NOT IN ('pg_catalog', 'information_schema')
ORDER BY table_schema, table_name;
```

To exit:

```sql
\\q
```

## Database schema status

The exact TaskBoard schema has not been provided in the project conversation. Do not invent table names or columns. Inspect the repository's model definitions, SQL files, and migration history, then document the actual schema here.

Useful repository searches:

```bash
grep -RniE 'CREATE TABLE|__tablename__|ForeignKey|BaseModel|SQLAlchemy|psycopg|asyncpg|DATABASE_URL' .
```

## Application connection configuration

The application should read its database connection from an environment variable or secret store. A typical PostgreSQL URL has this shape:

```text
postgresql://DB_USER:DB_PASSWORD@DB_HOST:5432/DB_NAME
```

For an async driver, the URL scheme may differ (for example, `postgresql+asyncpg://`). Use the scheme expected by the actual code and installed driver.

Do not blindly change the application's connection string format without checking its database library.

## Persistence and migrations

- Store durable application data in RDS/Azure Database for PostgreSQL, not in the container filesystem.
- Use a migration tool already supported by the project (for example, Alembic if the repository uses SQLAlchemy).
- Back up the database before destructive schema changes.
- Prefer backward-compatible migrations: add new nullable columns or tables first, deploy compatible application code, backfill, then enforce constraints in a later release.
- Record the migration version applied to each environment.
