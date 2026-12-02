// Small plugins that shape how Project write-ups are turned into HTML.
// They run on every Markdown file when the site is built.

/** Visit every node in a tree, depth first. */
function walk(node, fn, parent = null) {
  fn(node, parent);
  if (node.children) for (const child of [...node.children]) walk(child, fn, node);
}

/**
 * Images in Markdown:
 *  - every image must have alt text: ![what it shows](./assets/file.png)
 *  - an optional caption goes in quotes: ![alt](./assets/file.png "Caption")
 *    and is shown beneath the image.
 */
export function remarkImages() {
  return (tree, file) => {
    walk(tree, (node) => {
      if (node.type === 'image' && !node.alt?.trim()) {
        throw new Error(
          `The image "${node.url}" in ${file.path ?? 'a Markdown file'} has no alt text. ` +
            `Describe it like this: ![what the image shows](${node.url})`,
        );
      }

      // A paragraph holding just one captioned image becomes <figure>.
      if (node.type !== 'paragraph') return;
      const meaningful = node.children.filter((c) => !(c.type === 'text' && !c.value.trim()));
      const [image] = meaningful;
      if (meaningful.length !== 1 || image.type !== 'image' || !image.title) return;

      const caption = image.title;
      image.title = null;
      node.data = { hName: 'figure' };
      node.children = [
        image,
        { type: 'paragraph', data: { hName: 'figcaption' }, children: [{ type: 'text', value: caption }] },
      ];
    });
  };
}

function textOf(node) {
  if (node.type === 'text') return node.value;
  return (node.children ?? []).map(textOf).join('');
}

/**
 * Wraps each `##` heading and everything under it in a <section>, so each
 * part of a write-up can be styled. A section headed "Reflection" gets the
 * `reflection` class and is highlighted.
 */
export function rehypeSections() {
  return (tree) => {
    const children = [];
    let current = null;
    for (const node of tree.children) {
      if (node.type === 'element' && node.tagName === 'h2') {
        const isReflection = textOf(node).trim().toLowerCase() === 'reflection';
        current = {
          type: 'element',
          tagName: 'section',
          properties: { className: isReflection ? ['write-up-section', 'reflection'] : ['write-up-section'] },
          children: [node],
        };
        children.push(current);
      } else if (current) {
        current.children.push(node);
      } else {
        children.push(node);
      }
    }
    tree.children = children;
  };
}
