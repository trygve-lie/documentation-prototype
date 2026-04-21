/**
 * @typedef {{ name: string, path: string, title: string, doc: { path: string, title: string } | null, children: Node[] }} Node
 */

/**
 * Creates a tree node. Title comes from folder metadata when available,
 * falling back to the bare path segment name.
 *
 * @param {Map<string, { title: string, ordering: string[] }>} folderMeta
 * @param {string} path - Full path of the node, e.g. 'docs/design'
 * @param {string} name - Rightmost path segment, e.g. 'design'
 * @returns {Node}
 */
const makeNode = (folderMeta, path, name) => {
  const meta = folderMeta.get(path);
  return { name, path, title: meta?.title || name, doc: null, children: [] };
};

/**
 * Sorts a children array in-place. Items named in `ordering` come first in
 * that order; any remaining children are appended alphabetically.
 *
 * @param {Node[]} children
 * @param {string[]} ordering - Ordered list of child names from _index.md front matter
 */
const sortChildren = (children, ordering) => {
  if (ordering.length === 0) {
    children.sort((a, b) => a.name.localeCompare(b.name));
    return;
  }
  const orderIndex = new Map(ordering.map((name, i) => [name.replace(/\.md$/i, ''), i]));
  children.sort((a, b) => {
    const ai = orderIndex.get(a.name) ?? Infinity;
    const bi = orderIndex.get(b.name) ?? Infinity;
    return ai !== bi ? ai - bi : a.name.localeCompare(b.name);
  });
};

/**
 * Builds an ordered tree from a flat list of documents and folder metadata.
 *
 * Ancestor nodes are created on-the-fly as each document path is walked, so
 * intermediate folders with no direct document still appear in the tree.
 * Parent–child links are established in the same pass.
 *
 * @param {{ path: string, title: string }[]} docRows - Flat document records
 * @param {{ path: string, title: string, ordering: string }[]} folderMetaRows - Records from the folder_meta table; ordering is a JSON-encoded string[]
 * @returns {Node[]} Top-level nodes, sorted alphabetically unless overridden by folder metadata
 */
export const buildTree = (docRows, folderMetaRows) => {
  const folderMeta = new Map(
    folderMetaRows.map(({ path, title, ordering }) => [
      path,
      { title, ordering: JSON.parse(ordering) },
    ])
  );

  const nodes = new Map();
  const roots = [];

  for (const { path, title } of docRows) {
    const parts = path.split('/');
    let parentNode = null;
    let currentPath = '';

    for (const name of parts) {
      currentPath = currentPath ? `${currentPath}/${name}` : name;

      let node = nodes.get(currentPath);
      if (!node) {
        node = makeNode(folderMeta, currentPath, name);
        nodes.set(currentPath, node);
        if (parentNode) {
          parentNode.children.push(node);
        } else {
          roots.push(node);
        }
      }

      parentNode = node;
    }

    parentNode.doc = { path, title };
    if (title) parentNode.title = title;
  }

  for (const node of nodes.values()) {
    sortChildren(node.children, folderMeta.get(node.path)?.ordering ?? []);
  }

  roots.sort((a, b) => a.name.localeCompare(b.name));

  return roots;
};
