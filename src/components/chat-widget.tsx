"use client";

import Link from "next/link";
import { Fragment, useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp, CalendarCheck, MessageCircle, MessageSquareText, RotateCcw, Send, X } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string; sources?: { title: string; url: string }[] };

const storageKey = "enqodex-chat-v1";
const starters = ["What does Enqodex do?", "Which AI solutions suit a small business?", "What can I try in the demo center?", "How do I request a consultation?"];
const pathPattern = /(\/(?:services|industries|insights)\/[a-z0-9-]+|\/(?:services|industries|consultation|contact|demos|faq|about|ai-solutions|business-automation|digital-solutions|technology|how-it-works|portfolio|insights|delhi-ncr))(?![a-z0-9/-])/g;

function MessageText({ text }: { text: string }) {
  const parts = text.split(pathPattern);
  return <>{parts.map((part, index) => index % 2 === 1 ? <Link key={index} href={part}>{part}</Link> : <Fragment key={index}>{part}</Fragment>)}</>;
}

export function ChatWidget({ whatsappHref }: { whatsappHref: string }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<{ text: string; unavailable: boolean } | null>(null);
  const [view, setView] = useState<"chat" | "inquiry">("chat");
  const [inquiryState, setInquiryState] = useState<{ kind: "idle" | "sending" | "sent" | "error"; text?: string }>({ kind: "idle" });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "[]") as Message[];
      if (Array.isArray(saved)) setMessages(saved.filter((item) => (item.role === "user" || item.role === "assistant") && typeof item.content === "string").slice(-30));
    } catch {
      sessionStorage.removeItem(storageKey);
    }
  }, []);

  useEffect(() => {
    if (!pending) sessionStorage.setItem(storageKey, JSON.stringify(messages.slice(-30)));
  }, [messages, pending]);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, pending, error, open, view]);

  useEffect(() => {
    if (!open) return;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    const updateViewport = () => {
      const height = window.visualViewport?.height ?? window.innerHeight;
      document.documentElement.style.setProperty("--chat-vh", height + "px");
    };
    updateViewport();
    window.visualViewport?.addEventListener("resize", updateViewport);
    if (window.matchMedia("(max-width: 720px)").matches === false && view === "chat") inputRef.current?.focus();
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.documentElement.style.removeProperty("--chat-vh");
      window.visualViewport?.removeEventListener("resize", updateViewport);
    };
  }, [open, view]);

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  const run = useCallback(async (history: Message[]) => {
    setPending(true);
    setError(null);
    setMessages(history);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-12).map(({ role, content }) => ({ role, content })) }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => ({})) as { error?: string; unavailable?: boolean };
        setError({ text: data.error ?? "Something went wrong. Please try again.", unavailable: !!data.unavailable });
        return;
      }
      setMessages([...history, { role: "assistant", content: "" }]);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let answer = "";
      let sources: Message["sources"];
      let failed: string | null = null;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let newline: number;
        while ((newline = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, newline).trim();
          buffer = buffer.slice(newline + 1);
          if (!line) continue;
          const event = JSON.parse(line) as { type: string; text?: string; error?: string; sources?: { title: string; url: string }[] };
          if (event.type === "delta" && event.text) {
            answer += event.text;
            setMessages([...history, { role: "assistant", content: answer }]);
          } else if (event.type === "done") sources = event.sources;
          else if (event.type === "error") failed = event.error ?? "The response was interrupted.";
        }
      }
      if (failed) {
        setMessages(answer ? [...history, { role: "assistant", content: answer }] : history);
        setError({ text: failed, unavailable: false });
      } else {
        setMessages([...history, { role: "assistant", content: answer, sources }]);
      }
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setMessages(history);
      setError({ text: "We couldn’t reach the assistant. Check your connection and try again.", unavailable: false });
    } finally {
      setPending(false);
    }
  }, []);

  function send(text: string) {
    const content = text.trim();
    if (!content || pending) return;
    setDraft("");
    void run([...messages, { role: "user", content }]);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    send(draft);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send(draft);
    }
  }

  function reset() {
    abortRef.current?.abort();
    setMessages([]);
    setError(null);
    setPending(false);
    setView("chat");
    setInquiryState({ kind: "idle" });
    sessionStorage.removeItem(storageKey);
  }

  async function submitInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const message = String(data.get("message") ?? "").trim();
    const transcript = data.get("includeChat") && messages.length
      ? `\n\n--- Chat transcript ---\n${messages.map((item) => `${item.role === "user" ? "Visitor" : "Assistant"}: ${item.content}`).join("\n")}`.slice(0, 1700)
      : "";
    setInquiryState({ kind: "sending" });
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "contact", name: data.get("name"), business: data.get("business"), email: data.get("email"), service: "Website chat assistant", requirements: `${message}${transcript}`.slice(0, 3000), website: data.get("website") ?? "" }),
      });
      const result = await response.json() as { success?: boolean; error?: string; message?: string };
      if (!response.ok || !result.success) throw new Error(result.error ?? "We couldn’t send your inquiry. Please try again.");
      form.reset();
      setInquiryState({ kind: "sent", text: result.message ?? "Thanks for reaching out. Your inquiry was recorded." });
    } catch (caught) {
      setInquiryState({ kind: "error", text: caught instanceof Error ? caught.message : "We couldn’t send your inquiry. Please try again." });
    }
  }

  return (
    <>
      <button ref={buttonRef} type="button" className={`contact-float ${open ? "contact-float-open" : ""}`} aria-label={open ? "Close Enqodex AI assistant" : "Open Enqodex AI assistant"} aria-expanded={open} aria-controls="enqodex-chat" onClick={() => (open ? close() : setOpen(true))}>
        {open ? <X size={23} /> : <MessageCircle size={23} />}
      </button>
      {open && (
        <section id="enqodex-chat" className="chat-widget" role="dialog" aria-label="Enqodex AI assistant">
          <header className="chat-widget-head">
            <div><strong>Enqodex AI assistant</strong><small>AI-generated answers from our website. May contain mistakes.</small></div>
            <button type="button" className="chat-icon-button" onClick={reset} aria-label="Start a new conversation" title="New conversation"><RotateCcw size={17} /></button>
            <button type="button" className="chat-icon-button" onClick={close} aria-label="Close chat"><X size={18} /></button>
          </header>

          {view === "chat" ? (
            <>
              <div className="chat-widget-body" ref={listRef} role="log" aria-live="polite" aria-label="Conversation">
                {messages.length === 0 && (
                  <div className="chat-welcome">
                    <p>Hi! I can explain Enqodex’s services, suggest AI solutions, describe the demos, or help you reach the team.</p>
                    <div className="chat-starters">{starters.map((starter) => <button type="button" key={starter} onClick={() => send(starter)}>{starter}</button>)}</div>
                  </div>
                )}
                {messages.map((message, index) => (
                  <div className={`chat-bubble ${message.role === "user" ? "chat-bubble-user" : ""}`} key={index}>
                    <span className="visually-hidden">{message.role === "user" ? "You said:" : "Assistant said:"}</span>
                    <p><MessageText text={message.content || "…"} /></p>
                    {message.sources && message.sources.length > 0 && <div className="chat-sources">{[...new Map(message.sources.map((source) => [source.url, source])).values()].map((source) => <Link key={source.url} href={source.url}>{source.title.replace(/^(Service|Industry|FAQ|Insight article): /, "")}</Link>)}</div>}
                  </div>
                ))}
                {pending && messages[messages.length - 1]?.role === "user" && <div className="chat-bubble chat-typing" role="status"><span className="visually-hidden">Assistant is typing</span><i /><i /><i /></div>}
                {error && (
                  <div className="chat-error" role="alert">
                    <p>{error.text}</p>
                    {error.unavailable ? <div className="chat-error-actions"><a href={whatsappHref} target="_blank" rel="noreferrer">WhatsApp us</a><button type="button" onClick={() => setView("inquiry")}>Send an inquiry</button></div> : messages[messages.length - 1]?.role === "user" && <button type="button" onClick={() => void run(messages)}><RotateCcw size={14} /> Try again</button>}
                  </div>
                )}
              </div>
              <div className="chat-actions">
                <Link href="/consultation" onClick={() => setOpen(false)}><CalendarCheck size={14} /> Book a consultation</Link>
                <button type="button" onClick={() => setView("inquiry")}><MessageSquareText size={14} /> Send an inquiry</button>
                <a href={whatsappHref} target="_blank" rel="noreferrer">WhatsApp</a>
              </div>
              <form className="chat-widget-entry" onSubmit={submit}>
                <label className="visually-hidden" htmlFor="chat-input">Message to the Enqodex assistant</label>
                <textarea id="chat-input" ref={inputRef} rows={1} value={draft} maxLength={1000} disabled={pending} placeholder="Ask about Enqodex…" onChange={(event) => setDraft(event.target.value)} onKeyDown={onKeyDown} />
                <button type="submit" aria-label="Send message" disabled={pending || !draft.trim()}>{pending ? <Send size={17} /> : <ArrowUp size={18} />}</button>
              </form>
            </>
          ) : (
            <form className="chat-inquiry" onSubmit={submitInquiry}>
              <h2>Send an inquiry</h2>
              <p>Tell us a little and the Enqodex team will follow up. Please don’t include sensitive or confidential details.</p>
              <label>Your name *<input name="name" required maxLength={100} autoComplete="name" /></label>
              <label>Business name *<input name="business" required maxLength={120} autoComplete="organization" /></label>
              <label>Work email *<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
              <label>How can we help? *<textarea name="message" required maxLength={1000} rows={3} /></label>
              <div className="visually-hidden" aria-hidden="true"><label htmlFor="chat-website">Leave this field empty</label><input id="chat-website" name="website" tabIndex={-1} autoComplete="off" /></div>
              <label className="chat-check"><input type="checkbox" name="includeChat" defaultChecked /> Include this chat conversation</label>
              {inquiryState.kind === "sent" && <p className="chat-status" role="status">{inquiryState.text}</p>}
              {inquiryState.kind === "error" && <p className="chat-error-text" role="alert">{inquiryState.text}</p>}
              <div className="chat-inquiry-actions">
                <button type="button" className="chat-secondary" onClick={() => { setView("chat"); setInquiryState({ kind: "idle" }); }}>Back to chat</button>
                <button type="submit" className="chat-primary" disabled={inquiryState.kind === "sending" || inquiryState.kind === "sent"}>{inquiryState.kind === "sending" ? "Sending…" : "Send inquiry"}</button>
              </div>
            </form>
          )}
        </section>
      )}
    </>
  );
}
