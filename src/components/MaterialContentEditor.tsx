import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  ChevronDown,
  Columns3,
  Ellipsis,
  Eraser,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  List,
  ListOrdered,
  MoreHorizontal,
  Minus,
  Pilcrow,
  Plus,
  Quote,
  Rows3,
  Strikethrough,
  Subscript,
  Superscript,
  Table2,
  Trash2,
  Underline as UnderlineIcon,
} from 'lucide-react';
import { Color } from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import SubscriptExtension from '@tiptap/extension-subscript';
import SuperscriptExtension from '@tiptap/extension-superscript';
import Table from '@tiptap/extension-table';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TableRow from '@tiptap/extension-table-row';
import TextAlign from '@tiptap/extension-text-align';
import TextStyle from '@tiptap/extension-text-style';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import Placeholder from '@tiptap/extension-placeholder';
import StarterKit from '@tiptap/starter-kit';
import { parseMaterialContent, serializeRichMaterialContent } from '@/lib/material-content';

type MaterialContentEditorProps = {
  value: string;
  onChange: (value: string) => void;
};

type MenuName = 'format' | 'lists' | 'table' | 'alignment' | 'more';
type IconType = typeof Bold;
type ActiveTable = { left: number; top: number; rows: number; columns: number };

const TEXT_COLORS = ['#7f1d1d', '#b91c1c', '#c2410c', '#15803d', '#1d4ed8', '#6d28d9', '#334155'];
const HIGHLIGHT_COLORS = ['#fef08a', '#fed7aa', '#fecaca', '#bbf7d0', '#bfdbfe', '#e9d5ff', '#e2e8f0'];

function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function contentToEditorHtml(content: string) {
  const blocks = parseMaterialContent(content);
  if (blocks.length === 1 && blocks[0].type === 'rich-html') return blocks[0].html || '<p></p>';
  const html = blocks.map((block) => {
    if (block.type === 'text') {
      return `<p>${escapeHtml(block.text).replace(/\n/g, '<br>') || '<br>'}</p>`;
    }
    if (block.type === 'rich-html') return block.html;
    const rows = block.rows.map((row) => `<tr>${row.map((cell) => `<td><p>${escapeHtml(cell) || '<br>'}</p></td>`).join('')}</tr>`).join('');
    return `<table><tbody>${rows || '<tr><td><p></p></td></tr>'}</tbody></table>`;
  }).join('');
  return html || '<p></p>';
}

function ToolButton({
  label,
  active = false,
  onClick,
  children,
  className = '',
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`material-editor-tool-button inline-flex h-9 min-w-9 shrink-0 items-center justify-center gap-1 rounded-lg px-1 text-slate-700 transition hover:bg-red-50 hover:text-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 sm:h-11 sm:min-w-11 sm:gap-1.5 sm:px-2 ${active ? 'bg-red-100 text-red-900 ring-1 ring-inset ring-red-300' : ''} ${className}`}
    >
      {children}
    </button>
  );
}

function MenuOption({
  label,
  active = false,
  disabled = false,
  compact = false,
  ariaLabel,
  actionIndicator,
  className = '',
  onClick,
  icon: Icon,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  compact?: boolean;
  ariaLabel?: string;
  actionIndicator?: 'add' | 'remove';
  className?: string;
  onClick: () => void;
  icon?: IconType;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      aria-label={ariaLabel}
      title={ariaLabel ?? label}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`flex min-h-11 w-full items-center ${compact ? 'gap-1 px-2' : 'gap-2 px-3'} rounded-xl border py-2 text-left text-sm font-semibold leading-tight transition ${disabled ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400' : active ? 'border-red-800 bg-red-700 text-white shadow-sm' : 'border-slate-200 bg-white text-slate-800 shadow-sm hover:border-red-300 hover:bg-red-50'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${className}`}
    >
      {Icon && <span className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center">
        <Icon className="h-4 w-4" />
        {actionIndicator && <span className={`absolute -right-1 -top-1 inline-flex h-3 w-3 items-center justify-center rounded-full bg-white ring-1 ${actionIndicator === 'add' ? 'text-emerald-700 ring-emerald-300' : 'text-red-700 ring-red-300'}`}>
          {actionIndicator === 'add' ? <Plus className="h-2 w-2" /> : <Minus className="h-2 w-2" />}
        </span>}
      </span>}
      <span className="min-w-0 flex-1">{label}</span>
      {active && <Check aria-hidden="true" className="h-4 w-4 shrink-0" />}
    </button>
  );
}

function MenuPanel({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div role="menu" aria-label={label} className="border-t border-slate-200 bg-[#fffaf5] p-3">
      <p role="presentation" className="mb-2 px-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-slate-500">{label}</p>
      {children}
    </div>
  );
}

export function MaterialContentEditor({ value, onChange }: MaterialContentEditorProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const editorFrameRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  const lastValueRef = useRef(value);
  const [openMenu, setOpenMenu] = useState<MenuName | null>(null);
  const [gridHover, setGridHover] = useState({ rows: 0, columns: 0 });
  const [activeTable, setActiveTable] = useState<ActiveTable | null>(null);
  const [tableActionsOpen, setTableActionsOpen] = useState(false);

  const syncActiveTable = useCallback((activeEditor: Editor) => {
    const frame = editorFrameRef.current;
    const selection = activeEditor.state.selection;
    let tableDepth = selection.$from.depth;
    while (tableDepth > 0 && selection.$from.node(tableDepth).type.name !== 'table') tableDepth -= 1;
    if (!frame || tableDepth === 0) {
      setActiveTable(null);
      setTableActionsOpen(false);
      return;
    }

    const tablePosition = selection.$from.before(tableDepth);
    const tableNode = activeEditor.state.doc.nodeAt(tablePosition);
    const tableDom = activeEditor.view.nodeDOM(tablePosition);
    const tableElement = tableDom instanceof HTMLElement
      ? (tableDom.matches('table') ? tableDom : tableDom.querySelector('table'))
      : null;
    if (!tableNode || !tableElement) {
      setActiveTable(null);
      setTableActionsOpen(false);
      return;
    }

    const frameRect = frame.getBoundingClientRect();
    const tableRect = tableElement.getBoundingClientRect();
    const buttonSize = 36;
    setActiveTable({
      left: Math.max(0, Math.min(frameRect.width - buttonSize, tableRect.right - frameRect.left - buttonSize)),
      top: Math.max(0, tableRect.top - frameRect.top + 4),
      rows: tableNode.childCount,
      columns: tableNode.firstChild?.childCount ?? 0,
    });
  }, []);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const extensions = useMemo(() => [
    StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
    Placeholder.configure({ placeholder: 'Mulai menulis materi di sini...' }),
    Underline,
    SubscriptExtension,
    SuperscriptExtension,
    TextStyle,
    Color.configure({ types: ['textStyle'] }),
    Highlight.configure({ multicolor: true }),
    TextAlign.configure({ types: ['heading', 'paragraph', 'tableCell', 'tableHeader'] }),
    Table.configure({ resizable: true, HTMLAttributes: { class: 'material-editor-table' } }),
    TableRow,
    TableHeader,
    TableCell,
  ], []);

  const editor = useEditor({
    extensions,
    content: contentToEditorHtml(value),
    editorProps: {
      attributes: {
        class: 'material-note-editor',
        role: 'textbox',
        'aria-label': 'Tulis materi kamu',
        'aria-multiline': 'true',
        spellcheck: 'true',
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      const nextValue = currentEditor.isEmpty ? '' : serializeRichMaterialContent(currentEditor.getHTML());
      lastValueRef.current = nextValue;
      onChangeRef.current(nextValue);
    },
  }, []);

  useEffect(() => {
    if (!editor || value === lastValueRef.current) return;
    editor.commands.setContent(contentToEditorHtml(value), false);
    lastValueRef.current = value;
    syncActiveTable(editor);
  }, [editor, syncActiveTable, value]);

  useEffect(() => {
    if (!editor) return;
    const updateTablePosition = () => syncActiveTable(editor);
    editor.on('selectionUpdate', updateTablePosition);
    editor.on('update', updateTablePosition);
    document.addEventListener('scroll', updateTablePosition, true);
    window.addEventListener('resize', updateTablePosition);
    return () => {
      editor.off('selectionUpdate', updateTablePosition);
      editor.off('update', updateTablePosition);
      document.removeEventListener('scroll', updateTablePosition, true);
      window.removeEventListener('resize', updateTablePosition);
    };
  }, [editor, syncActiveTable]);

  useEffect(() => {
    if (!openMenu) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !wrapperRef.current?.contains(event.target)) {
        setOpenMenu(null);
        setTableActionsOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeOnOutsidePointer);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePointer);
  }, [openMenu]);

  function toggleMenu(menu: MenuName) {
    setOpenMenu((current) => current === menu ? null : menu);
  }

  function run(action: (activeEditor: Editor) => void, closeMenu = true) {
    if (!editor) return;
    action(editor);
    if (closeMenu) setOpenMenu(null);
  }

  function insertTable(rows: number, columns: number) {
    run((activeEditor) => activeEditor.chain().focus().insertTable({ rows, cols: columns, withHeaderRow: false }).run());
    setGridHover({ rows: 0, columns: 0 });
  }

  function formatLabel() {
    if (!editor) return 'Format';
    if (editor.isActive('heading', { level: 1 })) return 'Heading 1';
    if (editor.isActive('heading', { level: 2 })) return 'Heading 2';
    if (editor.isActive('heading', { level: 3 })) return 'Heading 3';
    return 'Paragraph';
  }

  function currentAlignment() {
    if (!editor) return 'left';
    if (editor.isActive({ textAlign: 'center' })) return 'center';
    if (editor.isActive({ textAlign: 'right' })) return 'right';
    if (editor.isActive({ textAlign: 'justify' })) return 'justify';
    return 'left';
  }

  const alignmentIcon = {
    left: AlignLeft,
    center: AlignCenter,
    right: AlignRight,
    justify: AlignJustify,
  }[currentAlignment()];
  const isHeaderActive = Boolean(editor?.isActive('tableHeader'));

  return (
    <div ref={wrapperRef} className="min-w-0 space-y-2">
      <label className="block text-xs font-extrabold uppercase tracking-[0.12em] text-slate-700">Tulis materi kamu</label>
      <div className="min-w-0 overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm focus-within:border-red-300 focus-within:ring-2 focus-within:ring-red-100">
        <div className="material-editor-toolbar flex min-w-0 items-center gap-0.5 overflow-x-auto border-b border-slate-200 bg-slate-50/90 px-1 py-1.5 sm:gap-1 sm:px-1.5">
          <div className="flex shrink-0 items-center gap-0.5 border-r border-slate-200 pr-0.5 sm:gap-1 sm:pr-1">
            <ToolButton label={`Format: ${formatLabel()}`} active={openMenu === 'format'} onClick={() => toggleMenu('format')}>
              <Pilcrow className="h-4 w-4 sm:h-5 sm:w-5" /><ChevronDown className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </ToolButton>
          </div>
          <div className="flex shrink-0 items-center gap-0.5 border-r border-slate-200 pr-0.5 sm:gap-1 sm:pr-1">
            <ToolButton label="Bold" active={Boolean(editor?.isActive('bold'))} onClick={() => run((activeEditor) => activeEditor.chain().focus().toggleBold().run(), false)}><Bold className="h-4 w-4 sm:h-5 sm:w-5" /></ToolButton>
            <ToolButton label="Italic" active={Boolean(editor?.isActive('italic'))} onClick={() => run((activeEditor) => activeEditor.chain().focus().toggleItalic().run(), false)}><Italic className="h-4 w-4 sm:h-5 sm:w-5" /></ToolButton>
            <ToolButton label="Blockquote" active={Boolean(editor?.isActive('blockquote'))} onClick={() => run((activeEditor) => activeEditor.chain().focus().toggleBlockquote().run(), false)}><Quote className="h-4 w-4 sm:h-5 sm:w-5" /></ToolButton>
          </div>
          <div className="flex shrink-0 items-center gap-0.5 border-r border-slate-200 pr-0.5 sm:gap-1 sm:pr-1">
            <ToolButton label="Alignment" active={openMenu === 'alignment'} onClick={() => toggleMenu('alignment')}>
              {(() => {
                const AlignmentIcon = alignmentIcon;
                return <AlignmentIcon className="h-4 w-4 sm:h-5 sm:w-5" />;
              })()}
              <ChevronDown className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </ToolButton>
          </div>
          <div className="flex shrink-0 items-center gap-0.5 border-r border-slate-200 pr-0.5 sm:gap-1 sm:pr-1">
            <ToolButton label="List" active={Boolean(editor?.isActive('bulletList') || editor?.isActive('orderedList'))} onClick={() => toggleMenu('lists')}>
              <List className="h-4 w-4 sm:h-5 sm:w-5" /><ChevronDown className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </ToolButton>
            <ToolButton label="Tabel" active={openMenu === 'table' || Boolean(editor?.isActive('table'))} onClick={() => toggleMenu('table')}><Table2 className="h-4 w-4 sm:h-5 sm:w-5" /></ToolButton>
          </div>
          <ToolButton label="More" active={openMenu === 'more'} onClick={() => toggleMenu('more')}><MoreHorizontal className="h-4 w-4 sm:h-5 sm:w-5" /></ToolButton>
        </div>

        {openMenu === 'format' && <MenuPanel label="Format teks">
          <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
            <MenuOption label="Paragraph" active={formatLabel() === 'Paragraph'} icon={Pilcrow} onClick={() => run((activeEditor) => activeEditor.chain().focus().setParagraph().run())} />
            <MenuOption label="Heading 1" active={formatLabel() === 'Heading 1'} icon={Heading1} onClick={() => run((activeEditor) => activeEditor.chain().focus().toggleHeading({ level: 1 }).run())} />
            <MenuOption label="Heading 2" active={formatLabel() === 'Heading 2'} icon={Heading2} onClick={() => run((activeEditor) => activeEditor.chain().focus().toggleHeading({ level: 2 }).run())} />
            <MenuOption label="Heading 3" active={formatLabel() === 'Heading 3'} icon={Heading3} onClick={() => run((activeEditor) => activeEditor.chain().focus().toggleHeading({ level: 3 }).run())} />
          </div>
        </MenuPanel>}

        {openMenu === 'lists' && <MenuPanel label="Jenis daftar">
          <div className="grid grid-cols-2 gap-2">
            <MenuOption label="Bullet List" active={Boolean(editor?.isActive('bulletList'))} icon={List} onClick={() => run((activeEditor) => activeEditor.chain().focus().toggleBulletList().run())} />
            <MenuOption label="Numbered List" active={Boolean(editor?.isActive('orderedList'))} icon={ListOrdered} onClick={() => run((activeEditor) => activeEditor.chain().focus().toggleOrderedList().run())} />
          </div>
        </MenuPanel>}

        {openMenu === 'table' && <MenuPanel label="Sisipkan dan edit tabel">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-bold text-slate-600">Pilih ukuran tabel: {gridHover.rows || 0} × {gridHover.columns || 0}</p>
              <div className="grid w-fit grid-cols-8 gap-1" role="group" aria-label="Ukuran tabel">
                {Array.from({ length: 64 }, (_, index) => {
                  const rows = Math.floor(index / 8) + 1;
                  const columns = (index % 8) + 1;
                  const selected = rows <= gridHover.rows && columns <= gridHover.columns;
                  return (
                    <button
                      type="button"
                      key={`${rows}-${columns}`}
                      aria-label={`${rows} baris × ${columns} kolom`}
                      title={`${rows} × ${columns}`}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseEnter={() => setGridHover({ rows, columns })}
                      onFocus={() => setGridHover({ rows, columns })}
                      onClick={() => insertTable(rows, columns)}
                      className={`h-7 w-7 rounded border ${selected ? 'border-red-500 bg-red-100' : 'border-slate-300 bg-white hover:border-red-300'}`}
                    />
                  );
                })}
              </div>
            </div>
            {editor?.isActive('table') && <div className="grid grid-cols-2 gap-1 sm:max-w-sm">
              <MenuOption label="Tambah baris atas" icon={Rows3} onClick={() => run((activeEditor) => activeEditor.chain().focus().addRowBefore().run(), false)} />
              <MenuOption label="Tambah baris bawah" icon={Plus} onClick={() => run((activeEditor) => activeEditor.chain().focus().addRowAfter().run(), false)} />
              <MenuOption label="Hapus baris" icon={Trash2} onClick={() => run((activeEditor) => activeEditor.chain().focus().deleteRow().run(), false)} />
              <MenuOption label="Tambah kolom kiri" icon={Columns3} onClick={() => run((activeEditor) => activeEditor.chain().focus().addColumnBefore().run(), false)} />
              <MenuOption label="Tambah kolom kanan" icon={Plus} onClick={() => run((activeEditor) => activeEditor.chain().focus().addColumnAfter().run(), false)} />
              <MenuOption label="Hapus kolom" icon={Trash2} onClick={() => run((activeEditor) => activeEditor.chain().focus().deleteColumn().run(), false)} />
              <MenuOption label="Atur header" active={Boolean(editor.isActive('tableHeader'))} icon={Rows3} onClick={() => run((activeEditor) => activeEditor.chain().focus().toggleHeaderRow().run(), false)} />
              <MenuOption label="Hapus tabel" icon={Trash2} onClick={() => run((activeEditor) => activeEditor.chain().focus().deleteTable().run())} />
            </div>}
          </div>
        </MenuPanel>}

        {openMenu === 'alignment' && <MenuPanel label="Ratakan teks dan isi sel">
          <div className="grid grid-cols-2 gap-2">
            <MenuOption label="Rata kiri" active={currentAlignment() === 'left'} icon={AlignLeft} onClick={() => run((activeEditor) => activeEditor.chain().focus().setTextAlign('left').run())} />
            <MenuOption label="Rata tengah" active={currentAlignment() === 'center'} icon={AlignCenter} onClick={() => run((activeEditor) => activeEditor.chain().focus().setTextAlign('center').run())} />
            <MenuOption label="Rata kanan" active={currentAlignment() === 'right'} icon={AlignRight} onClick={() => run((activeEditor) => activeEditor.chain().focus().setTextAlign('right').run())} />
            <MenuOption label="Justify" active={currentAlignment() === 'justify'} icon={AlignJustify} onClick={() => run((activeEditor) => activeEditor.chain().focus().setTextAlign('justify').run())} />
          </div>
        </MenuPanel>}

        {openMenu === 'more' && <MenuPanel label="Format tambahan">
          <div className="flex flex-wrap gap-1">
            <ToolButton label="Underline" active={Boolean(editor?.isActive('underline'))} onClick={() => run((activeEditor) => activeEditor.chain().focus().toggleUnderline().run(), false)}><UnderlineIcon className="h-5 w-5" /></ToolButton>
            <ToolButton label="Strikethrough" active={Boolean(editor?.isActive('strike'))} onClick={() => run((activeEditor) => activeEditor.chain().focus().toggleStrike().run(), false)}><Strikethrough className="h-5 w-5" /></ToolButton>
            <ToolButton label="Subscript" active={Boolean(editor?.isActive('subscript'))} onClick={() => run((activeEditor) => activeEditor.chain().focus().toggleSubscript().run(), false)}><Subscript className="h-5 w-5" /></ToolButton>
            <ToolButton label="Superscript" active={Boolean(editor?.isActive('superscript'))} onClick={() => run((activeEditor) => activeEditor.chain().focus().toggleSuperscript().run(), false)}><Superscript className="h-5 w-5" /></ToolButton>
          </div>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700"><Bold className="h-4 w-4" />Text Color</span>
                <input type="color" aria-label="Pilih warna teks" className="h-9 w-11 cursor-pointer rounded border border-slate-200 bg-white p-1" onMouseDown={(event) => event.stopPropagation()} onChange={(event) => run((activeEditor) => activeEditor.chain().focus().setColor(event.target.value).run(), false)} />
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {TEXT_COLORS.map((color) => <button type="button" key={color} aria-label={`Warna teks ${color}`} title={color} onMouseDown={(event) => event.preventDefault()} onClick={() => run((activeEditor) => activeEditor.chain().focus().setColor(color).run(), false)} className="h-7 w-7 rounded-full border border-slate-300" style={{ backgroundColor: color }} />)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700"><Highlighter className="h-4 w-4" />Highlight Color</span>
                <input type="color" aria-label="Pilih warna highlight" defaultValue="#fef08a" className="h-9 w-11 cursor-pointer rounded border border-slate-200 bg-white p-1" onMouseDown={(event) => event.stopPropagation()} onChange={(event) => run((activeEditor) => activeEditor.chain().focus().toggleHighlight({ color: event.target.value }).run(), false)} />
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {HIGHLIGHT_COLORS.map((color) => <button type="button" key={color} aria-label={`Warna highlight ${color}`} title={color} onMouseDown={(event) => event.preventDefault()} onClick={() => run((activeEditor) => activeEditor.chain().focus().toggleHighlight({ color }).run(), false)} className="h-7 w-7 rounded-full border border-slate-300" style={{ backgroundColor: color }} />)}
              </div>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-1 border-t border-slate-100 pt-2">
            <MenuOption label="Hapus highlight" icon={Highlighter} onClick={() => run((activeEditor) => activeEditor.chain().focus().unsetHighlight().run(), false)} />
            <MenuOption label="Clear Formatting" icon={Eraser} onClick={() => run((activeEditor) => activeEditor.chain().focus().unsetAllMarks().clearNodes().unsetTextAlign().run(), false)} />
          </div>
        </MenuPanel>}

        <div ref={editorFrameRef} className="relative">
          <EditorContent editor={editor} />
          {activeTable && <div className="absolute z-30" style={{ left: activeTable.left, top: activeTable.top }}>
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setTableActionsOpen((isOpen) => !isOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50"
              aria-label="Aksi tabel"
              title="Aksi tabel"
              aria-expanded={tableActionsOpen}
            >
              <Ellipsis className="h-4 w-4" />
            </button>
            {tableActionsOpen && <div className="absolute right-0 top-full mt-1 grid w-48 grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
              <MenuOption label="Baris" ariaLabel="Tambah baris" actionIndicator="add" compact icon={Rows3} onClick={() => run((activeEditor) => activeEditor.chain().focus().addRowAfter().run(), false)} />
              <MenuOption label="Kolom" ariaLabel="Tambah kolom" actionIndicator="add" compact icon={Columns3} onClick={() => run((activeEditor) => activeEditor.chain().focus().addColumnAfter().run(), false)} />
              <MenuOption label="Baris" ariaLabel="Hapus baris" actionIndicator="remove" compact icon={Rows3} disabled={activeTable.rows <= 1} onClick={() => run((activeEditor) => activeEditor.chain().focus().deleteRow().run(), false)} />
              <MenuOption label="Kolom" ariaLabel="Hapus kolom" actionIndicator="remove" compact icon={Columns3} disabled={activeTable.columns <= 1} onClick={() => run((activeEditor) => activeEditor.chain().focus().deleteColumn().run(), false)} />
              <MenuOption label="Header" ariaLabel={isHeaderActive ? 'Hapus header' : 'Jadikan header'} actionIndicator={isHeaderActive ? 'remove' : 'add'} compact active={isHeaderActive} icon={Rows3} onClick={() => run((activeEditor) => activeEditor.chain().focus().toggleHeaderRow().run(), false)} />
              <MenuOption label="Tabel" ariaLabel="Hapus tabel" icon={Trash2} onClick={() => run((activeEditor) => activeEditor.chain().focus().deleteTable().run())} />
            </div>}
          </div>}
        </div>
      </div>
    </div>
  );
}
