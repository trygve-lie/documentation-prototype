import { DatabaseSync } from 'node:sqlite';
import fp from 'fastify-plugin';
import { buildTree } from './tree.js';

export default fp(
  async (fastify, {} = {}) => {
    const db = new DatabaseSync(':memory:');

    db.exec(`
      CREATE TABLE documents (
        id      INTEGER PRIMARY KEY,
        path    TEXT UNIQUE NOT NULL,
        title   TEXT NOT NULL DEFAULT '',
        content TEXT NOT NULL
      );

      CREATE TABLE document_categories (
        document_id INTEGER NOT NULL REFERENCES documents(id),
        category    TEXT NOT NULL,
        PRIMARY KEY (document_id, category)
      );

      CREATE TABLE folder_meta (
        path     TEXT PRIMARY KEY,
        title    TEXT NOT NULL DEFAULT '',
        ordering TEXT NOT NULL DEFAULT '[]'
      );

      CREATE INDEX idx_document_categories_category ON document_categories(category);

      CREATE VIRTUAL TABLE documents_fts USING fts5(
        path,
        title,
        content,
        content='documents',
        content_rowid='id'
      );

      CREATE TRIGGER documents_ai AFTER INSERT ON documents BEGIN
        INSERT INTO documents_fts(rowid, path, title, content)
        VALUES (new.id, new.path, new.title, new.content);
      END;
    `);

    const stmtInsert             = db.prepare('INSERT INTO documents (path, title, content) VALUES (?, ?, ?)');
    const stmtInsertCategory     = db.prepare('INSERT INTO document_categories (document_id, category) VALUES (?, ?)');
    const stmtInsertFolderMeta   = db.prepare('INSERT OR REPLACE INTO folder_meta (path, title, ordering) VALUES (?, ?, ?)');
    const stmtGet                = db.prepare('SELECT id, title, content FROM documents WHERE path = ?');
    const stmtGetCategories      = db.prepare('SELECT category FROM document_categories WHERE document_id = ?');
    const stmtList               = db.prepare('SELECT path, title FROM documents WHERE path LIKE ? ORDER BY path');
    const stmtAll                = db.prepare('SELECT path, title FROM documents ORDER BY path');
    const stmtAllFolderMeta      = db.prepare('SELECT path, title, ordering FROM folder_meta');
    const stmtFolderMetaByPrefix = db.prepare(`SELECT path, title, ordering FROM folder_meta WHERE path = ? OR path LIKE ? || '/%'`);
    const stmtSearch             = db.prepare(`
      SELECT d.path, d.title, f.rank
      FROM documents_fts f
      JOIN documents d ON d.id = f.rowid
      WHERE documents_fts MATCH ?
      ORDER BY rank
    `);
    const stmtByCategory         = db.prepare(`
      SELECT d.path, d.title
      FROM documents d
      JOIN document_categories dc ON dc.document_id = d.id
      WHERE dc.category = ?
      ORDER BY d.path
    `);
    const stmtCategories         = db.prepare('SELECT DISTINCT category FROM document_categories ORDER BY category');
    const stmtCount              = db.prepare('SELECT COUNT(*) as count FROM documents');
    const stmtPaginate           = db.prepare(`
      SELECT d.path, d.title, d.content,
             GROUP_CONCAT(dc.category) as categories
      FROM documents d
      LEFT JOIN document_categories dc ON dc.document_id = d.id
      GROUP BY d.id
      ORDER BY d.path
      LIMIT ? OFFSET ?
    `);

    fastify.decorate('db', {
      insert(path, title, content, categories = []) {
        const { lastInsertRowid } = stmtInsert.run(path, title, content);
        for (const category of categories) {
          stmtInsertCategory.run(lastInsertRowid, category);
        }
      },
      insertFolderMeta(path, title, ordering = []) {
        stmtInsertFolderMeta.run(path, title, JSON.stringify(ordering));
      },
      get(path) {
        const row = stmtGet.get(path);
        if (!row) return undefined;
        const categories = stmtGetCategories.all(row.id).map(({ category }) => category);
        return { content: row.content, data: { title: row.title, categories } };
      },
      list(prefix) {
        return stmtList.all(`${prefix}/%`).map(({ path, title }) => ({ path, title }));
      },
      search(query = '') {
        return stmtSearch.all(query).map(({ path, title, rank }) => ({ path, title, rank }));
      },
      byCategory(category = '') {
        return stmtByCategory.all(category).map(({ path, title }) => ({ path, title }));
      },
      categories() {
        return stmtCategories.all().map(({ category }) => category);
      },
      paginate({ page = 0, limit = 20 } = {}) {
        const { count } = stmtCount.get();
        const rows = stmtPaginate.all(limit, page * limit);
        return {
          total: count,
          documents: rows.map(({ path, title, content, categories }) => ({
            path,
            title,
            content,
            categories: categories ? categories.split(',') : [],
          })),
        };
      },
      tree(prefix = '') {
        const docRows    = prefix ? stmtList.all(`${prefix}/%`) : stmtAll.all();
        const folderRows = prefix ? stmtFolderMetaByPrefix.all(prefix, prefix) : stmtAllFolderMeta.all();
        return buildTree(docRows, folderRows);
      },
    });
  },
  {
    fastify: '5',
    name: 'plugin-database',
  },
);
