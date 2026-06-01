import { createApp } from 'vue';

const iconPaths = Object.freeze({
  alertCircle: '<circle cx="12" cy="12" r="10"></circle><path d="M12 8v4"></path><path d="M12 16h.01"></path>',
  arrowLeft: '<path d="m12 19-7-7 7-7"></path><path d="M19 12H5"></path>',
  arrowRight: '<path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path>',
  checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><path d="m9 11 3 3L22 4"></path>',
  chevronDown: '<path d="m6 9 6 6 6-6"></path>',
  chevronRight: '<path d="m9 18 6-6-6-6"></path>',
  columns: '<rect width="18" height="18" x="3" y="3" rx="2"></rect><path d="M12 3v18"></path>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"></path><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"></path>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="M7 10l5 5 5-5"></path><path d="M12 15V3"></path>',
  hash: '<path d="M4 9h16"></path><path d="M4 15h16"></path><path d="M10 3 8 21"></path><path d="M16 3l-2 18"></path>',
  info: '<circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path>',
  keyRound: '<path d="M2.6 17.4A2 2 0 0 0 2 18.8V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.2a2 2 0 0 0 1.4-.6l.8-.8a6.5 6.5 0 1 0-4-4z"></path><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"></circle>',
  layout: '<rect width="7" height="9" x="3" y="3" rx="1"></rect><rect width="7" height="5" x="14" y="3" rx="1"></rect><rect width="7" height="9" x="14" y="12" rx="1"></rect><rect width="7" height="5" x="3" y="16" rx="1"></rect>',
  loader: '<path d="M21 12a9 9 0 1 1-6.2-8.6"></path>',
  logIn: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path><path d="m10 17 5-5-5-5"></path><path d="M15 12H3"></path>',
  logOut: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><path d="m16 17 5-5-5-5"></path><path d="M21 12H9"></path>',
  pencil: '<path d="M21.2 6.8 17.2 2.8a2 2 0 0 0-2.8 0L3.8 13.4a2 2 0 0 0-.5.9L2 22l7.7-1.3a2 2 0 0 0 .9-.5z"></path><path d="m14 4 6 6"></path>',
  play: '<polygon points="6 3 20 12 6 21 6 3"></polygon>',
  plus: '<path d="M5 12h14"></path><path d="M12 5v14"></path>',
  refresh: '<path d="M3 12a9 9 0 0 1 15.7-6L21 8"></path><path d="M21 3v5h-5"></path><path d="M21 12a9 9 0 0 1-15.7 6L3 16"></path><path d="M3 21v-5h5"></path>',
  save: '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"></path><path d="M17 21v-7H7v7"></path><path d="M7 3v5h8"></path>',
  search: '<circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path>',
  server: '<rect width="20" height="8" x="2" y="2" rx="2"></rect><rect width="20" height="8" x="2" y="14" rx="2"></rect><path d="M6 6h.01"></path><path d="M6 18h.01"></path>',
  table: '<rect width="18" height="18" x="3" y="3" rx="2"></rect><path d="M3 9h18"></path><path d="M3 15h18"></path><path d="M12 3v18"></path>',
  terminal: '<path d="m4 17 6-6-6-6"></path><path d="M12 19h8"></path>',
  trash: '<path d="M3 6h18"></path><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><path d="m19 6-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m17 8-5-5-5 5"></path><path d="M12 3v12"></path>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>',
  x: '<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>',
});

const UiIcon = {
  props: {
    name: { type: String, required: true },
  },
  computed: {
    svg() {
      return iconPaths[this.name] || iconPaths.database;
    },
  },
  template: `
    <svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" v-html="svg"></svg>
  `,
};

const api = async (action, payload = {}) => {
  const response = await fetch(`api.php?action=${encodeURIComponent(action)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!data.ok) throw new Error(data.error || 'Request failed');
  return data;
};

const apiUpload = async (action, payload, file) => {
  const form = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      form.append(key, value);
    }
  });
  form.append('sqlFile', file);

  const response = await fetch(`api.php?action=${encodeURIComponent(action)}`, {
    method: 'POST',
    body: form,
  });
  const data = await response.json();
  if (!data.ok) throw new Error(data.error || 'Request failed');
  return data;
};

const apiDownload = async (action, payload = {}) => {
  const response = await fetch(`api.php?action=${encodeURIComponent(action)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || 'Download failed');
  }

  const blob = await response.blob();
  const disposition = response.headers.get('Content-Disposition') || '';
  const filename = disposition.match(/filename="([^"]+)"/i)?.[1] || 'sharkdb-export.sql';
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return filename;
};

const clone = (value) => JSON.parse(JSON.stringify(value));

createApp({
  components: { UiIcon },
  data() {
    return {
      connection: { host: '127.0.0.1', port: 3306, user: 'root', password: '' },
      session: { connected: false, database: '' },
      databases: [],
      databaseTables: {},
      tables: [],
      table: '',
      rows: [],
      columns: [],
      primaryKeys: [],
      page: 1,
      limit: 50,
      total: 0,
      search: '',
      query: 'SELECT VERSION() AS version;',
      queryRows: [],
      queryMeta: null,
      rowComposer: null,
      tableDesigner: null,
      appInfo: {
        name: 'SharkDB',
        version: 'v1.0.0',
        owner: 'KATHEESKUMAR. S',
        email: 'katheeskumar@icloud.com',
        website: 'https://katheesh.js.org',
        websiteLabel: 'katheesh.js.org',
      },
      message: '',
      error: '',
      loading: false,
      view: 'browse',
    };
  },
  computed: {
    visibleColumnNames() {
      return this.columns.map((column) => column.COLUMN_NAME);
    },
    queryColumns() {
      return this.queryRows.length ? Object.keys(this.queryRows[0]) : [];
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.total / this.limit));
    },
    canEditRows() {
      return this.primaryKeys.length > 0;
    },
    selectedDatabaseTables() {
      return this.databaseTables[this.session.database] || [];
    },
    recordColumns() {
      if (!this.rowComposer) return this.visibleColumnNames;
      if (this.rowComposer.mode === 'edit') return this.visibleColumnNames;

      return this.columns
        .filter((column) => !String(column.EXTRA || '').includes('auto_increment'))
        .map((column) => column.COLUMN_NAME);
    },
  },
  async mounted() {
    await this.checkStatus();
  },
  methods: {
    async run(task, success = '') {
      this.loading = true;
      this.error = '';
      this.message = '';
      try {
        const result = await task();
        if (success) this.message = success;
        return result;
      } catch (error) {
        this.error = error.message;
        return null;
      } finally {
        this.loading = false;
      }
    },
    async checkStatus() {
      await this.run(async () => {
        const status = await api('status');
        if (!status.connected) return;
        this.session = { ...status, connected: true };
        await this.loadDatabases();
        if (status.database) await this.selectDatabase(status.database);
      });
    },
    async connect() {
      await this.run(async () => {
        const result = await api('connect', this.connection);
        this.session.connected = true;
        this.message = `Connected to MySQL ${result.version}`;
        await this.loadDatabases();
      });
    },
    async disconnect() {
      await this.run(async () => {
        await api('disconnect');
        this.session = { connected: false, database: '' };
        this.databases = [];
        this.databaseTables = {};
        this.tables = [];
        this.table = '';
        this.rows = [];
        this.resetPanels();
      }, 'Disconnected');
    },
    async loadDatabases() {
      const data = await api('databases');
      this.databases = data.databases;
    },
    async selectDatabase(database) {
      await this.run(async () => {
        await api('useDatabase', { database });
        this.session.database = database;
        this.table = '';
        this.rows = [];
        this.columns = [];
        this.primaryKeys = [];
        this.view = 'browse';
        this.resetPanels();
        await this.loadTables(database);
      });
    },
    async loadTables(database = this.session.database) {
      if (!database) return;
      const data = await api('tables', { database });
      this.databaseTables = { ...this.databaseTables, [database]: data.tables };
      if (database === this.session.database) {
        this.tables = data.tables;
      }
    },
    async selectTable(table) {
      this.table = table;
      this.page = 1;
      this.view = 'browse';
      this.resetPanels();
      await this.loadRows();
    },
    async loadRows() {
      if (!this.session.database || !this.table) return;
      await this.run(async () => {
        const data = await api('rows', {
          database: this.session.database,
          table: this.table,
          page: this.page,
          limit: this.limit,
          search: this.search,
        });
        this.rows = data.rows;
        this.columns = data.columns;
        this.primaryKeys = data.primaryKeys;
        this.total = data.total;
      });
    },
    async refreshTable() {
      await Promise.all([this.loadTables(), this.loadRows()]);
      this.message = 'Table refreshed';
    },
    async changePage(offset) {
      this.page = Math.min(this.totalPages, Math.max(1, this.page + offset));
      await this.loadRows();
    },
    resetPanels() {
      this.rowComposer = null;
      this.tableDesigner = null;
    },
    openInsert() {
      const row = {};
      this.columns.forEach((column) => {
        if (!String(column.EXTRA || '').includes('auto_increment')) {
          row[column.COLUMN_NAME] = '';
        }
      });
      this.rowComposer = { mode: 'insert', row };
    },
    openEdit(row) {
      this.rowComposer = {
        mode: 'edit',
        original: clone(row),
        row: clone(row),
      };
    },
    async saveRecord() {
      if (!this.rowComposer) return;
      const isEdit = this.rowComposer.mode === 'edit';
      await this.run(async () => {
        if (isEdit) {
          await api('update', {
            database: this.session.database,
            table: this.table,
            original: this.rowComposer.original,
            row: this.rowComposer.row,
          });
        } else {
          await api('insert', {
            database: this.session.database,
            table: this.table,
            row: this.rowComposer.row,
          });
        }
        this.rowComposer = null;
        await this.loadRows();
      }, isEdit ? 'Record updated' : 'Record inserted');
    },
    async deleteRecord(row) {
      if (!confirm(`Delete one row from ${this.table}?`)) return;
      await this.run(async () => {
        await api('delete', { database: this.session.database, table: this.table, row });
        await this.loadRows();
      }, 'Record deleted');
    },
    openCreateTable(database = this.session.database) {
      if (!database) return;
      if (database !== this.session.database) this.selectDatabase(database);
      this.table = '';
      this.view = 'design';
      this.rowComposer = null;
      this.tableDesigner = {
        mode: 'create',
        name: 'new_table',
        original: '',
        columns: [
          { name: 'id', type: 'INT', nullable: false, primary: true, autoIncrement: true, default: '' },
          { name: 'name', type: 'VARCHAR(255)', nullable: true, primary: false, autoIncrement: false, default: '' },
        ],
      };
    },
    openRenameTable(table = this.table) {
      if (!table) return;
      this.view = 'design';
      this.rowComposer = null;
      this.tableDesigner = {
        mode: 'rename',
        name: table,
        original: table,
        columns: [],
      };
    },
    addDesignColumn() {
      this.tableDesigner.columns.push({
        name: '',
        type: 'VARCHAR(255)',
        nullable: true,
        primary: false,
        autoIncrement: false,
        default: '',
      });
    },
    removeDesignColumn(index) {
      this.tableDesigner.columns.splice(index, 1);
    },
    async saveTableDesign() {
      if (!this.tableDesigner) return;
      const isCreate = this.tableDesigner.mode === 'create';
      await this.run(async () => {
        if (isCreate) {
          await api('createTable', {
            database: this.session.database,
            table: this.tableDesigner.name,
            columns: this.tableDesigner.columns,
          });
          this.table = this.tableDesigner.name;
        } else {
          await api('renameTable', {
            database: this.session.database,
            table: this.tableDesigner.original,
            newTable: this.tableDesigner.name,
          });
          this.table = this.tableDesigner.name;
        }
        this.tableDesigner = null;
        await this.loadTables();
        await this.loadRows();
        this.view = 'browse';
      }, isCreate ? 'Table created' : 'Table renamed');
    },
    async dropTable(table = this.table) {
      if (!table || !confirm(`Drop table ${table}? This cannot be undone.`)) return;
      await this.run(async () => {
        await api('dropTable', { database: this.session.database, table });
        if (this.table === table) {
          this.table = '';
          this.rows = [];
          this.columns = [];
          this.primaryKeys = [];
        }
        this.resetPanels();
        await this.loadTables();
      }, 'Table deleted');
    },
    async runQuery() {
      await this.run(async () => {
        const data = await api('query', { database: this.session.database, sql: this.query });
        this.queryRows = data.rows;
        this.queryMeta = { affectedRows: data.affectedRows, elapsedMs: data.elapsedMs };
      }, 'Query executed');
    },
    async exportDatabase() {
      if (!this.session.database) return;
      await this.run(async () => {
        await apiDownload('exportSql', {
          database: this.session.database,
          scope: 'database',
        });
      }, 'Database export downloaded');
    },
    async exportTable() {
      if (!this.session.database || !this.table) return;
      await this.run(async () => {
        await apiDownload('exportSql', {
          database: this.session.database,
          scope: 'table',
          table: this.table,
        });
      }, 'Table export downloaded');
    },
    async importSql(event, scope) {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file || !this.session.database) return;

      const table = scope === 'table' ? this.table : '';
      if (scope === 'table' && !table) return;

      const target = scope === 'table' ? `${this.session.database}.${table}` : this.session.database;
      if (!confirm(`Import ${file.name} into ${target}? This will execute SQL from the file.`)) return;

      await this.run(async () => {
        const result = await apiUpload('importSql', {
          database: this.session.database,
          scope,
          table,
        }, file);
        await this.loadTables();
        if (this.table) await this.loadRows();
        this.message = `Imported ${result.statements} statements into ${target}`;
      });
    },
    formatBytes(value) {
      const bytes = Number(value || 0);
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
    },
    display(value) {
      if (value === null) return 'NULL';
      if (value === '') return 'empty';
      return value;
    },
  },
  template: `
    <main class="shell">
      <aside class="sidebar">
        <div class="brand">
          <span class="mark"><ui-icon name="database"></ui-icon></span>
          <div>
            <strong>SharkDB</strong>
            <small>MySQL control panel</small>
          </div>
        </div>

        <form v-if="!session.connected" class="login" @submit.prevent="connect">
          <label><span class="field-label"><ui-icon name="server"></ui-icon>Host</span><input v-model="connection.host" autocomplete="off"></label>
          <label><span class="field-label"><ui-icon name="hash"></ui-icon>Port</span><input v-model.number="connection.port" type="number"></label>
          <label><span class="field-label"><ui-icon name="user"></ui-icon>User</span><input v-model="connection.user" autocomplete="username"></label>
          <label><span class="field-label"><ui-icon name="keyRound"></ui-icon>Password</span><input v-model="connection.password" type="password" autocomplete="current-password"></label>
          <button class="primary" :disabled="loading"><ui-icon name="logIn"></ui-icon>Connect</button>
        </form>

        <template v-else>
          <div class="session">
            <span><ui-icon name="server"></ui-icon>{{ session.user }}@{{ session.host }}</span>
            <button class="ghost" @click="disconnect"><ui-icon name="logOut"></ui-icon>Disconnect</button>
          </div>

          <div class="tree">
            <div
              v-for="database in databases"
              :key="database"
              class="tree-db"
              :class="{ expanded: session.database === database }"
            >
              <button class="tree-db-row" @click="selectDatabase(database)">
                <ui-icon class="chevron" :name="session.database === database ? 'chevronDown' : 'chevronRight'"></ui-icon>
                <ui-icon name="database"></ui-icon>
                <span class="db-name">{{ database }}</span>
                <span class="count" v-if="databaseTables[database]">{{ databaseTables[database].length }}</span>
              </button>
              <div class="tree-branch" v-if="session.database === database">
                <button class="tree-action" @click="openCreateTable(database)"><ui-icon name="plus"></ui-icon>Create table</button>
                <button
                  v-for="item in selectedDatabaseTables"
                  :key="item.TABLE_NAME"
                  class="tree-table"
                  :class="{ active: table === item.TABLE_NAME }"
                  @click="selectTable(item.TABLE_NAME)"
                >
                  <ui-icon name="table"></ui-icon>
                  <span>{{ item.TABLE_NAME }}</span>
                  <small>{{ item.TABLE_ROWS ?? 0 }}</small>
                </button>
              </div>
            </div>
          </div>
        </template>

        <div class="app-info">
          <button class="app-info-trigger" type="button" aria-describedby="app-info-card">
            <ui-icon name="info"></ui-icon>
            <span>App Info</span>
          </button>
          <div id="app-info-card" class="app-info-card" role="tooltip">
            <div class="app-info-head">
              <strong>{{ appInfo.name }}</strong>
              <span>{{ appInfo.version }}</span>
            </div>
            <p>{{ appInfo.owner }}</p>
            <a :href="'mailto:' + appInfo.email">{{ appInfo.email }}</a>
            <a :href="appInfo.website" target="_blank" rel="noreferrer">{{ appInfo.websiteLabel }}</a>
          </div>
        </div>
      </aside>

      <section class="workspace">
        <header class="topbar">
          <div>
            <p>{{ session.database || 'No database selected' }}</p>
            <h1>{{ tableDesigner ? (tableDesigner.mode === 'create' ? 'Create table' : 'Edit table') : (table || 'Connect to a MySQL database') }}</h1>
          </div>
          <div class="status">
            <span v-if="loading"><ui-icon class="spin" name="loader"></ui-icon>Working...</span>
            <span class="ok" v-if="message"><ui-icon name="checkCircle"></ui-icon>{{ message }}</span>
            <span class="bad" v-if="error"><ui-icon name="alertCircle"></ui-icon>{{ error }}</span>
          </div>
        </header>

        <section v-if="session.connected && session.database" class="tabs">
          <button :class="{ active: view === 'browse' }" @click="view = 'browse'; tableDesigner = null"><ui-icon name="layout"></ui-icon>Browse</button>
          <button :class="{ active: view === 'structure' }" :disabled="!table" @click="view = 'structure'; tableDesigner = null"><ui-icon name="columns"></ui-icon>Structure</button>
          <button :class="{ active: view === 'sql' }" @click="view = 'sql'; tableDesigner = null"><ui-icon name="terminal"></ui-icon>SQL</button>
          <button :class="{ active: view === 'transfer' }" @click="view = 'transfer'; tableDesigner = null"><ui-icon name="download"></ui-icon>Transfer</button>
          <button :class="{ active: view === 'design' }" @click="openCreateTable()"><ui-icon name="plus"></ui-icon>Create</button>
        </section>

        <section v-if="!session.connected" class="empty">
          <div class="empty-mark"><ui-icon name="terminal"></ui-icon></div>
          <h2>Minimal database control, without the clutter.</h2>
          <p>Connect with a MySQL user, choose a database, browse tables, edit keyed rows, and run SQL from one dark workspace.</p>
        </section>

        <section v-else-if="view === 'design' && tableDesigner" class="panel design-panel">
          <div class="design-hero">
            <div>
              <span class="eyebrow">{{ tableDesigner.mode === 'create' ? 'New table' : 'Rename table' }}</span>
              <input class="name-input" v-model="tableDesigner.name" placeholder="table_name">
            </div>
            <div class="hero-actions">
              <button @click="tableDesigner = null; view = table ? 'browse' : 'browse'"><ui-icon name="x"></ui-icon>Cancel</button>
              <button class="primary" @click="saveTableDesign"><ui-icon name="save"></ui-icon>Save table</button>
            </div>
          </div>

          <div v-if="tableDesigner.mode === 'create'" class="column-designer">
            <div class="column-row column-head">
              <span>Name</span>
              <span>Type</span>
              <span>Default</span>
              <span>Options</span>
              <span></span>
            </div>
            <div class="column-row" v-for="(column, index) in tableDesigner.columns" :key="index">
              <input v-model="column.name" placeholder="column_name">
              <input v-model="column.type" placeholder="VARCHAR(255)">
              <input v-model="column.default" placeholder="none">
              <div class="checks">
                <label><input type="checkbox" v-model="column.nullable"> Null</label>
                <label><input type="checkbox" v-model="column.primary"> PK</label>
                <label><input type="checkbox" v-model="column.autoIncrement"> AI</label>
              </div>
              <button class="icon danger" title="Remove column" aria-label="Remove column" @click="removeDesignColumn(index)"><ui-icon name="x"></ui-icon></button>
            </div>
            <button class="add-line" @click="addDesignColumn"><ui-icon name="plus"></ui-icon>Add column</button>
          </div>

          <p v-else class="rename-note">Rename keeps data and structure intact. Use delete only when the table is no longer needed.</p>
        </section>

        <section v-else-if="view === 'sql' && session.database" class="panel sql-panel">
          <textarea v-model="query" spellcheck="false"></textarea>
          <div class="toolbar end">
            <button class="primary" @click="runQuery"><ui-icon name="play"></ui-icon>Run SQL</button>
          </div>
          <p class="meta" v-if="queryMeta">{{ queryMeta.affectedRows }} affected · {{ queryMeta.elapsedMs }} ms</p>
          <div class="table-wrap compact" v-if="queryRows.length">
            <table>
              <thead>
                <tr><th v-for="column in queryColumns" :key="column">{{ column }}</th></tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in queryRows" :key="index">
                  <td v-for="column in queryColumns" :key="column">{{ display(row[column]) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section v-else-if="view === 'transfer' && session.database" class="panel transfer-panel">
          <div class="transfer-grid">
            <article class="transfer-card">
              <div class="transfer-title">
                <span class="transfer-mark"><ui-icon name="database"></ui-icon></span>
                <div>
                  <span class="eyebrow">Database SQL</span>
                  <strong>{{ session.database }}</strong>
                </div>
              </div>
              <div class="transfer-actions">
                <button class="primary" @click="exportDatabase"><ui-icon name="download"></ui-icon>Export database</button>
                <label class="file-action">
                  <input type="file" accept=".sql,.txt,application/sql,text/plain" :disabled="loading" @change="importSql($event, 'database')">
                  <ui-icon name="upload"></ui-icon>
                  Import database
                </label>
              </div>
            </article>

            <article class="transfer-card" :class="{ muted: !table }">
              <div class="transfer-title">
                <span class="transfer-mark"><ui-icon name="table"></ui-icon></span>
                <div>
                  <span class="eyebrow">Table SQL</span>
                  <strong>{{ table || 'No table selected' }}</strong>
                </div>
              </div>
              <div class="transfer-actions">
                <button class="primary" :disabled="!table" @click="exportTable"><ui-icon name="download"></ui-icon>Export table</button>
                <label class="file-action" :class="{ disabled: !table || loading }">
                  <input type="file" accept=".sql,.txt,application/sql,text/plain" :disabled="!table || loading" @change="importSql($event, 'table')">
                  <ui-icon name="upload"></ui-icon>
                  Import table
                </label>
              </div>
            </article>
          </div>
        </section>

        <section v-else-if="session.database && !table" class="table-grid">
          <article v-for="item in tables" :key="item.TABLE_NAME" class="table-card" @click="selectTable(item.TABLE_NAME)">
            <div class="table-card-title">
              <ui-icon name="table"></ui-icon>
              <strong>{{ item.TABLE_NAME }}</strong>
            </div>
            <span>{{ item.ENGINE || 'view' }}</span>
            <small>{{ item.TABLE_ROWS ?? 0 }} rows · {{ formatBytes(item.DATA_LENGTH) }}</small>
          </article>
        </section>

        <section v-else-if="table && view === 'browse'" class="panel">
          <div class="toolbar">
            <input v-model="search" placeholder="Search visible columns" @keyup.enter="page = 1; loadRows()">
            <button class="icon" title="Search" aria-label="Search" @click="page = 1; loadRows()"><ui-icon name="search"></ui-icon></button>
            <button class="icon" title="Refresh" aria-label="Refresh" @click="refreshTable"><ui-icon name="refresh"></ui-icon></button>
            <button class="primary" @click="openInsert"><ui-icon name="plus"></ui-icon>Insert</button>
            <button @click="openRenameTable()"><ui-icon name="pencil"></ui-icon>Edit table</button>
            <button class="danger" @click="dropTable()"><ui-icon name="trash"></ui-icon>Delete table</button>
          </div>

          <form v-if="rowComposer" class="record-stage" @submit.prevent="saveRecord">
            <div class="record-title">
              <div>
                <span class="eyebrow">{{ rowComposer.mode === 'edit' ? 'Editing row' : 'New row' }}</span>
                <strong>{{ table }}</strong>
              </div>
              <div>
                <button type="button" @click="rowComposer = null"><ui-icon name="x"></ui-icon>Cancel</button>
                <button class="primary"><ui-icon name="save"></ui-icon>Save row</button>
              </div>
            </div>
            <div class="record-grid">
              <label v-for="column in recordColumns" :key="column" :class="{ locked: rowComposer.mode === 'edit' && primaryKeys.includes(column) }">
                <span>{{ column }}</span>
                <input v-model="rowComposer.row[column]" :disabled="rowComposer.mode === 'edit' && primaryKeys.includes(column)">
              </label>
            </div>
          </form>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th class="actions">Actions</th>
                  <th v-for="column in visibleColumnNames" :key="column">{{ column }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in rows" :key="index">
                  <td class="actions">
                    <button class="mini" :disabled="!canEditRows" @click="openEdit(row)"><ui-icon name="pencil"></ui-icon>Edit</button>
                    <button class="mini danger" :disabled="!canEditRows" @click="deleteRecord(row)"><ui-icon name="trash"></ui-icon>Delete</button>
                  </td>
                  <td v-for="column in visibleColumnNames" :key="column" :class="{ nullish: row[column] === null || row[column] === '' }">
                    {{ display(row[column]) }}
                  </td>
                </tr>
                <tr v-if="!rows.length">
                  <td :colspan="visibleColumnNames.length + 1" class="blank">No rows found.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <footer class="pager">
            <span>{{ total }} rows · page {{ page }} / {{ totalPages }}</span>
            <div>
              <button @click="changePage(-1)" :disabled="page <= 1"><ui-icon name="arrowLeft"></ui-icon>Previous</button>
              <button @click="changePage(1)" :disabled="page >= totalPages">Next<ui-icon name="arrowRight"></ui-icon></button>
            </div>
          </footer>
        </section>

        <section v-else-if="table && view === 'structure'" class="panel">
          <div class="toolbar">
            <button @click="openRenameTable()"><ui-icon name="pencil"></ui-icon>Edit table</button>
            <button class="danger" @click="dropTable()"><ui-icon name="trash"></ui-icon>Delete table</button>
          </div>
          <div class="table-wrap compact">
            <table>
              <thead>
                <tr>
                  <th>Column</th>
                  <th>Type</th>
                  <th>Null</th>
                  <th>Key</th>
                  <th>Default</th>
                  <th>Extra</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="column in columns" :key="column.COLUMN_NAME">
                  <td>{{ column.COLUMN_NAME }}</td>
                  <td>{{ column.COLUMN_TYPE }}</td>
                  <td>{{ column.IS_NULLABLE }}</td>
                  <td>{{ column.COLUMN_KEY }}</td>
                  <td>{{ display(column.COLUMN_DEFAULT) }}</td>
                  <td>{{ column.EXTRA }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </main>
  `,
}).mount('#app');
