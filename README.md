# SharkDB

SharkDB is a lightweight PHP MySQL admin panel and modern phpMyAdmin alternative for local development. It gives you a dark, single-page database manager for browsing MySQL databases, editing rows, creating tables, running SQL queries, and importing or exporting SQL without a heavy setup.

If you are searching for a simple `phpMyAdmin` replacement, a PHP database admin tool, or a clean MySQL control panel for local projects, SharkDB is built for that workflow.

## GitHub Description

Lightweight PHP MySQL admin panel and modern phpMyAdmin alternative built with Vue 3.

## Suggested GitHub Topics

`php`, `mysql`, `phpmyadmin`, `phpmyadmin-alternative`, `mysql-admin`, `database-admin`, `database-manager`, `sql-client`, `vue3`, `local-development`

## Why SharkDB?

SharkDB focuses on the everyday database tasks developers repeat most often:

- Connect to a MySQL server from a simple PHP session-based form.
- Browse databases and tables from a compact tree view.
- View table rows with search and pagination.
- Insert, update, and delete rows when a table has primary keys.
- Create, rename, and delete tables.
- Inspect table structure and column metadata.
- Run custom SQL queries from the built-in SQL runner.
- Import and export SQL for a full database or selected table.

## Features

- Dark single-page interface built with Vue 3.
- PHP backend using PDO for MySQL access.
- Database tree with the selected database expanded.
- Table browser with searchable visible columns.
- Inline row editor for keyed tables.
- Table designer for basic table creation.
- SQL runner for custom queries.
- SQL import/export for database and table backups.
- Sticky sidebar with fixed app info.

## Requirements

- PHP 8.1 or newer.
- MySQL or MariaDB server.
- A MySQL user with the permissions needed for the actions you want to run.
- Browser access to the local SharkDB PHP app.

## Quick Start

Clone the repository and start the PHP development server:

```bash
php -S 127.0.0.1:8080
```

Open:

```text
http://127.0.0.1:8080
```

Then connect with your MySQL host, port, username, and password.

## Common Use Cases

- Replace phpMyAdmin for lightweight local MySQL browsing.
- Inspect a local Laravel, WordPress, CodeIgniter, or plain PHP project database.
- Quickly edit development data without opening a full desktop SQL client.
- Export a table or database before testing schema changes.
- Run small SQL checks while building a PHP application.

## Security Notice

SharkDB is intended for local development and trusted admin environments. Do not expose it publicly without adding authentication, HTTPS, CSRF protection, rate limiting, audit logging, and strict MySQL permissions.

Use a least-privilege MySQL account whenever possible.

## SEO Keywords

SharkDB, phpMyAdmin alternative, phpmyadmin replacement, PHP MySQL admin panel, MySQL database manager, PHP database admin, MySQL control panel, SQL admin tool, local MySQL admin, Vue PHP MySQL admin.
