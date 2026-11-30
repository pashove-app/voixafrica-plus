"use client";

import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Redo2,
  Sparkles,
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react";
import {
  useCallback,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface RichTextEditorProps {
  name?: string;
  defaultValue?: string;
  placeholder?: string;
  ariaLabel?: string;
}

export default function RichTextEditor({
  name = "contentFr",
  defaultValue = "",
  placeholder = "Racontez l'histoire…",
  ariaLabel = "Contenu de l'article",
}: RichTextEditorProps) {
  const [, rerender] = useReducer((value: number) => value + 1, 0);
  const [html, setHtml] = useState(defaultValue);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ link: false, underline: false }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
      }),
      Image.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder }),
    ],
    content: defaultValue,
    editorProps: {
      attributes: {
        class: "tiptap",
        "aria-label": ariaLabel,
      },
    },
    onUpdate: ({ editor: instance }) => {
      setHtml(instance.getHTML());
    },
    onTransaction: () => rerender(),
  });

  const setLink = useCallback(() => {
    if (!editor) return;
    const previous = (editor.getAttributes("link").href as string) ?? "";
    const url = window.prompt("Adresse du lien", previous || "https://");

    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  }, [editor]);

  const onPickImage = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file || !editor) return;

      setUploading(true);
      setError(null);

      try {
        const body = new FormData();
        body.append("file", file);

        const response = await fetch("/api/admin/uploads", {
          method: "POST",
          body,
        });
        const data = (await response.json().catch(() => null)) as
          | { url?: string; error?: string }
          | null;

        if (!response.ok || !data?.url) {
          throw new Error(data?.error ?? "Envoi impossible.");
        }

        editor
          .chain()
          .focus()
          .setImage({ src: data.url, alt: file.name })
          .run();
      } catch (uploadError) {
        setError(
          uploadError instanceof Error
            ? uploadError.message
            : "Envoi impossible.",
        );
      } finally {
        setUploading(false);
      }
    },
    [editor],
  );

  const disabled = !editor;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-800 bg-[#0B0B0C] focus-within:border-[#F2A007]">
      <div className="flex flex-wrap items-center gap-1 border-b border-gray-800 bg-[#111112] px-2 py-2">
        <ToolButton
          title="Titre 1"
          active={editor?.isActive("heading", { level: 1 })}
          disabled={disabled}
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 1 }).run()
          }
        >
          <span className="text-xs font-bold">H1</span>
        </ToolButton>
        <ToolButton
          title="Titre 2"
          active={editor?.isActive("heading", { level: 2 })}
          disabled={disabled}
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          <span className="text-xs font-bold">H2</span>
        </ToolButton>
        <ToolButton
          title="Titre 3"
          active={editor?.isActive("heading", { level: 3 })}
          disabled={disabled}
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 3 }).run()
          }
        >
          <span className="text-xs font-bold">H3</span>
        </ToolButton>

        <Separator />

        <ToolButton
          title="Gras"
          active={editor?.isActive("bold")}
          disabled={disabled}
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          <Bold size={16} />
        </ToolButton>
        <ToolButton
          title="Italique"
          active={editor?.isActive("italic")}
          disabled={disabled}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          <Italic size={16} />
        </ToolButton>
        <ToolButton
          title="Souligné"
          active={editor?.isActive("underline")}
          disabled={disabled}
          onClick={() => editor?.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon size={16} />
        </ToolButton>

        <Separator />

        <ToolButton
          title="Liste à puces"
          active={editor?.isActive("bulletList")}
          disabled={disabled}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          <List size={16} />
        </ToolButton>
        <ToolButton
          title="Liste numérotée"
          active={editor?.isActive("orderedList")}
          disabled={disabled}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered size={16} />
        </ToolButton>

        <Separator />

        <ToolButton
          title="Lien"
          active={editor?.isActive("link")}
          disabled={disabled}
          onClick={setLink}
        >
          <Link2 size={16} />
        </ToolButton>
        <ToolButton
          title="Insérer une image"
          disabled={disabled || uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploading ? (
            <span className="text-[10px] font-bold">…</span>
          ) : (
            <ImagePlus size={16} />
          )}
        </ToolButton>

        <Separator />

        <ToolButton
          title="Annuler"
          disabled={disabled || !editor?.can().chain().focus().undo().run()}
          onClick={() => editor?.chain().focus().undo().run()}
        >
          <Undo2 size={16} />
        </ToolButton>
        <ToolButton
          title="Rétablir"
          disabled={disabled || !editor?.can().chain().focus().redo().run()}
          onClick={() => editor?.chain().focus().redo().run()}
        >
          <Redo2 size={16} />
        </ToolButton>

        <button
          type="button"
          onClick={() => {
            const text = editor?.getText().trim() ?? "";
            const query = text.length > 0
              ? `?q=${encodeURIComponent(text.slice(0, 900))}`
              : "";
            window.open(`/verification${query}`, "_blank", "noopener");
          }}
          className="ml-auto flex items-center gap-1.5 rounded-full bg-[#1290D4] px-3 py-1.5 text-xs font-bold text-white transition-transform hover:scale-[1.03]"
          title="Vérifier les faits de ce texte avec l'IA"
        >
          <Sparkles size={13} />
          Vérifier
        </button>
      </div>

      <EditorContent editor={editor} />

      <input
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        ref={fileInputRef}
        onChange={onPickImage}
        className="hidden"
      />
      <input type="hidden" name={name} value={html} />

      {error && (
        <div className="border-t border-gray-800 px-3 py-2 text-xs">
          <p className="text-[#E84818]">{error}</p>
        </div>
      )}
    </div>
  );
}

function ToolButton({
  children,
  onClick,
  active,
  disabled,
  title,
}: {
  children: ReactNode;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active ? true : undefined}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-8 min-w-8 items-center justify-center rounded-md px-1.5 transition-colors ${
        active
          ? "bg-[#E84818]/20 text-[#E84818]"
          : "text-gray-400 hover:bg-white/5 hover:text-white"
      } disabled:cursor-not-allowed disabled:opacity-35`}
    >
      {children}
    </button>
  );
}

function Separator() {
  return <span className="mx-1 h-5 w-px bg-gray-800" />;
}
