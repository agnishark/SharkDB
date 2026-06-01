<?php
declare(strict_types=1);

session_start();
header('Content-Type: application/json; charset=utf-8');

final class ApiError extends RuntimeException
{
    public function __construct(string $message, private int $status = 400)
    {
        parent::__construct($message);
    }

    public function status(): int
    {
        return $this->status;
    }
}

function respond(array $payload): never
{
    echo json_encode($payload, JSON_THROW_ON_ERROR);
    exit;
}

function body(): array
{
    if (str_starts_with((string)($_SERVER['CONTENT_TYPE'] ?? ''), 'multipart/form-data')) {
        return $_POST;
    }

    $raw = file_get_contents('php://input') ?: '';
    if ($raw === '') {
        return [];
    }

    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        throw new ApiError('Invalid JSON request body.');
    }

    return $decoded;
}

function require_text(array $input, string $key): string
{
    $value = trim((string)($input[$key] ?? ''));
    if ($value === '') {
        throw new ApiError("Missing {$key}.");
    }

    return $value;
}

function identifier(string $value): string
{
    if (!preg_match('/^[A-Za-z0-9_$]+$/', $value)) {
        throw new ApiError('Invalid database identifier.');
    }

    return '`' . str_replace('`', '``', $value) . '`';
}

function column_type(string $value): string
{
    $type = strtoupper(trim($value));
    if (!preg_match('/^[A-Z0-9_(), ]+$/', $type)) {
        throw new ApiError('Invalid column type.');
    }

    return $type;
}

function pdo(?string $database = null): PDO
{
    $config = $_SESSION['sharkdb_connection'] ?? null;
    if (!is_array($config)) {
        throw new ApiError('Not connected to MySQL.', 401);
    }

    $db = $database ?? ($config['database'] ?? '');
    $dsn = sprintf(
        'mysql:host=%s;port=%d;charset=utf8mb4%s',
        $config['host'],
        (int)$config['port'],
        $db !== '' ? ';dbname=' . $db : ''
    );

    return new PDO($dsn, $config['user'], $config['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
}

function select_database(PDO $pdo, string $database): void
{
    $pdo->exec('USE ' . identifier($database));
}

function table_columns(PDO $pdo, string $database, string $table): array
{
    $stmt = $pdo->prepare(
        'SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_KEY, COLUMN_DEFAULT, EXTRA
         FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
         ORDER BY ORDINAL_POSITION'
    );
    $stmt->execute([$database, $table]);

    return $stmt->fetchAll();
}

function database_tables(PDO $pdo, string $database): array
{
    $stmt = $pdo->prepare(
        "SELECT TABLE_NAME, TABLE_TYPE
         FROM INFORMATION_SCHEMA.TABLES
         WHERE TABLE_SCHEMA = ?
         ORDER BY CASE WHEN TABLE_TYPE = 'VIEW' THEN 1 ELSE 0 END, TABLE_NAME"
    );
    $stmt->execute([$database]);

    return $stmt->fetchAll();
}

function database_table(PDO $pdo, string $database, string $table): array
{
    $stmt = $pdo->prepare(
        'SELECT TABLE_NAME, TABLE_TYPE
         FROM INFORMATION_SCHEMA.TABLES
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?'
    );
    $stmt->execute([$database, $table]);
    $row = $stmt->fetch();
    if (!$row) {
        throw new ApiError('Table was not found.');
    }

    return $row;
}

function primary_keys(PDO $pdo, string $database, string $table): array
{
    $stmt = $pdo->prepare(
        'SELECT COLUMN_NAME
         FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND CONSTRAINT_NAME = "PRIMARY"
         ORDER BY ORDINAL_POSITION'
    );
    $stmt->execute([$database, $table]);

    return array_map(static fn (array $row): string => $row['COLUMN_NAME'], $stmt->fetchAll());
}

function mutation_where(array $keys, array $row): array
{
    if ($keys === []) {
        throw new ApiError('This table has no primary key, so row edits are disabled.');
    }

    $clauses = [];
    $values = [];
    foreach ($keys as $key) {
        if (!array_key_exists($key, $row)) {
            throw new ApiError('Missing primary key value.');
        }
        $clauses[] = identifier($key) . ' <=> ?';
        $values[] = $row[$key];
    }

    return [implode(' AND ', $clauses), $values];
}

function sql_literal(PDO $pdo, mixed $value): string
{
    if ($value === null) {
        return 'NULL';
    }

    $quoted = $pdo->quote((string)$value);
    if ($quoted === false) {
        throw new ApiError('Could not quote SQL value.', 500);
    }

    return $quoted;
}

function export_filename(string $value): string
{
    $safe = preg_replace('/[^A-Za-z0-9._-]+/', '_', $value) ?: 'sharkdb_export';

    return trim($safe, '_.-') ?: 'sharkdb_export';
}

function create_statement(PDO $pdo, string $table): string
{
    $row = $pdo->query('SHOW CREATE TABLE ' . identifier($table))->fetch();
    if (!$row) {
        throw new ApiError('Could not read table definition.');
    }

    return (string)($row['Create Table'] ?? $row['Create View'] ?? array_values($row)[1] ?? '');
}

function append_table_rows(PDO $pdo, string $table, array &$lines): void
{
    $stmt = $pdo->query('SELECT * FROM ' . identifier($table));
    $columns = [];
    $columnSql = '';
    $batch = [];

    while ($row = $stmt->fetch()) {
        if ($columns === []) {
            $columns = array_keys($row);
            $columnSql = implode(', ', array_map('identifier', $columns));
        }

        $batch[] = '(' . implode(', ', array_map(
            fn (mixed $value): string => sql_literal($pdo, $value),
            array_values($row)
        )) . ')';

        if (count($batch) >= 100) {
            $lines[] = 'INSERT INTO ' . identifier($table) . ' (' . $columnSql . ') VALUES' . "\n" . implode(",\n", $batch) . ';';
            $batch = [];
        }
    }

    if ($batch !== []) {
        $lines[] = 'INSERT INTO ' . identifier($table) . ' (' . $columnSql . ') VALUES' . "\n" . implode(",\n", $batch) . ';';
    }
}

function sql_dump(PDO $pdo, string $database, array $tables): string
{
    @set_time_limit(0);

    $lines = [
        '-- SharkDB SQL Export',
        '-- Database: ' . $database,
        '-- Generated: ' . date(DATE_ATOM),
        '',
        'SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";',
        'SET FOREIGN_KEY_CHECKS = 0;',
        'START TRANSACTION;',
        '',
    ];

    foreach ($tables as $table) {
        $name = (string)$table['TABLE_NAME'];
        $type = strtoupper((string)($table['TABLE_TYPE'] ?? 'BASE TABLE'));
        $isView = str_contains($type, 'VIEW');

        $lines[] = '-- --------------------------------------------------------';
        $lines[] = '-- ' . ($isView ? 'View' : 'Table') . ': ' . $name;
        $lines[] = '';
        $lines[] = ($isView ? 'DROP VIEW IF EXISTS ' : 'DROP TABLE IF EXISTS ') . identifier($name) . ';';
        $lines[] = create_statement($pdo, $name) . ';';

        if (!$isView) {
            append_table_rows($pdo, $name, $lines);
        }

        $lines[] = '';
    }

    $lines[] = 'COMMIT;';
    $lines[] = 'SET FOREIGN_KEY_CHECKS = 1;';
    $lines[] = '';

    return implode("\n", $lines);
}

function uploaded_sql(): string
{
    $file = $_FILES['sqlFile'] ?? null;
    if (!is_array($file) || ($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        throw new ApiError('Choose a valid SQL file to import.');
    }

    $name = (string)($file['name'] ?? 'upload.sql');
    if (!preg_match('/\.(sql|txt)$/i', $name)) {
        throw new ApiError('Only .sql or .txt files can be imported.');
    }

    $sql = file_get_contents((string)$file['tmp_name']);
    if ($sql === false || trim($sql) === '') {
        throw new ApiError('The uploaded SQL file is empty.');
    }

    return $sql;
}

function strip_statement_delimiter(string $statement, string $delimiter): string
{
    $trimmed = rtrim($statement);

    return substr($trimmed, 0, -strlen($delimiter));
}

function split_sql_statements(string $sql): array
{
    $delimiter = ';';
    $buffer = '';
    $statements = [];
    $lines = preg_split('/\R/', $sql) ?: [];

    foreach ($lines as $line) {
        if (trim($buffer) === '' && preg_match('/^\s*DELIMITER\s+(\S+)\s*$/i', $line, $match)) {
            $delimiter = $match[1];
            continue;
        }

        $trimmedLine = trim($line);
        if (trim($buffer) === '' && ($trimmedLine === '' || str_starts_with($trimmedLine, '--') || str_starts_with($trimmedLine, '#'))) {
            continue;
        }

        $buffer .= $line . "\n";
        if (str_ends_with(rtrim($buffer), $delimiter)) {
            $statement = trim(strip_statement_delimiter($buffer, $delimiter));
            if ($statement !== '') {
                $statements[] = $statement;
            }
            $buffer = '';
        }
    }

    $tail = trim($buffer);
    if ($tail !== '') {
        $statements[] = $tail;
    }

    return $statements;
}

function import_sql(PDO $pdo, string $sql): int
{
    @set_time_limit(0);

    $statements = split_sql_statements($sql);
    if ($statements === []) {
        throw new ApiError('No SQL statements were found in the uploaded file.');
    }

    $count = 0;
    $pdo->exec('SET FOREIGN_KEY_CHECKS = 0');
    try {
        foreach ($statements as $statement) {
            $pdo->exec($statement);
            $count++;
        }
    } finally {
        $pdo->exec('SET FOREIGN_KEY_CHECKS = 1');
    }

    return $count;
}

try {
    $input = body();
    $action = $_GET['action'] ?? $input['action'] ?? 'status';

    if ($action === 'connect') {
        $host = require_text($input, 'host');
        $user = require_text($input, 'user');
        $port = (int)($input['port'] ?? 3306);
        $password = (string)($input['password'] ?? '');

        $dsn = sprintf('mysql:host=%s;port=%d;charset=utf8mb4', $host, $port);
        $probe = new PDO($dsn, $user, $password, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
        $version = (string)$probe->query('SELECT VERSION() AS version')->fetch()['version'];

        $_SESSION['sharkdb_connection'] = [
            'host' => $host,
            'port' => $port,
            'user' => $user,
            'password' => $password,
            'database' => '',
        ];

        respond(['ok' => true, 'version' => $version]);
    }

    if ($action === 'disconnect') {
        unset($_SESSION['sharkdb_connection']);
        respond(['ok' => true]);
    }

    if ($action === 'status' && !isset($_SESSION['sharkdb_connection'])) {
        respond(['ok' => true, 'connected' => false]);
    }

    $pdo = pdo();
    $config = $_SESSION['sharkdb_connection'];

    if ($action === 'status') {
        respond([
            'ok' => true,
            'connected' => true,
            'host' => $config['host'],
            'port' => $config['port'],
            'user' => $config['user'],
            'database' => $config['database'],
        ]);
    }

    if ($action === 'databases') {
        $rows = $pdo->query('SHOW DATABASES')->fetchAll(PDO::FETCH_NUM);
        respond(['ok' => true, 'databases' => array_map(static fn (array $row): string => $row[0], $rows)]);
    }

    if ($action === 'useDatabase') {
        $database = require_text($input, 'database');
        select_database($pdo, $database);
        $_SESSION['sharkdb_connection']['database'] = $database;
        respond(['ok' => true, 'database' => $database]);
    }

    $database = require_text($input + $_GET, 'database');
    select_database($pdo, $database);

    if ($action === 'tables') {
        $stmt = $pdo->prepare(
            'SELECT TABLE_NAME, TABLE_ROWS, ENGINE, DATA_LENGTH, CREATE_TIME, UPDATE_TIME
             FROM INFORMATION_SCHEMA.TABLES
             WHERE TABLE_SCHEMA = ?
             ORDER BY TABLE_NAME'
        );
        $stmt->execute([$database]);
        respond(['ok' => true, 'tables' => $stmt->fetchAll()]);
    }

    if ($action === 'columns') {
        $table = require_text($input + $_GET, 'table');
        respond(['ok' => true, 'columns' => table_columns($pdo, $database, $table), 'primaryKeys' => primary_keys($pdo, $database, $table)]);
    }

    if ($action === 'exportSql') {
        $scope = (string)($input['scope'] ?? 'database');
        $tableName = $scope === 'table' ? require_text($input, 'table') : '';
        $tables = $scope === 'table'
            ? [database_table($pdo, $database, $tableName)]
            : database_tables($pdo, $database);

        if ($tables === []) {
            throw new ApiError('There are no tables to export.');
        }

        $name = $scope === 'table'
            ? export_filename($database . '_' . $tableName)
            : export_filename($database);
        $sql = sql_dump($pdo, $database, $tables);

        header_remove('Content-Type');
        header('Content-Type: application/sql; charset=utf-8');
        header('Content-Disposition: attachment; filename="' . $name . '.sql"');
        header('Content-Length: ' . strlen($sql));
        echo $sql;
        exit;
    }

    if ($action === 'importSql') {
        $scope = (string)($input['scope'] ?? 'database');
        if ($scope === 'table') {
            database_table($pdo, $database, require_text($input, 'table'));
        }

        $count = import_sql($pdo, uploaded_sql());
        respond(['ok' => true, 'statements' => $count]);
    }

    if ($action === 'createTable') {
        $table = require_text($input, 'table');
        $columns = $input['columns'] ?? [];
        if (!is_array($columns) || $columns === []) {
            throw new ApiError('Add at least one column.');
        }

        $definitions = [];
        $primary = [];
        foreach ($columns as $column) {
            if (!is_array($column)) {
                throw new ApiError('Invalid column definition.');
            }

            $name = require_text($column, 'name');
            $definition = identifier($name) . ' ' . column_type((string)($column['type'] ?? 'VARCHAR(255)'));
            $definition .= !empty($column['nullable']) ? ' NULL' : ' NOT NULL';
            if (!empty($column['autoIncrement'])) {
                $definition .= ' AUTO_INCREMENT';
            }
            if (array_key_exists('default', $column) && trim((string)$column['default']) !== '') {
                $definition .= ' DEFAULT ' . $pdo->quote((string)$column['default']);
            }
            if (!empty($column['primary'])) {
                $primary[] = identifier($name);
            }

            $definitions[] = $definition;
        }

        if ($primary !== []) {
            $definitions[] = 'PRIMARY KEY (' . implode(', ', $primary) . ')';
        }

        $pdo->exec('CREATE TABLE ' . identifier($table) . ' (' . implode(', ', $definitions) . ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
        respond(['ok' => true]);
    }

    if ($action === 'renameTable') {
        $table = require_text($input, 'table');
        $newTable = require_text($input, 'newTable');
        $pdo->exec('RENAME TABLE ' . identifier($table) . ' TO ' . identifier($newTable));
        respond(['ok' => true]);
    }

    if ($action === 'dropTable') {
        $table = require_text($input, 'table');
        $pdo->exec('DROP TABLE ' . identifier($table));
        respond(['ok' => true]);
    }

    if ($action === 'rows') {
        $table = require_text($input + $_GET, 'table');
        $page = max(1, (int)($input['page'] ?? $_GET['page'] ?? 1));
        $limit = min(200, max(10, (int)($input['limit'] ?? $_GET['limit'] ?? 50)));
        $offset = ($page - 1) * $limit;
        $search = trim((string)($input['search'] ?? $_GET['search'] ?? ''));
        $columns = table_columns($pdo, $database, $table);
        $where = '';
        $params = [];

        if ($search !== '' && $columns !== []) {
            $searchable = array_slice(array_column($columns, 'COLUMN_NAME'), 0, 12);
            $where = ' WHERE ' . implode(' OR ', array_map(static fn (string $column): string => 'CAST(' . identifier($column) . ' AS CHAR) LIKE ?', $searchable));
            $params = array_fill(0, count($searchable), '%' . $search . '%');
        }

        $count = $pdo->prepare('SELECT COUNT(*) AS total FROM ' . identifier($table) . $where);
        $count->execute($params);
        $total = (int)$count->fetch()['total'];

        $stmt = $pdo->prepare('SELECT * FROM ' . identifier($table) . $where . ' LIMIT ' . $limit . ' OFFSET ' . $offset);
        $stmt->execute($params);

        respond([
            'ok' => true,
            'rows' => $stmt->fetchAll(),
            'columns' => $columns,
            'primaryKeys' => primary_keys($pdo, $database, $table),
            'page' => $page,
            'limit' => $limit,
            'total' => $total,
        ]);
    }

    if ($action === 'insert') {
        $table = require_text($input, 'table');
        $row = $input['row'] ?? [];
        if (!is_array($row) || $row === []) {
            throw new ApiError('Insert row cannot be empty.');
        }

        $clean = array_filter($row, static fn ($value): bool => $value !== '__SHARKDB_NULL_SENTINEL__');
        $columns = array_keys($clean);
        $sql = 'INSERT INTO ' . identifier($table)
            . ' (' . implode(', ', array_map('identifier', $columns)) . ') VALUES ('
            . implode(', ', array_fill(0, count($columns), '?')) . ')';
        $stmt = $pdo->prepare($sql);
        $stmt->execute(array_values($clean));

        respond(['ok' => true, 'affectedRows' => $stmt->rowCount(), 'insertId' => $pdo->lastInsertId()]);
    }

    if ($action === 'update') {
        $table = require_text($input, 'table');
        $original = $input['original'] ?? [];
        $row = $input['row'] ?? [];
        if (!is_array($original) || !is_array($row)) {
            throw new ApiError('Invalid update payload.');
        }

        $keys = primary_keys($pdo, $database, $table);
        [$where, $whereValues] = mutation_where($keys, $original);
        $updates = [];
        $values = [];
        foreach ($row as $column => $value) {
            if (in_array($column, $keys, true)) {
                continue;
            }
            $updates[] = identifier((string)$column) . ' = ?';
            $values[] = $value;
        }
        if ($updates === []) {
            throw new ApiError('No editable values were submitted.');
        }

        $stmt = $pdo->prepare('UPDATE ' . identifier($table) . ' SET ' . implode(', ', $updates) . ' WHERE ' . $where);
        $stmt->execute([...$values, ...$whereValues]);
        respond(['ok' => true, 'affectedRows' => $stmt->rowCount()]);
    }

    if ($action === 'delete') {
        $table = require_text($input, 'table');
        $row = $input['row'] ?? [];
        if (!is_array($row)) {
            throw new ApiError('Invalid delete payload.');
        }

        [$where, $values] = mutation_where(primary_keys($pdo, $database, $table), $row);
        $stmt = $pdo->prepare('DELETE FROM ' . identifier($table) . ' WHERE ' . $where . ' LIMIT 1');
        $stmt->execute($values);
        respond(['ok' => true, 'affectedRows' => $stmt->rowCount()]);
    }

    if ($action === 'query') {
        $sql = trim((string)($input['sql'] ?? ''));
        if ($sql === '') {
            throw new ApiError('Query cannot be empty.');
        }

        $start = microtime(true);
        $stmt = $pdo->prepare($sql);
        $stmt->execute();
        $elapsed = round((microtime(true) - $start) * 1000, 2);

        if ($stmt->columnCount() > 0) {
            respond(['ok' => true, 'rows' => $stmt->fetchAll(), 'affectedRows' => $stmt->rowCount(), 'elapsedMs' => $elapsed]);
        }

        respond(['ok' => true, 'rows' => [], 'affectedRows' => $stmt->rowCount(), 'elapsedMs' => $elapsed]);
    }

    throw new ApiError('Unknown action.');
} catch (ApiError $error) {
    http_response_code($error->status());
    respond(['ok' => false, 'error' => $error->getMessage()]);
} catch (Throwable $error) {
    http_response_code(500);
    respond(['ok' => false, 'error' => $error->getMessage()]);
}
