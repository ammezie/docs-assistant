---
title: Database
---

# Database

Kestrel's database layer has a query builder, models, and migrations. It supports PostgreSQL, MySQL, and SQLite.

## Migrations

Migrations change the schema in small, reviewable steps. Run pending migrations with `node ace migration:run`, and undo the last batch with `migration:rollback`.

## Transactions

Wrap related writes in `db.transaction()` so they succeed or fail together. If the callback throws, every write inside it is rolled back.
