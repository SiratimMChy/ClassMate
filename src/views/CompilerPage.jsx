"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import CodeMirror from 'codemirror';
import 'codemirror/mode/python/python';
import 'codemirror/mode/clike/clike';
import 'codemirror/mode/javascript/javascript';
import 'codemirror/mode/xml/xml';
import 'codemirror/mode/css/css';
import 'codemirror/mode/htmlmixed/htmlmixed';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const LANGUAGES = [
  {
    value: '71',
    name: 'Python',
    mode: 'python',
    img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
  },
  {
    value: '54',
    name: 'C++',
    mode: 'text/x-c++src',
    img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg',
  },
  {
    value: '50',
    name: 'C',
    mode: 'text/x-csrc',
    img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/c/c-original.svg',
  },
  {
    value: '62',
    name: 'Java',
    mode: 'text/x-java',
    img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg',
  },
  {
    value: '63',
    name: 'JavaScript',
    mode: 'javascript',
    img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg',
  },
  {
    value: 'html',
    name: 'HTML/CSS/JS',
    mode: 'htmlmixed',
    img: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg',
  },
];

const LANG_MAP = Object.fromEntries(LANGUAGES.map((l) => [l.value, l]));

const TEMPLATES = {
  '71': `# Python\nprint("Hello, World!")`,
  '54': `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    cout << "Hello, World!" << endl;\n    return 0;\n}`,
  '50': `#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}`,
  '62': `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}`,
  '63': `console.log("Hello, World!");`,
  html: {
    html: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>My Page</title>\n</head>\n<body>\n  <h1>Hello, ClassMate!</h1>\n</body>\n</html>`,
    css: `body {\n  font-family: Inter, sans-serif;\n  background: #f8fafc;\n  padding: 2rem;\n}\nh1 { color: #ea580c; }`,
    js: `console.log("Hello from JS!");`,
  },
};

export default function CompilerPage() {
  useDocumentTitle('Online Compiler — ClassMate');

  const [currentLang, setCurrentLang] = useState('71');
  const [activeTab, setActiveTab] = useState('html');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [stdin, setStdin] = useState('');
  const [output, setOutput] = useState({ text: '', state: 'idle' });
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [htmlSrcDoc, setHtmlSrcDoc] = useState('');
  const [editorWidthPct, setEditorWidthPct] = useState(55);

  const editorMountRef = useRef(null);
  const editorsRef = useRef({});
  const pickerRef = useRef(null);
  const ideWrapRef = useRef(null);
  const draggingRef = useRef(false);
  const runHandlerRef = useRef(() => {});

  const updatePreview = useCallback(() => {
    const eds = editorsRef.current;
    if (!eds.html) return;
    const h = eds.html.getValue();
    const c = eds.css ? `<style>${eds.css.getValue()}</style>` : '';
    const j = eds.js ? `<script>${eds.js.getValue()}</script>` : '';
    setHtmlSrcDoc(h + c + j);
  }, []);

  const createEditor = useCallback((mode, value) => {
    const mount = editorMountRef.current;
    if (!mount) return null;
    const ta = document.createElement('textarea');
    ta.value = value;
    mount.appendChild(ta);
    const cm = CodeMirror.fromTextArea(ta, {
      mode,
      theme: 'dracula',
      lineNumbers: true,
      lineWrapping: false,
      indentUnit: 4,
      tabSize: 4,
      autofocus: true,
      extraKeys: {
        'Ctrl-Enter': () => runHandlerRef.current(),
        'Cmd-Enter': () => runHandlerRef.current(),
      },
    });
    cm.setSize('100%', '100%');
    return cm;
  }, []);

  useEffect(() => {
    const mount = editorMountRef.current;
    if (!mount) return;
    mount.innerHTML = '';
    editorsRef.current = {};

    if (currentLang === 'html') {
      ['html', 'css', 'js'].forEach((t) => {
        const mode = t === 'html' ? 'htmlmixed' : t;
        const cm = createEditor(mode, TEMPLATES.html[t]);
        if (cm) {
          editorsRef.current[t] = cm;
          cm.getWrapperElement().style.display = t === 'html' ? 'block' : 'none';
          cm.on('change', updatePreview);
        }
      });
      setActiveTab('html');
      updatePreview();
    } else {
      const meta = LANG_MAP[currentLang];
      const cm = createEditor(meta?.mode || 'text/plain', TEMPLATES[currentLang] || '');
      if (cm) editorsRef.current.main = cm;
      setOutput({ text: '', state: 'idle' });
    }

    return () => {
      Object.values(editorsRef.current).forEach((cm) => {
        try {
          cm.toTextArea();
        } catch {
          // ignore
        }
      });
      editorsRef.current = {};
      if (mount) mount.innerHTML = '';
    };
  }, [currentLang, createEditor, updatePreview]);

  useEffect(() => {
    if (currentLang !== 'html') return;
    ['html', 'css', 'js'].forEach((t) => {
      const cm = editorsRef.current[t];
      if (cm) {
        cm.getWrapperElement().style.display = t === activeTab ? 'block' : 'none';
        if (t === activeTab) cm.refresh();
      }
    });
  }, [activeTab, currentLang]);

  const handleRun = useCallback(async () => {
    if (currentLang === 'html') {
      updatePreview();
      return;
    }

    const code = editorsRef.current.main ? editorsRef.current.main.getValue().trim() : '';
    if (!code) {
      setOutput({ text: '⚠️ Editor is empty.', state: 'error' });
      return;
    }

    setOutput({ text: 'Running…', state: 'running' });
    setRunning(true);

    try {
      const res = await fetch('/api/compiler/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          source_code: code,
          language_id: parseInt(currentLang, 10),
          stdin,
        }),
      });
      const r = await res.json();

      if (r.stdout) setOutput({ text: r.stdout.trimEnd(), state: 'success' });
      else if (r.stderr) setOutput({ text: 'Runtime Error:\n\n' + r.stderr, state: 'error' });
      else if (r.compile_output)
        setOutput({ text: 'Compile Error:\n\n' + r.compile_output, state: 'error' });
      else setOutput({ text: 'No output returned.', state: 'error' });
    } catch (err) {
      setOutput({ text: 'Connection error:\n' + err.message, state: 'error' });
    } finally {
      setRunning(false);
    }
  }, [currentLang, stdin, updatePreview]);

  runHandlerRef.current = handleRun;

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runHandlerRef.current();
      }
    };
    const onMouseMove = (e) => {
      if (!draggingRef.current || !ideWrapRef.current) return;
      const rect = ideWrapRef.current.getBoundingClientRect();
      const pct = Math.min(Math.max(((e.clientX - rect.left) / rect.width) * 100, 25), 78);
      setEditorWidthPct(pct);
      Object.values(editorsRef.current).forEach((cm) => cm.refresh());
    };
    const onMouseUp = () => {
      if (draggingRef.current) {
        draggingRef.current = false;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    };
    const onOutsideClick = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) setPickerOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    document.addEventListener('click', onOutsideClick);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('click', onOutsideClick);
    };
  }, []);

  const selectLanguage = (val) => {
    setCurrentLang(val);
    setPickerOpen(false);
    setSheetOpen(false);
  };

  const handleCopy = () => {
    const code =
      currentLang === 'html'
        ? editorsRef.current[activeTab]?.getValue() || ''
        : editorsRef.current.main?.getValue() || '';
    if (!code) return;
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      toast.success('Code copied to clipboard!');
      setTimeout(() => setCopied(false), 1800);
    });
  };

  const handleClearEditor = () => {
    const target = currentLang === 'html' ? editorsRef.current[activeTab] : editorsRef.current.main;
    if (target) target.setValue('');
  };

  const selectedMeta = LANG_MAP[currentLang];

  return (
    <div className="compiler-shell flex h-screen flex-col overflow-hidden bg-obsidian-950 pt-16 text-slate-100">
      {/* IDE Toolbar */}
      <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-900/90 px-3 sm:px-4">
        <div className="flex items-center gap-2.5">
          {/* Desktop Language Picker */}
          <div className="relative hidden sm:block" ref={pickerRef}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPickerOpen((prev) => !prev);
              }}
              className="inline-flex h-8 items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-xs font-semibold text-slate-100 transition-colors hover:border-blue-500"
            >
              <img src={selectedMeta.img} alt={selectedMeta.name} className="h-4 w-4" />
              <span>{selectedMeta.name}</span>
              <i
                className={`fas fa-chevron-down text-[9px] text-slate-400 transition-transform ${
                  pickerOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {pickerOpen && (
              <div className="animate-fade-up absolute left-0 z-30 mt-2 w-48 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900 p-1.5 shadow-2xl">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.value}
                    type="button"
                    onClick={() => selectLanguage(lang.value)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                      currentLang === lang.value
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:bg-zinc-800 hover:text-white'
                    }`}
                  >
                    <img src={lang.img} alt={lang.name} className="h-4 w-4" />
                    <span>{lang.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Language Sheet Trigger */}
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 text-xs font-semibold text-slate-100 sm:hidden"
          >
            <img src={selectedMeta.img} alt={selectedMeta.name} className="h-3.5 w-3.5" />
            <span>{selectedMeta.name}</span>
            <i className="fas fa-chevron-down text-[9px] text-slate-400" />
          </button>

          {currentLang === 'html' && (
            <div className="flex items-center rounded-lg bg-obsidian-950 p-0.5">
              {['html', 'css', 'js'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setActiveTab(t)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold uppercase transition-colors ${
                    activeTab === t
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopy}
            title="Copy code"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            <i className={`fas ${copied ? 'fa-check text-emerald-400' : 'fa-copy'} text-xs`} />
          </button>
          <button
            type="button"
            onClick={handleClearEditor}
            title="Clear editor"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            <i className="fas fa-eraser text-xs" />
          </button>
          <button
            type="button"
            onClick={handleRun}
            disabled={running}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white shadow-sm shadow-emerald-950/40 transition-all hover:bg-emerald-500 disabled:opacity-60"
          >
            <i className={`fas ${running ? 'fa-spinner fa-spin' : 'fa-play'} text-[10px]`} />
            <span>{running ? 'Running' : 'Run'}</span>
          </button>
        </div>
      </div>

      {/* Split Workspace */}
      <div ref={ideWrapRef} className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div
          className="flex min-h-[45%] flex-col border-b border-zinc-800 lg:min-h-0 lg:border-b-0"
          style={{ flexBasis: `${editorWidthPct}%` }}
        >
          <div ref={editorMountRef} className="min-h-0 flex-1 overflow-hidden bg-[#0d0d0f]" />
        </div>

        <div
          onMouseDown={() => {
            draggingRef.current = true;
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
          }}
          className="hidden w-1.5 shrink-0 cursor-col-resize bg-zinc-800 transition-colors hover:bg-blue-500 lg:block"
        />

        <div className="flex min-h-0 flex-1 flex-col bg-[#0d0d0f]">
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-900/70 px-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300">
              <i
                className={`fas ${
                  currentLang === 'html' ? 'fa-eye' : 'fa-terminal'
                } text-blue-400`}
              />
              {currentLang === 'html' ? 'Live Preview' : 'Output'}
            </span>
            {currentLang !== 'html' && (
              <button
                type="button"
                onClick={() => setOutput({ text: '', state: 'idle' })}
                title="Clear output"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-zinc-800 hover:text-white"
              >
                <i className="fas fa-xmark text-xs" />
              </button>
            )}
          </div>

          {currentLang === 'html' ? (
            <iframe
              title="HTML Live Preview"
              srcDoc={htmlSrcDoc}
              className="min-h-0 w-full flex-1 bg-white"
            />
          ) : (
            <>
              <div className="min-h-0 flex-1 overflow-auto p-4 font-mono text-xs sm:text-sm">
                {output.text ? (
                  <pre
                    className={`whitespace-pre-wrap leading-relaxed ${
                      output.state === 'error'
                        ? 'text-rose-400'
                        : output.state === 'running'
                          ? 'text-blue-300'
                          : 'text-emerald-300'
                    }`}
                  >
                    {output.text}
                  </pre>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-center text-slate-500">
                    <i className="fas fa-terminal text-2xl text-slate-700" />
                    <p className="mt-2 font-sans text-xs">Run your code to see output here</p>
                    <kbd className="mt-2 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[10px] text-slate-400">
                      Ctrl + Enter
                    </kbd>
                  </div>
                )}
              </div>

              <div className="flex h-32 shrink-0 flex-col border-t border-zinc-800 bg-zinc-900/60">
                <div className="flex items-center gap-2 border-b border-zinc-800/80 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <i className="fas fa-keyboard text-blue-400" /> stdin
                </div>
                <textarea
                  value={stdin}
                  onChange={(e) => setStdin(e.target.value)}
                  placeholder="Provide input for your program here…"
                  className="flex-1 resize-none bg-transparent p-3 font-mono text-xs text-slate-200 outline-none placeholder:text-slate-600"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex h-7 shrink-0 items-center justify-between border-t border-zinc-800 bg-zinc-900 px-4 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <i className="fas fa-code-branch text-blue-400" /> ClassMate IDE
        </span>
        <span className="inline-flex items-center gap-1.5">
          <img src={selectedMeta.img} alt={selectedMeta.name} className="h-3 w-3" />
          {selectedMeta.name}
        </span>
        <span className="hidden sm:inline">Ctrl + Enter to Run</span>
      </div>

      {/* Mobile Bottom Sheet */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-obsidian-950/70 backdrop-blur-xs sm:hidden"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl border-t border-zinc-800 bg-zinc-900 p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-zinc-700" />
            <p className="mb-3 text-sm font-bold text-white">Select Language</p>
            <div className="grid grid-cols-2 gap-2.5">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.value}
                  type="button"
                  onClick={() => selectLanguage(lang.value)}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-semibold ${
                    currentLang === lang.value
                      ? 'border-blue-500 bg-blue-500/20 text-white'
                      : 'border-zinc-700 bg-zinc-800 text-slate-300'
                  }`}
                >
                  <img src={lang.img} alt={lang.name} className="h-4 w-4" />
                  <span>{lang.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
