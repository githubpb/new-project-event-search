# Node.js Backend

This is the PostgreSQL version of the event serach engine backend.

## SetUp
- Project configured to use **PostgreSQL** (pg + sequelize).
- DDL provided for PostgreSQL in `db/schema.sql`.
- Use `DATABASE_URL` env var or set up Postgres and provide connection.

## Quick setup (Postgres)

1. Install dependencies
```bash
npm install
```

2. Create Postgres database and run DDL
- Create DB (if not created):
```bash
createdb events
```

- Run the DDL:
```bash
# with DATABASE_URL set, or run directly against the DB
psql -d events -f db/schema.sql
```

3. Configure .env
Create `.env` and add:
```
DATABASE_URL=postgres://postgres:Admin123@localhost:5432/events
```

4. Start server
```bash
npm run dev
# or
npm start
```

## Notes
- The ingestion job queue is in-memory (for demo).
- Sequelize config uses Postgres dialect. Ensure `pg` installed and Postgres server accessible.
