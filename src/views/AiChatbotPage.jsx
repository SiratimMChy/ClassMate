"use client";

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { confirmDelete, sweetToast } from '../utils/alerts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const STORAGE_KEY = 'saved-chats-v2';

const QUICK_CHIPS = [
  { icon: 'fa-lightbulb', label: 'Explain recursion', msg: 'Explain the concept of recursion in programming' },
  { icon: 'fa-chart-simple', label: 'Calculate CGPA', msg: 'How do I calculate CGPA from my grades?' },
  { icon: 'fa-book', label: 'Exam prep tips', msg: 'Give me tips for exam preparation' },
  { icon: 'fa-cubes', label: 'What is OOP?', msg: 'What is object-oriented programming?' },
];

function getTimestamp() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function loadMessages() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveMessages(messages) {
  try {
    const serializable = messages.map((m) => ({
      id: m.id,
      role: m.role,
      text: m.text,
      timestamp: m.timestamp,
      error: Boolean(m.error),
      attachments: (m.attachments || []).map((a) => ({
        name: a.name,
        ext: a.ext,
        isImage: a.isImage,
        dataUrl: a.dataUrl && a.dataUrl.length < 300000 ? a.dataUrl : undefined,
      })),
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
  } catch {
    // ignore storage quota errors
  }
}

function readAsDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(undefined);
    reader.readAsDataURL(file);
  });
}

export default function AiChatbotPage() {
  useDocumentTitle('StudyMate AI — ClassMate');

  const [messages, setMessages] = useState(loadMessages);
  const [input, setInput] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [validationError, setValidationError] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimerRef = useRef(null);
  const isGeneratingRef = useRef(false);
  const messagesRef = useRef(messages);

  messagesRef.current = messages;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      selectedFiles.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateBotMessage = (id, patch, persist = false) => {
    setMessages((prev) => {
      const next = prev.map((m) => (m.id === id ? { ...m, ...patch } : m));
      if (persist) saveMessages(next);
      return next;
    });
  };

  const stopResponse = () => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    isGeneratingRef.current = false;
    setIsGenerating(false);
    saveMessages(messagesRef.current);
  };

  const startTypingEffect = (botId, fullText) => {
    const chars = fullText.split('');
    let idx = 0;
    let buffer = '';

    const typeNext = () => {
      if (!isGeneratingRef.current) {
        updateBotMessage(botId, { text: buffer, loading: false }, true);
        return;
      }
      if (idx < chars.length) {
        const ch = chars[idx++];
        buffer += ch;
        const delay = /[.,!?]/.test(ch) ? 260 : Math.random() * 8 + 10;
        updateBotMessage(botId, { text: buffer, loading: false });
        typingTimerRef.current = setTimeout(typeNext, delay);
      } else {
        isGeneratingRef.current = false;
        setIsGenerating(false);
        updateBotMessage(botId, { text: buffer, loading: false }, true);
      }
    };
    typeNext();
  };

  const generateAPIResponse = async (botId, promptText) => {
    const maxRetries = 2;
    let retryCount = 0;

    const tryRequest = async () => {
      try {
        const response = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: promptText,
          }),
        });

        const rawText = await response.text();
        let data;
        try {
          data = rawText ? JSON.parse(rawText) : null;
        } catch {
          throw new Error('Invalid response from AI service');
        }

        if (!response.ok) {
          const errorMsg =
            data?.error || `Error: ${response.status} ${response.statusText}`;
          const isOverloaded =
            /overload|rate limit|unavailable/i.test(errorMsg) ||
            [429, 503, 502, 500].includes(response.status);
          if (isOverloaded && retryCount < maxRetries) {
            retryCount++;
            const waitMs = Math.pow(2, retryCount) * 1000;
            updateBotMessage(botId, {
              text: `Model is busy — retrying in ${Math.round(waitMs / 1000)}s... (${retryCount}/${maxRetries})`,
              loading: false,
            });
            await new Promise((resolve) => setTimeout(resolve, waitMs));
            return tryRequest();
          }
          throw new Error(errorMsg);
        }

        const apiResponse = data?.reply;
        if (!apiResponse) throw new Error('Invalid response format from AI service');

        startTypingEffect(botId, apiResponse);
      } catch (error) {
        let errorMessage = error.message;
        if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
          errorMessage = 'Cannot connect to the API. Please check your internet connection.';
        } else if (error.message.includes('NetworkError')) {
          errorMessage = 'Network error occurred. Please check your connection and try again.';
        } else if (error.message.includes('CORS')) {
          errorMessage = 'Access to API is restricted. Please check API key and permissions.';
        }

        if (retryCount < maxRetries && /network|fetch|NetworkError|timeout/i.test(error.message)) {
          retryCount++;
          const waitMs = Math.min(1000 * Math.pow(2, retryCount), 8000);
          updateBotMessage(botId, {
            text: `Connection issue — retrying in ${Math.round(waitMs / 1000)}s... (${retryCount}/${maxRetries})`,
            loading: false,
          });
          await new Promise((resolve) => setTimeout(resolve, waitMs));
          return tryRequest();
        }

        isGeneratingRef.current = false;
        setIsGenerating(false);
        updateBotMessage(
          botId,
          { text: `Sorry, I encountered an error: ${errorMessage}`, loading: false, error: true },
          true
        );
      }
    };

    await tryRequest();
  };

  const sendMessage = async (overrideText) => {
    if (isGeneratingRef.current) {
      stopResponse();
      return;
    }

    const rawText = (typeof overrideText === 'string' ? overrideText : input).trim();
    if (!rawText) {
      setValidationError(true);
      setTimeout(() => setValidationError(false), 1800);
      return;
    }

    const filesToSend = [...selectedFiles];
    const attachmentNames = filesToSend.map((f) => f.file.name).join(', ');
    const messageForApi = rawText + (attachmentNames ? `\nAttached files: ${attachmentNames}` : '');

    const attachments = await Promise.all(
      filesToSend.map(async (item) => {
        const isImage = item.file.type.startsWith('image/');
        const ext = (item.file.name.split('.').pop() || '').toUpperCase();
        const dataUrl = isImage ? await readAsDataUrl(item.file) : undefined;
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
        return { name: item.file.name, ext, isImage, dataUrl };
      })
    );

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: messageForApi,
      attachments,
      timestamp: getTimestamp(),
    };

    const botId = `b-${Date.now() + 1}`;
    const botPlaceholder = {
      id: botId,
      role: 'bot',
      text: '',
      loading: true,
      timestamp: getTimestamp(),
    };

    isGeneratingRef.current = true;
    setIsGenerating(true);
    setSelectedFiles([]);
    setInput('');
    setMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      if (!isGeneratingRef.current) return;
      setMessages((prev) => [...prev, botPlaceholder]);
      generateAPIResponse(botId, messageForApi);
    }, 350);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles((prev) => {
      const next = [...prev];
      files.forEach((f) => {
        if (!next.some((sf) => sf.file.name === f.name && sf.file.size === f.size)) {
          next.push({
            file: f,
            previewUrl: f.type.startsWith('image/') ? URL.createObjectURL(f) : null,
          });
        }
      });
      return next;
    });
    e.target.value = '';
  };

  const removeAttachment = (idx) => {
    setSelectedFiles((prev) => {
      const target = prev[idx];
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleClearChat = async () => {
    const confirmed = await confirmDelete({
      title: 'Delete all chats?',
      text: 'Your saved StudyMate AI conversation history will be permanently cleared.',
      confirmButtonText: 'Yes, clear all',
    });
    if (confirmed) {
      stopResponse();
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('saved-chats');
      setMessages([]);
      sweetToast('Chat history deleted.', 'success');
    }
  };

  const handleCopy = (id, text) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      toast.success('Response copied!');
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    });
  };

  return (
    <div className="flex h-screen flex-col bg-slate-50 pt-16">
      {/* Messages / Welcome area */}
      <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-3xl">
          {messages.length === 0 ? (
            <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-2xl text-white shadow-xl shadow-blue-600/25">
                <i className="fas fa-robot" />
              </div>
              <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
                Hi, I&apos;m{' '}
                <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">
                  StudyMate AI
                </span>
              </h1>
              <p className="mt-2 max-w-md text-sm text-slate-500 sm:text-base">
                Your academic assistant powered by Llama 3. Ask anything about courses, exams, or
                programming.
              </p>

              <div className="mt-8 grid w-full max-w-xl gap-3 sm:grid-cols-2">
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => sendMessage(chip.msg)}
                    className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-left text-sm font-medium text-slate-700 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/40 hover:text-blue-700 hover:shadow-md"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                      <i className={`fas ${chip.icon} text-xs`} />
                    </span>
                    <span>{chip.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {messages.map((m) =>
                m.role === 'user' ? (
                  <div key={m.id} className="flex justify-end">
                    <div className="max-w-[82%] rounded-2xl rounded-br-md bg-gradient-to-br from-blue-500 to-cyan-500 px-4 py-3 text-white shadow-md shadow-blue-600/15">
                      <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.text}</p>
                      {m.attachments && m.attachments.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {m.attachments.map((att, idx) =>
                            att.isImage && att.dataUrl ? (
                              <img
                                key={`${att.name}-${idx}`}
                                src={att.dataUrl}
                                alt={att.name}
                                className="h-16 w-16 rounded-lg object-cover ring-1 ring-white/25"
                              />
                            ) : (
                              <span
                                key={`${att.name}-${idx}`}
                                className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-semibold"
                              >
                                <i className="fas fa-file text-[10px]" />
                                {att.ext || 'FILE'}
                              </span>
                            )
                          )}
                        </div>
                      )}
                      <p className="mt-1.5 text-right text-[10px] text-blue-100/80">
                        {m.timestamp}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div key={m.id} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-xs text-blue-300 shadow-sm">
                      <i className="fas fa-robot" />
                    </span>
                    <div
                      className={`max-w-[85%] rounded-2xl rounded-tl-md border px-4 py-3 shadow-sm ${
                        m.error
                          ? 'border-rose-200 bg-rose-50 text-rose-800'
                          : 'border-slate-200/80 bg-white text-slate-800'
                      }`}
                    >
                      {m.loading ? (
                        <div className="flex items-center gap-1.5 py-1.5">
                          <span className="cm-typing-dot h-2 w-2 rounded-full bg-blue-500" />
                          <span className="cm-typing-dot h-2 w-2 rounded-full bg-blue-500" />
                          <span className="cm-typing-dot h-2 w-2 rounded-full bg-blue-500" />
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.text}</p>
                      )}
                      <div className="mt-2 flex items-center justify-between gap-4 border-t border-slate-100 pt-1.5">
                        <span className="text-[10px] text-slate-400">{m.timestamp}</span>
                        {!m.loading && m.text && (
                          <button
                            type="button"
                            onClick={() => handleCopy(m.id, m.text)}
                            title="Copy response"
                            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-slate-400 transition-colors hover:bg-slate-100 hover:text-blue-600"
                          >
                            <i className={`fas ${copiedId === m.id ? 'fa-check text-emerald-500' : 'fa-copy'}`} />
                            {copiedId === m.id ? 'Copied' : 'Copy'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              )}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-slate-200/80 bg-white/90 px-4 py-3.5 backdrop-blur-xl sm:px-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="mx-auto max-w-3xl"
        >
          {selectedFiles.length > 0 && (
            <div className="mb-2.5 flex flex-wrap gap-2">
              {selectedFiles.map((item, idx) => (
                <div
                  key={`${item.file.name}-${idx}`}
                  className="relative flex h-14 w-14 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-600"
                >
                  {item.previewUrl ? (
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="h-full w-full rounded-xl object-cover"
                    />
                  ) : (
                    (item.file.name.split('.').pop() || '').toUpperCase()
                  )}
                  <button
                    type="button"
                    onClick={() => removeAttachment(idx)}
                    className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-zinc-900 text-[10px] text-white hover:bg-rose-600"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          <div
            className={`flex items-center gap-2 rounded-2xl border bg-slate-50 p-1.5 transition-all ${
              validationError
                ? 'border-rose-400 ring-4 ring-rose-500/10'
                : 'border-slate-200 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10'
            }`}
          >
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach file"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-200/60 hover:text-blue-600"
            >
              <i className="fas fa-paperclip text-sm" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />
            <input
              type="text"
              placeholder={validationError ? 'Please enter a message first…' : 'Ask StudyMate anything…'}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="min-w-0 flex-1 bg-transparent px-1 text-sm text-zinc-900 outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              title={isGenerating ? 'Stop generating' : 'Send message'}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm transition-all ${
                isGenerating
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-gradient-to-br from-blue-500 to-cyan-500 hover:from-blue-400 hover:to-cyan-400'
              }`}
            >
              <i className={`fas ${isGenerating ? 'fa-stop' : 'fa-paper-plane'} text-xs`} />
            </button>
            <button
              type="button"
              onClick={handleClearChat}
              title="Clear chat"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
            >
              <i className="fas fa-trash-alt text-xs" />
            </button>
          </div>
          <p className="mt-2 text-center text-[11px] text-slate-400">
            AI can make mistakes. Double-check important academic information.
          </p>
        </form>
      </div>
    </div>
  );
}
