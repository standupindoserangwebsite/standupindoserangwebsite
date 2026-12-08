import DOMPurify from 'dompurify';

export interface MaterialTextBlock {
  type: 'text';
  text: string;
}

export interface MaterialTableBlock {
  type: 'table';
  rows: string[][];
}

export interface MaterialRichHtmlBlock {
  type: 'rich-html';
  html: string;
}

export type MaterialContentBlock = MaterialTextBlock | MaterialTableBlock | MaterialRichHtmlBlock;

const CONTENT_PREFIX = 'STANDUPINDO_MATERIAL_BLOCKS:';
const RICH_HTML_PREFIX = 'STANDUPINDO_MATERIAL_RICH_HTML:';
const ALLOWED_TAGS = [
  'p', 'br', 'h1', 'h2', 'h3', 'strong', 'b', 'em', 'i', 'u', 's', 'del',
  'blockquote', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tfoot', 'tr',
  'th', 'td', 'span', 'mark', 'sub', 'sup',
];
const ALLOWED_ATTR = ['style', 'colspan', 'rowspan', 'colwidth', 'scope'];

export function sanitizeMaterialRichHtml(html: string): string {
  return DOMPurify.sanitize(html, { ALLOWED_TAGS, ALLOWED_ATTR });
}

export function serializeRichMaterialContent(html: string): string {
  return `${RICH_HTML_PREFIX}${sanitizeMaterialRichHtml(html)}`;
}

export function richHtmlToMaterialBlocks(html: string): Array<MaterialTextBlock | MaterialTableBlock> {
  const document = new DOMParser().parseFromString(sanitizeMaterialRichHtml(html), 'text/html');
  const blocks: Array<MaterialTextBlock | MaterialTableBlock> = [];

  Array.from(document.body.childNodes).forEach((node) => {
    if (node instanceof HTMLTableElement) {
      const rows = Array.from(node.rows).map((row) => Array.from(row.cells).map((cell) => (
        (cell as HTMLElement).innerText || cell.textContent || ''
      ).trim()));
      if (rows.length) blocks.push({ type: 'table', rows });
      return;
    }

    if (!(node instanceof HTMLElement)) {
      const text = node.textContent?.trim() ?? '';
      if (text) blocks.push({ type: 'text', text });
      return;
    }

    if (node instanceof HTMLUListElement || node instanceof HTMLOListElement) {
      const isOrdered = node instanceof HTMLOListElement;
      Array.from(node.children).filter((child) => child instanceof HTMLLIElement).forEach((child, index) => {
        const text = (child as HTMLElement).innerText || child.textContent || '';
        if (text.trim()) blocks.push({ type: 'text', text: `${isOrdered ? `${index + 1}.` : '•'} ${text.trim()}` });
      });
      return;
    }

    const text = node.innerText || node.textContent || '';
    if (text.trim()) blocks.push({ type: 'text', text: text.trim() });
  });

  return blocks;
}

export function parseMaterialContent(content: string): MaterialContentBlock[] {
  if (content.startsWith(RICH_HTML_PREFIX)) {
    return [{ type: 'rich-html', html: sanitizeMaterialRichHtml(content.slice(RICH_HTML_PREFIX.length)) }];
  }
  if (!content.startsWith(CONTENT_PREFIX)) return [{ type: 'text', text: content }];
  try {
    const blocks = JSON.parse(content.slice(CONTENT_PREFIX.length)) as MaterialContentBlock[];
    if (Array.isArray(blocks) && blocks.every((block) => block && (block.type === 'text' || (block.type === 'table' && Array.isArray(block.rows))))) return blocks;
  } catch {
    // Keep malformed or older content readable as plain text.
  }
  return [{ type: 'text', text: content }];
}

export function materialContentToBlocks(content: string): Array<MaterialTextBlock | MaterialTableBlock> {
  return parseMaterialContent(content).flatMap((block) => (
    block.type === 'rich-html' ? richHtmlToMaterialBlocks(block.html) : [block]
  ));
}

export function materialContentToPlainText(content: string): string {
  return materialContentToBlocks(content).flatMap((block) => (
    block.type === 'text' ? [block.text] : block.rows.map((row) => row.join(' '))
  )).join('\n');
}

export function serializeMaterialContent(blocks: Array<MaterialTextBlock | MaterialTableBlock>): string {
  const visibleBlocks = blocks.filter((block) => block.type === 'table' || block.text.trim());
  if (!visibleBlocks.some((block) => block.type === 'table')) {
    return visibleBlocks.map((block) => block.type === 'text' ? block.text : '').join('\n\n').trim();
  }
  return `${CONTENT_PREFIX}${JSON.stringify(visibleBlocks)}`;
}
