'use client';

import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  Bold,
  Code2,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
  Underline,
} from 'lucide-react';

export default function BlogRichEditor({
  value,
  onChange,
  onUploadImage,
}: {
  value: string;
  onChange: (html: string) => void;
  onUploadImage: (file: File) => Promise<string | null>;
}) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [sourceMode, setSourceMode] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!sourceMode && editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value, sourceMode]);

  function exec(cmd: string, arg?: string) {
    if (sourceMode || !editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(cmd, false, arg);
    onChange(editorRef.current.innerHTML);
  }

  function handleInsertLink() {
    const url = window.prompt('Enter URL (e.g. /shop or https://...):', 'https://');
    if (!url) return;
    const clean = url.trim();
    if (!/^(https?:\/\/|\/|#|mailto:)/i.test(clean)) return;
    exec('createLink', clean);
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const url = await onUploadImage(file);
      if (url && editorRef.current && !sourceMode) {
        editorRef.current.focus();
        document.execCommand(
          'insertHTML',
          false,
          `<img src="${url}" alt="ZEROCAFF article image" loading="lazy" />`,
        );
        onChange(editorRef.current.innerHTML);
      } else if (url && sourceMode) {
        onChange(`${value}\n<img src="${url}" alt="ZEROCAFF article image" loading="lazy" />`);
      }
    } finally {
      setUploading(false);
    }
  }

  const btnStyle = {
    height: 30,
    minWidth: 30,
    padding: '0 7px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#17140e',
    border: '1px solid rgba(201,168,73,.25)',
    borderRadius: 4,
    color: '#e6dfd0',
    fontSize: 11,
    cursor: 'pointer',
    gap: 4,
  } as const;

  return (
    <div style={{ border: '1px solid rgba(201,168,73,.3)', borderRadius: 6, background: '#0b0a08', overflow: 'hidden' }}>
      <div
        role="toolbar"
        aria-label="Rich text formatting toolbar"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 5,
          padding: 8,
          borderBottom: '1px solid rgba(201,168,73,.2)',
          background: '#12100c',
        }}
      >
        <button type="button" style={btnStyle} title="Heading 2" onClick={() => exec('formatBlock', '<h2>')}>
          <Heading2 size={14} />
        </button>
        <button type="button" style={btnStyle} title="Heading 3" onClick={() => exec('formatBlock', '<h3>')}>
          <Heading3 size={14} />
        </button>
        <button type="button" style={btnStyle} title="Paragraph" onClick={() => exec('formatBlock', '<p>')}>
          <Pilcrow size={14} />
        </button>
        <button type="button" style={btnStyle} title="Bold" onClick={() => exec('bold')}>
          <Bold size={14} />
        </button>
        <button type="button" style={btnStyle} title="Italic" onClick={() => exec('italic')}>
          <Italic size={14} />
        </button>
        <button type="button" style={btnStyle} title="Underline" onClick={() => exec('underline')}>
          <Underline size={14} />
        </button>
        <button type="button" style={btnStyle} title="Bullet List" onClick={() => exec('insertUnorderedList')}>
          <List size={14} />
        </button>
        <button type="button" style={btnStyle} title="Numbered List" onClick={() => exec('insertOrderedList')}>
          <ListOrdered size={14} />
        </button>
        <button type="button" style={btnStyle} title="Quote" onClick={() => exec('formatBlock', '<blockquote>')}>
          <Quote size={14} />
        </button>
        <button type="button" style={btnStyle} title="Insert Link" onClick={handleInsertLink}>
          <Link2 size={14} />
        </button>
        <button
          type="button"
          style={btnStyle}
          title="Upload & Insert Image"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          <ImagePlus size={14} />
          <span>{uploading ? '...' : 'Image'}</span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        <button
          type="button"
          style={{
            ...btnStyle,
            marginLeft: 'auto',
            color: sourceMode ? '#080808' : '#c9a849',
            background: sourceMode ? '#c9a849' : '#17140e',
          }}
          onClick={() => setSourceMode((prev) => !prev)}
        >
          <Code2 size={13} />
          <span>{sourceMode ? 'Visual' : 'HTML'}</span>
        </button>
      </div>

      {sourceMode ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={14}
          style={{
            width: '100%',
            padding: 14,
            background: '#080808',
            color: '#f5f3ec',
            border: 0,
            outline: 'none',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 12.5,
            lineHeight: 1.6,
            resize: 'vertical',
          }}
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={() => {
            if (editorRef.current) onChange(editorRef.current.innerHTML);
          }}
          style={{
            minHeight: 280,
            maxHeight: 520,
            overflowY: 'auto',
            padding: 16,
            color: '#f5f3ec',
            fontSize: 14,
            lineHeight: 1.75,
            outline: 'none',
          }}
        />
      )}
    </div>
  );
}
