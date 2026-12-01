import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, ReactNodeViewRenderer, NodeViewWrapper, type Editor, type NodeViewProps } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExt from "@tiptap/extension-link";
import ImageExt from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableHeader from "@tiptap/extension-table-header";
import TableCell from "@tiptap/extension-table-cell";
import { Markdown } from "tiptap-markdown";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import { Icon } from "@/components/editorial/icons";
import { ArticleLinkPicker } from "@/components/editorial/article-link-picker";

type Props = {
  value: string;
  onChange: (markdown: string) => void;
  compress: (file: File) => Promise<string>;
  onError: (message: string) => void;
};

function Btn({ label, icon, text, onClick, active }: { label: string; icon?: string; text?: string; onClick: () => void; active?: boolean }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`inline-flex h-9 shrink-0 items-center justify-center border text-xs font-bold ${icon ? "w-9" : "min-w-9 px-3"} ${
        active ? "border-ink bg-ink text-inverse-fg" : "border-line bg-card"
      }`}
    >
      {icon ? <Icon n={icon} /> : text}
    </button>
  );
}

const Sep = () => <span className="rich-sep" aria-hidden="true" />;

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-16 text-sm font-semibold">{label}</span>
      <Btn label={`Fewer ${label}`} text="−" onClick={() => onChange(Math.max(min, value - 1))} />
      <span className="w-8 text-center text-base font-bold">{value}</span>
      <Btn label={`More ${label}`} text="+" onClick={() => onChange(Math.min(max, value + 1))} />
    </div>
  );
}

function formatHtml(html: string): string {
  return html.replace(/(<\/(?:p|h[1-6]|ul|ol|li|blockquote|table|tr|pre)>)(?=<)/g, "$1\n");
}

// An image written straight into the next block needs a blank line after it.
const IMG_GLUE = /(!\[[^\]]*\]\((?:[^()\s]|\([^)]*\))+(?:\s+"(?:[^"\\]|\\.)*")?\))(?=\S)/g;

function cleanMd(md: string): string {
  let fenced = false;
  const out: string[] = [];
  for (const line of md.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith("\u0060\u0060\u0060")) fenced = !fenced;
    if (!fenced && trimmed === "\\") continue;
    out.push(line);
  }
  return out.join("\n").replace(IMG_GLUE, "$1\n\n");
}

function getMd(editor: Editor): string {
  return cleanMd((editor.storage as { markdown: { getMarkdown: () => string } }).markdown.getMarkdown());
}

function cleanPastedHtml(html: string): string {
  try {
    const doc = new DOMParser().parseFromString(html, "text/html");
    doc.querySelectorAll("p").forEach((para) => {
      const empty = !para.textContent?.replace(/\u00a0/g, "").trim();
      if (empty && !para.querySelector("img,table,iframe")) para.remove();
    });
    return doc.body.innerHTML;
  } catch {
    return html;
  }
}

const MD_LINES = /^(#{1,6}\s|[-*+]\s|\d+[.)]\s|>\s|\|.*\|)/m;
const MD_BOLD = /\*\*[^*\n]+\*\*/;
const HTML_STRUCTURE = /<(h[1-6]|ul|ol|li|table|strong|b|em)[\s>]/i;

// Plain markdown on the clipboard (Perplexity, ChatGPT): convert it properly.
function handleMarkdownPaste(editor: Editor | null, event: ClipboardEvent): boolean {
  const note = (msg: string) => window.alert("PASTE CHECK: " + msg);
  try {
    const data = event.clipboardData;
    if (!editor || !data) {
      note("no editor or clipboard");
      return false;
    }
    const text = data.getData("text/plain");
    const html = data.getData("text/html");
    if (!text || !(MD_LINES.test(text) || MD_BOLD.test(text))) {
      note("text does not look like markdown");
      return false;
    }
    if (html && HTML_STRUCTURE.test(html)) {
      note("clipboard has formatted HTML, so normal paste. Start of it: " + html.slice(0, 120));
      return false;
    }
    const parser = (editor.storage as { markdown?: { parser?: { parse: (src: string) => string } } }).markdown?.parser;
    if (!parser) {
      note("markdown parser not found");
      return false;
    }
    const out = parser.parse(text.replace(/^#\s+/gm, "## "));
    editor.chain().focus().insertContent(out).run();
    note("converted");
    return true;
  } catch (err) {
    note("error: " + (err instanceof Error ? err.message : String(err)));
    return false;
  }
}

function parseTag(src: string): { base: string; size: "s" | "m" | "f"; align: "l" | "c" | "r" } {
  const at = src.lastIndexOf("#");
  const m = at > -1 ? /^([sm])([lr])?$/.exec(src.slice(at + 1)) : null;
  if (!m) return { base: src, size: "f", align: "c" };
  return { base: src.slice(0, at), size: m[1] as "s" | "m", align: (m[2] ?? "c") as "l" | "r" | "c" };
}

function ImageView({ node, updateAttributes, selected }: NodeViewProps) {
  const saved = (node.attrs.title as string | null) ?? "";
  const savedAlt = (node.attrs.alt as string | null) ?? "";
  const [text, setText] = useState(saved);
  const [altText, setAltText] = useState(savedAlt);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setText(saved);
  }, [saved]);
  useEffect(() => {
    setAltText(savedAlt);
  }, [savedAlt]);
  function commitCaption() {
    const next = text.trim();
    if (next !== saved) updateAttributes({ title: next || null });
  }
  function commitAlt() {
    const next = altText.trim();
    if (next !== savedAlt) updateAttributes({ alt: next });
  }
  const { base, size, align } = parseTag(String(node.attrs.src ?? ""));
  function write(nextSize: "s" | "m" | "f", nextAlign: "l" | "c" | "r") {
    const tag = nextSize === "f" ? "" : nextSize + (nextAlign === "c" ? "" : nextAlign);
    updateAttributes({ src: tag ? base + "#" + tag : base });
  }
  const width = size === "s" ? "6.5rem" : size === "m" ? "50%" : "100%";
  const justify = align === "l" ? "flex-start" : align === "r" ? "flex-end" : "center";
  const opt = "min-h-9 min-w-16 border px-3 text-xs font-semibold";
  const on = " border-ink bg-ink text-inverse-fg";
  const off = " border-line bg-card";
  const weakAlt = !savedAlt.trim() || /^\d+$/.test(savedAlt.trim());
  const field = "mt-1 w-full border border-line bg-card px-2 py-1 text-sm";
  const keys = (e: React.KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (e.key === "Enter") {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };
  return (
    <NodeViewWrapper className="my-3">
      <div style={{ display: "flex", justifyContent: justify }}>
        <div style={{ width }}>
          <img
            src={base}
            alt={savedAlt}
            className={selected ? "block w-full outline outline-2 outline-offset-2" : "block w-full"}
            draggable={false}
          />
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2" contentEditable={false}>
        <p className="min-w-0 flex-1 truncate text-xs text-muted">{saved || (weakAlt ? "Needs a description" : savedAlt)}</p>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setOpen((o) => !o)}
          className={opt + (open ? on : off)}
        >
          {open ? "Done" : "Edit"}
        </button>
      </div>
      {open ? (
        <div className="mt-2 border border-line bg-card p-2" contentEditable={false}>
          <div className="flex flex-wrap items-center justify-center gap-1">
            {(
              [
                ["s", "Small"],
                ["m", "Medium"],
                ["f", "Full"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={size === key}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => write(key, align)}
                className={opt + (size === key ? on : off)}
              >
                {label}
              </button>
            ))}
            {(
              [
                ["l", "Left"],
                ["c", "Center"],
                ["r", "Right"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                disabled={size === "f"}
                aria-pressed={align === key}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => write(size, key)}
                className={opt + (size !== "f" && align === key ? on : off) + (size === "f" ? " opacity-40" : "")}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="mt-2 block text-xs font-semibold">
            Description (alt text)
            <input
              type="text"
              value={altText}
              placeholder="Describe the image, e.g. Ethereum logo"
              className={field}
              onChange={(e) => setAltText(e.target.value)}
              onBlur={commitAlt}
              onKeyDown={keys}
            />
          </label>
          <label className="mt-2 block text-xs font-semibold">
            Caption (optional)
            <input
              type="text"
              value={text}
              placeholder="Shown under the image"
              className={field}
              onChange={(e) => setText(e.target.value)}
              onBlur={commitCaption}
              onKeyDown={keys}
            />
          </label>
        </div>
      ) : null}
    </NodeViewWrapper>
  );
}

const CaptionImage = ImageExt.extend({
  addNodeView() {
    return ReactNodeViewRenderer(ImageView);
  },
  addStorage() {
    return {
      markdown: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        serialize(state: any, node: any) {
          const bs = String.fromCharCode(92);
          const bang = String.fromCharCode(33);
          const alt0 = String(node.attrs.alt ?? "");
          const alt = alt0.split("]").join(bs + "]");
          const src0 = String(node.attrs.src ?? "");
          const src = src0.split("(").join("%28").split(")").join("%29");
          const t = String(node.attrs.title ?? "");
          const title = t ? " " + JSON.stringify(t) : "";
          state.write(bang + "[" + alt + "](" + src + title + ")");
        },
      },
    };
  },
});

export function RichBody({ value, onChange, compress, onError }: Props) {
  const last = useRef(value);
  const edRef = useRef<Editor | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const [popY, setPopY] = useState<number | null>(null);
  const [popSide, setPopSide] = useState<"above" | "below">("above");
  const [more, setMore] = useState(false);
  const [picker, setPicker] = useState(false);
  const [rows, setRows] = useState(4);
  const [cols, setCols] = useState(3);
  const [view, setView] = useState<"compose" | "html">("compose");
  const [viewMenu, setViewMenu] = useState(false);
  const [htmlText, setHtmlText] = useState("");
  const [artOpen, setArtOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [kb, setKb] = useState(0);
  const [kbOpen, setKbOpen] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit,
      LinkExt.configure({ openOnClick: false }),
      CaptionImage,
      Table,
      TableRow,
      TableHeader,
      TableCell,
      Underline,
      Placeholder.configure({ placeholder: "Start writing here. Use the toolbar for headings, lists, tables and images." }),
      Markdown.configure({ html: true, tightLists: true, transformPastedText: true }),
    ],
    content: cleanMd(value),
    editorProps: {
      attributes: { class: "rich-body", "aria-label": "Article body" },
      transformPastedHTML: cleanPastedHtml,
      handlePaste: (_view, event) => handleMarkdownPaste(edRef.current, event as ClipboardEvent),
    },
    onUpdate: ({ editor: ed }) => {
      try {
        const md = getMd(ed);
        last.current = md;
        onChange(md);
      } catch (err) {
        onError("EDITOR CONVERT: " + (err instanceof Error ? err.message + " | " + String(err.stack).slice(0, 600) : String(err)));
      }
    },
  });

  edRef.current = editor;

  useEffect(() => {
    if (!editor || value === last.current) return;
    last.current = value;
    editor.commands.setContent(cleanMd(value), false);
  }, [value, editor]);

  // Heal stray backslash lines in an article that was loaded with them.
  useEffect(() => {
    if (!editor) return;
    const cleaned = cleanMd(value);
    if (cleaned !== value) {
      last.current = cleaned;
      onChange(cleaned);
    }
  }, [editor, value, onChange]);

  useEffect(() => {
    if (!editor) return;
    const on = () => setFocused(true);
    const off = () => setFocused(false);
    editor.on("focus", on);
    editor.on("blur", off);
    return () => {
      editor.off("focus", on);
      editor.off("blur", off);
    };
  }, [editor]);

  // Follow the on-screen keyboard so the toolbar can sit on top of it.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => {
      const gap = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
      setKb(gap);
      setKbOpen(gap > 80 || vv.height < window.screen.height * 0.65);
    };
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);

  // Table menu above the table; below it if there is no room above.
  useEffect(() => {
    let y: number | null = null;
    let side: "above" | "below" = "above";
    try {
      if (view === "compose" && editor && wrapRef.current && editor.isActive("table")) {
        const { node } = editor.view.domAtPos(editor.state.selection.from);
        const el = (node instanceof Element ? node : node.parentElement)?.closest("table");
        if (el) {
          const w = wrapRef.current.getBoundingClientRect();
          const t = el.getBoundingClientRect();
          const h = popRef.current?.offsetHeight ?? 48;
          if (t.top - w.top >= h + 8) {
            y = Math.round(w.bottom - t.top + 4);
            side = "above";
          } else {
            y = Math.round(t.bottom - w.top + 4);
            side = "below";
          }
        }
      }
    } catch {
      y = null;
    }
    setPopY((p) => (p === y ? p : y));
    setPopSide((s) => (s === side ? s : side));
  });

  if (!editor) return <div className="min-h-80 border border-line bg-card" aria-hidden />;

  const c = () => editor.chain().focus();
  const docked = focused && kbOpen && view === "compose";

  function switchView(next: "compose" | "html") {
    setViewMenu(false);
    if (next === view) return;
    if (next === "html") setHtmlText(formatHtml(editor!.getHTML()));
    setView(next);
  }

  async function pastePlain() {
    try {
      const text = await navigator.clipboard.readText();
      const blocks = text
        .split(/\n\s*\n/)
        .map((b) => b.replace(/\s*\n\s*/g, " ").trim())
        .filter(Boolean);
      if (blocks.length === 0) return;
      editor!
        .chain()
        .focus()
        .insertContent(blocks.map((t) => ({ type: "paragraph", content: [{ type: "text", text: t }] })))
        .run();
    } catch {
      onError("Allow clipboard access to paste.");
    }
  }

  function setLink() {
    const prev = (editor!.getAttributes("link").href as string | undefined) ?? "https://";
    const url = window.prompt("Link address", prev);
    if (url === null) return;
    if (url.trim() === "" || url.trim() === "https://") c().unsetLink().run();
    else c().extendMarkRange("link").setLink({ href: url.trim() }).run();
  }

  return (
    <div className="rich">
      {docked ? <div className="rich-spacer" aria-hidden="true" /> : null}
      <div
        className={docked ? "rich-bar rich-dock" : "rich-bar"}
        style={docked ? { bottom: kb } : undefined}
        onMouseDown={(e) => e.preventDefault()}
        role="toolbar"
        aria-label="Formatting"
      >
        <div className="relative">
          <Btn label="Switch view" icon={view === "html" ? "htmlview" : "pencil"} active={viewMenu} onClick={() => setViewMenu((m) => !m)} />
          {viewMenu ? (
            <div className="desk-menu" style={docked ? { position: "fixed", left: "0.5rem", right: "auto", top: "auto", bottom: `calc(${kb}px + 3.2rem)` } : { position: "fixed", left: "0.5rem", right: "auto", top: "auto" }}>
              <button type="button" onClick={() => switchView("html")}>
                HTML view
              </button>
              <button type="button" onClick={() => switchView("compose")}>
                Compose view
              </button>
            </div>
          ) : null}
        </div>
        {view === "compose" ? (
          <>
        <Btn label="Undo" icon="undo" onClick={() => c().undo().run()} />
        <Btn label="Redo" icon="redo" onClick={() => c().redo().run()} />
        <Sep />
        <Btn label="Heading 2" text="H2" active={editor.isActive("heading", { level: 2 })} onClick={() => c().toggleHeading({ level: 2 }).run()} />
        <Btn label="Heading 3" text="H3" active={editor.isActive("heading", { level: 3 })} onClick={() => c().toggleHeading({ level: 3 }).run()} />
        <Sep />
        <Btn label="Bold" icon="bold" active={editor.isActive("bold")} onClick={() => c().toggleBold().run()} />
        <Btn label="Italic" icon="italic" active={editor.isActive("italic")} onClick={() => c().toggleItalic().run()} />
        <Btn label="Underline" icon="underline" active={editor.isActive("underline")} onClick={() => c().toggleUnderline().run()} />
        <Btn label="Strikethrough" icon="strike" active={editor.isActive("strike")} onClick={() => c().toggleStrike().run()} />
        <Btn label="Bulleted list" icon="ul" active={editor.isActive("bulletList")} onClick={() => c().toggleBulletList().run()} />
        <Btn label="Numbered list" icon="ol" active={editor.isActive("orderedList")} onClick={() => c().toggleOrderedList().run()} />
        <Btn label="Quote" icon="quote" active={editor.isActive("blockquote")} onClick={() => c().toggleBlockquote().run()} />
        <Sep />
        <Btn label="Link" icon="link" active={editor.isActive("link")} onClick={setLink} />
        <Btn label="Link to an article" text="Article" onClick={() => setArtOpen(true)} />
        <ArticleLinkPicker
          open={artOpen}
          onOpenChange={setArtOpen}
          onPick={(slug, title) => {
            const href = "/article/" + slug;
            if (editor.state.selection.empty) {
              c().insertContent({
                type: "text",
                text: title,
                marks: [{ type: "link", attrs: { href } }],
              }).run();
            } else {
              c().extendMarkRange("link").setLink({ href }).run();
            }
          }}
        />
        <Btn label="Image" icon="image" onClick={() => fileRef.current?.click()} />
        
        <Btn label="Table" icon="table" active={picker} onClick={() => setPicker((p) => !p)} />
        <Btn label="Code block" icon="braces" active={editor.isActive("codeBlock")} onClick={() => c().toggleCodeBlock().run()} />
        <Btn label="Divider" icon="rule" onClick={() => c().setHorizontalRule().run()} />
        <Btn label="Clear formatting" icon="clear" onClick={() => c().unsetAllMarks().clearNodes().run()} />
        <Btn label="Paste as plain text" text="Plain" onClick={() => void pastePlain()} />
          </>
        ) : null}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            compress(file)
              .then((src) => {
                const alt = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 80) || "Image";
                // the caption is typed under the image in the editor
                c().setImage({ src, alt }).run();
              })
              .catch((err: unknown) => onError(err instanceof Error ? err.message : "Upload failed."));
          }}
        />
      </div>
      {picker ? (
        <div className="table-picker" role="group" aria-label="New table size">
          <Stepper label="Rows" value={rows} min={2} max={30} onChange={setRows} />
          <Stepper label="Columns" value={cols} min={1} max={8} onChange={setCols} />
          <div className="flex gap-2">
            <Btn
              label="Insert table"
              text={`Insert ${rows} × ${cols}`}
              active
              onClick={() => {
                c().insertTable({ rows, cols, withHeaderRow: true }).run();
                setPicker(false);
              }}
            />
            <Btn label="Cancel" text="Cancel" onClick={() => setPicker(false)} />
          </div>
        </div>
      ) : null}
      <div className="rich-wrap" ref={wrapRef}>
        {popY !== null ? (
          <div ref={popRef} className="table-pop" style={popSide === "above" ? { bottom: popY } : { top: popY }} role="toolbar" aria-label="Table">
            <div className="flex gap-1">
              <Btn label="Add row below" icon="rowAdd" onClick={() => c().addRowAfter().run()} />
              <Btn label="Add column right" icon="colAdd" onClick={() => c().addColumnAfter().run()} />
              <Btn label={more ? "Fewer options" : "More options"} icon={more ? "close" : "more"} active={more} onClick={() => setMore((m) => !m)} />
            </div>
            {more ? (
              <div className="flex flex-wrap gap-1">
                <Btn label="Add row above" icon="rowAddUp" onClick={() => c().addRowBefore().run()} />
                <Btn label="Add column left" icon="colAddLeft" onClick={() => c().addColumnBefore().run()} />
                <Btn label="Delete row" icon="rowDel" onClick={() => c().deleteRow().run()} />
                <Btn label="Delete column" icon="colDel" onClick={() => c().deleteColumn().run()} />
                <Btn label="Header row on/off" icon="header" onClick={() => c().toggleHeaderRow().run()} />
                <Btn label="Delete table" icon="trash" onClick={() => c().deleteTable().run()} />
              </div>
            ) : null}
          </div>
        ) : null}
        
        <div hidden={view === "html"}>
          <EditorContent editor={editor} />
        </div>
        {view === "html" ? (
          <textarea
            className="rich-html"
            aria-label="HTML source"
            spellCheck={false}
            value={htmlText}
            onChange={(event) => {
              setHtmlText(event.target.value);
              editor.commands.setContent(event.target.value, true);
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
