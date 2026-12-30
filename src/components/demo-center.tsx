"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { ArrowRight, Bot, Check, CirclePlay, Code2, FileSearch, Headphones, LoaderCircle, MessageSquare, Scissors, Sparkles, Workflow } from "lucide-react";

type DemoId = "chatbot" | "receptionist" | "call-center" | "automation" | "documents" | "marketing" | "video" | "web";

const demos: { id: DemoId; name: string; icon: typeof Bot }[] = [
  { id: "chatbot", name: "AI chatbot", icon: MessageSquare },
  { id: "receptionist", name: "AI receptionist", icon: Headphones },
  { id: "call-center", name: "Call center flow", icon: Workflow },
  { id: "automation", name: "Business automation", icon: Sparkles },
  { id: "documents", name: "Document processing", icon: FileSearch },
  { id: "marketing", name: "Marketing creative", icon: Sparkles },
  { id: "video", name: "Video clipping", icon: Scissors },
  { id: "web", name: "Website concepts", icon: Code2 },
];

type RunState<T> = { status: "idle" | "loading" | "done" | "error"; result?: T; error?: string; unavailable?: boolean };

function useDemo<T>(id: DemoId) {
  const [state, setState] = useState<RunState<T>>({ status: "idle" });
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  const run = useCallback(async (body: object): Promise<T | null> => {
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    const timeout = setTimeout(() => abort.abort(), 40_000);
    setState((current) => ({ ...current, status: "loading", error: undefined }));
    try {
      const response = await fetch(`/api/demos/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: abort.signal });
      const data = await response.json().catch(() => ({})) as { result?: T; error?: string; unavailable?: boolean };
      if (!response.ok || !data.result) {
        setState({ status: "error", error: data.error ?? "Something went wrong. Please try again.", unavailable: !!data.unavailable });
        return null;
      }
      setState({ status: "done", result: data.result });
      return data.result;
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === "AbortError";
      setState({ status: "error", error: timedOut ? "The AI took too long to respond. Please try again." : "We couldn’t reach the demo service. Check your connection and try again." });
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }, [id]);

  const reset = useCallback(() => setState({ status: "idle" }), []);
  return { state, run, reset, loading: state.status === "loading" };
}

function ErrorNote({ message }: { message?: string }) {
  return message ? <p className="demo-error" role="alert">{message}</p> : null;
}

function RunButton({ loading, children, disabled }: { loading: boolean; children: ReactNode; disabled?: boolean }) {
  return <button className="button button-primary" type="submit" disabled={loading || disabled}>{loading ? <><LoaderCircle size={17} className="spin" /> Generating…</> : children}</button>;
}

function Heading({ title, text }: { title: string; text: string }) {
  return <><h2 style={{ fontSize: "1.7rem" }}>{title}</h2><p className="muted">{text}</p></>;
}

type Turn = { role: "user" | "assistant"; content: string };

function ChatbotDemo({ disabled }: { disabled: boolean }) {
  const { state, run, loading } = useDemo<{ reply: string }>("chatbot");
  const [messages, setMessages] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => { if (list.current) list.current.scrollTop = list.current.scrollHeight; }, [messages, loading]);

  async function send(history: Turn[]) {
    setMessages(history);
    const result = await run({ messages: history });
    if (result) setMessages([...history, { role: "assistant", content: result.reply }]);
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || loading) return;
    setDraft("");
    void send([...messages, { role: "user", content: text }]);
  }
  return <div>
    <Heading title="A helpful first conversation" text="Chat with an AI assistant for a fictional café, “Maple Street Café”. Replies are generated live by a language model using invented sample facts." />
    <div className="chat-window">
      <div className="chat-messages" ref={list} role="log" aria-label="Demo conversation">
        {messages.length === 0 && <p className="muted">Try: “What are your opening hours?” or “Can I book a table for 4 on Friday?”</p>}
        {messages.map((message, index) => <div className={`chat-message ${message.role === "user" ? "chat-message-user" : ""}`} key={index}><span>{message.role === "user" ? "You" : "AI assistant (sample café)"}</span><p>{message.content}</p></div>)}
        {loading && <div className="chat-message" role="status"><span>AI assistant (sample café)</span><p>Thinking…</p></div>}
      </div>
      <form className="chat-entry" onSubmit={submit}><label className="visually-hidden" htmlFor="demo-question">Ask the sample café assistant</label><input id="demo-question" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={500} placeholder="Ask a question…" disabled={disabled} /><button className="button button-primary button-small" type="submit" disabled={disabled || loading || !draft.trim()}>Send</button></form>
    </div>
    <ErrorNote message={state.status === "error" ? state.error : undefined} />
    {state.status === "error" && messages[messages.length - 1]?.role === "user" && <button className="button button-secondary button-small" type="button" onClick={() => void send(messages)}>Try again</button>}
  </div>;
}

type Handoff = { callerName: string; reason: string; preferredTime: string; callback: string; summary: string };

function ReceptionistDemo({ disabled }: { disabled: boolean }) {
  const { state, run, loading } = useDemo<{ reply: string; handoff: Handoff | null }>("receptionist");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [handoff, setHandoff] = useState<Handoff | null>(null);
  const [draft, setDraft] = useState("");

  async function send(history: Turn[]) {
    setTurns(history);
    const result = await run({ messages: history });
    if (result) {
      setTurns([...history, { role: "assistant", content: result.reply }]);
      if (result.handoff) setHandoff(result.handoff);
    }
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || loading) return;
    setDraft("");
    void send([...turns, { role: "user", content: text }]);
  }
  return <div>
    <Heading title="A text-based receptionist call" text="You play the caller for a fictional café. The AI receptionist replies live and prepares a handoff for a team member. This demo is text only: no microphone, speech, or phone line is used." />
    <div className="call-demo">
      <div className="call-visual"><span className="call-orbit"><Headphones size={35} /></span><span className="call-status">{loading ? "Receptionist is replying…" : turns.length ? "Conversation in progress" : "Type what a caller might say"}</span></div>
      <div className="call-transcript" role="log" aria-live="polite" aria-label="Call transcript">
        {turns.length === 0 && <p className="muted">Try: “Hi, I’d like to ask about booking a table on Friday.”</p>}
        {turns.map((turn, index) => <p key={index}>{turn.role === "user" ? "Caller" : "Receptionist"}: {turn.content}</p>)}
        {handoff && <p className="handoff-note"><Check size={15} /> Handoff for a team member: {handoff.summary || `${handoff.callerName} · ${handoff.reason} · ${handoff.preferredTime} · ${handoff.callback}`}</p>}
      </div>
    </div>
    <form className="demo-inline-form" onSubmit={submit}>
      <label className="visually-hidden" htmlFor="receptionist-input">Caller message</label>
      <input id="receptionist-input" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={500} placeholder="Say something as the caller…" disabled={disabled} />
      <button className="button button-primary" type="submit" disabled={disabled || loading || !draft.trim()}>{loading ? <LoaderCircle size={17} className="spin" /> : <CirclePlay size={17} />} Send</button>
    </form>
    <ErrorNote message={state.status === "error" ? state.error : undefined} />
    {state.status === "error" && turns[turns.length - 1]?.role === "user" && <button className="button button-secondary button-small" type="button" onClick={() => void send(turns)}>Try again</button>}
  </div>;
}

type Triage = { intent: string; category: string; urgency: string; sentiment: string; queue: string; summary: string; suggestedFirstResponse: string; missingInfo: string[] };

function CallCenterDemo({ disabled }: { disabled: boolean }) {
  const { state, run, loading } = useDemo<Triage>("call-center");
  const [message, setMessage] = useState("");
  const result = state.result;
  const steps = result ? [
    ["Incoming question", message.length > 90 ? `${message.slice(0, 90)}…` : message],
    ["Identify request", `${result.intent} · ${result.category} · ${result.urgency} urgency · ${result.sentiment}`],
    ["Route with context", `${result.queue}: ${result.summary}`],
    ["Person follows up", result.suggestedFirstResponse || "A team member picks up the request."],
  ] : [];
  return <div>
    <Heading title="From incoming call to helpful handoff" text="Describe what a customer says. A live AI model classifies the request and recommends where to route it. It does not place or receive calls." />
    <form onSubmit={(event) => { event.preventDefault(); void run({ message }); }}>
      <div className="field"><label htmlFor="cc-message">Customer message</label><textarea id="cc-message" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={800} required minLength={5} placeholder="e.g. My order was supposed to arrive Monday and I still have no update. I need it urgently." disabled={disabled} /></div>
      <div className="demo-actions"><RunButton loading={loading} disabled={disabled || message.trim().length < 5}>Analyze and route <ArrowRight size={16} /></RunButton></div>
    </form>
    <ErrorNote message={state.status === "error" ? state.error : undefined} />
    {result && <><div className="route-flow">{steps.map(([title, detail]) => <div className="route-step route-step-done" key={title}><span><Check size={17} /></span><strong>{title}</strong><small>{detail}</small></div>)}</div>{result.missingInfo.length > 0 && <p className="form-note">Details the agent should ask for: {result.missingInfo.join("; ")}.</p>}</>}
  </div>;
}

type Automation = { fields: Record<string, string>; missingDetails: string[]; ownerTeam: string; priority: string; draftReply: string };

function AutomationDemo({ disabled }: { disabled: boolean }) {
  const { state, run, loading } = useDemo<Automation>("automation");
  const [inquiry, setInquiry] = useState("");
  const r = state.result;
  const rows = r ? [
    ["Capture inquiry", Object.entries(r.fields).filter(([, value]) => value).map(([key, value]) => `${key}: ${value}`).join(" · ") || "No structured fields found"],
    ["Check required details", r.missingDetails.length ? `Missing: ${r.missingDetails.join(", ")}` : "All required details present"],
    ["Assign a team owner", `${r.ownerTeam} team · ${r.priority} priority`],
    ["Confirm next step", "Draft customer reply prepared for review"],
  ] : [];
  return <div>
    <Heading title="A small workflow, made visible" text="Paste a customer inquiry. A live AI model extracts the details, finds what is missing, suggests an owner, and drafts a reply for a person to review. No external systems are connected." />
    <form onSubmit={(event) => { event.preventDefault(); void run({ inquiry }); }}>
      <div className="field"><label htmlFor="auto-inquiry">Customer inquiry</label><textarea id="auto-inquiry" value={inquiry} onChange={(event) => setInquiry(event.target.value)} maxLength={1500} minLength={10} required placeholder="e.g. Hi, I'm Priya from Acme. We'd like a chatbot on our website. You can reach me at priya@acme.example." disabled={disabled} /></div>
      <div className="demo-actions"><RunButton loading={loading} disabled={disabled || inquiry.trim().length < 10}>Run workflow <Workflow size={16} /></RunButton></div>
    </form>
    <ErrorNote message={state.status === "error" ? state.error : undefined} />
    {r && <><div className="automation-board">{rows.map(([title, detail]) => <div className="automation-row" key={title}><span className="automation-check done"><Check size={15} /></span><div><strong>{title}</strong><small>{detail}</small></div></div>)}</div><div className="demo-result"><span className="eyebrow">Draft reply (review before sending)</span><p>{r.draftReply}</p></div></>}
  </div>;
}

type Extraction = { documentType: string; fields: { label: string; value: string }[]; warnings: string[]; needsReview: boolean };
const sampleInvoice = "SAMPLE SUPPLY CO.\nINVOICE\nReference: INV-2048\nDate: 12 May 2026\nBill to: Example Traders Pvt Ltd\nItems: 40 x Packing boxes @ $25.00 = $1,000.00; Delivery $240.00\nTotal due: $1,240.00\nPayment terms: Net 30";

function DocumentsDemo({ disabled }: { disabled: boolean }) {
  const { state, run, loading } = useDemo<Extraction>("documents");
  const [text, setText] = useState(sampleInvoice);
  const [fileError, setFileError] = useState<string | null>(null);

  function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setFileError(null);
    if (!file) return;
    if (!/\.(txt|csv|md)$/i.test(file.name) || file.size > 20_000) {
      setFileError("Choose a plain-text file (.txt, .csv or .md) under 20 KB. PDFs and images aren’t supported in this demo.");
      return;
    }
    void file.text().then((content) => setText(content.slice(0, 4000)));
  }
  return <div>
    <Heading title="Structured fields from document text" text="Edit the sample invoice text or paste your own (avoid confidential data). A live AI model extracts fields for human review. Only text is supported; PDFs and scans aren’t processed." />
    <form onSubmit={(event) => { event.preventDefault(); void run({ text }); }}>
      <div className="document-demo">
        <div className="field"><label htmlFor="doc-text">Document text</label><textarea id="doc-text" value={text} onChange={(event) => setText(event.target.value)} maxLength={4000} minLength={20} required style={{ minHeight: 230 }} disabled={disabled} /><label className="demo-file" htmlFor="doc-file">Or load a text file<input id="doc-file" type="file" accept=".txt,.csv,.md,text/plain" onChange={onFile} disabled={disabled} /></label>{fileError && <p className="demo-error" role="alert">{fileError}</p>}</div>
        <div className="extract-panel"><span className="eyebrow">{state.result ? `Extracted · ${state.result.documentType}` : "AI extraction"}</span>{state.result ? <><ul className="check-list">{state.result.fields.map((field) => <li key={field.label}><Check size={16} />{field.label}: {field.value}</li>)}</ul>{state.result.warnings.map((warning) => <p className="form-note" key={warning}>⚠ {warning}</p>)}<p className="form-note">Review before use — AI extraction can be wrong.</p></> : <p className="muted">Run the extraction to see fields generated from the text.</p>}</div>
      </div>
      <div className="demo-actions"><RunButton loading={loading} disabled={disabled || text.trim().length < 20}><FileSearch size={16} /> Extract fields</RunButton></div>
    </form>
    <ErrorNote message={state.status === "error" ? state.error : undefined} />
  </div>;
}

type Concepts = { concepts: { label: string; headline: string; copy: string }[] };

function MarketingDemo({ disabled }: { disabled: boolean }) {
  const { state, run, loading } = useDemo<Concepts>("marketing");
  const [form, setForm] = useState({ business: "", audience: "", offer: "", tone: "warm" });
  const [selected, setSelected] = useState(0);
  const tones = ["creative-warm", "creative-blue", "creative-violet"];
  const set = (key: keyof typeof form) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [key]: event.target.value });
  return <div>
    <Heading title="Creative directions for your campaign" text="Describe a business, audience, and offer. A live AI model drafts three copy concepts. Concepts are AI-generated text, not tested advertisements, and images are not generated." />
    <form onSubmit={(event) => { event.preventDefault(); setSelected(0); void run(form); }}>
      <div className="form-grid">
        <div className="field"><label htmlFor="mk-business">Business</label><input id="mk-business" value={form.business} onChange={set("business")} maxLength={120} required placeholder="Neighborhood café" disabled={disabled} /></div>
        <div className="field"><label htmlFor="mk-audience">Audience</label><input id="mk-audience" value={form.audience} onChange={set("audience")} maxLength={160} required placeholder="Local remote workers" disabled={disabled} /></div>
        <div className="field field-full"><label htmlFor="mk-offer">Offer or message</label><input id="mk-offer" value={form.offer} onChange={set("offer")} maxLength={240} required placeholder="Seasonal blend and weekend menu" disabled={disabled} /></div>
        <div className="field"><label htmlFor="mk-tone">Tone</label><select id="mk-tone" value={form.tone} onChange={set("tone")} disabled={disabled}><option value="warm">Warm</option><option value="bold">Bold</option><option value="professional">Professional</option><option value="playful">Playful</option></select></div>
      </div>
      <div className="demo-actions"><RunButton loading={loading} disabled={disabled}><Sparkles size={16} /> Generate concepts</RunButton></div>
    </form>
    <ErrorNote message={state.status === "error" ? state.error : undefined} />
    {state.result && <div className="creative-grid">{state.result.concepts.map((item, index) => <button className={`creative-card ${tones[index % 3]} ${selected === index ? "creative-selected" : ""}`} type="button" key={item.label + index} onClick={() => setSelected(index)} aria-pressed={selected === index}><small>{item.label}</small><strong>{item.headline}</strong><span>{item.copy}</span><i>{selected === index ? "Selected concept" : "Select concept"}</i></button>)}</div>}
  </div>;
}

type Clips = { clips: { start: string; end: string; title: string; reason: string }[] };
const sampleTranscript = "[00:12] Welcome back to the studio. Today we're talking about getting started with automation.\n[00:42] The one question customers ask most is: where do I even begin? Start with one repetitive task, not the whole business.\n[03:18] A simple way to get started: write down the steps, mark where a person must decide, and automate only the rest.\n[06:04] Before choosing a tool, consider who owns the process, what data it touches, and how you will review mistakes.\n[08:10] Thanks for watching, see you next time.";

function VideoDemo({ disabled }: { disabled: boolean }) {
  const { state, run, loading } = useDemo<Clips>("video");
  const [transcript, setTranscript] = useState(sampleTranscript);
  return <div>
    <Heading title="Find short-form moments in a long recording" text="Paste a transcript with timestamps. A live AI model suggests clip-worthy moments. No video is uploaded, clipped, or edited, and audio and video files aren’t supported." />
    <form onSubmit={(event) => { event.preventDefault(); void run({ transcript }); }}>
      <div className="field"><label htmlFor="video-transcript">Transcript</label><textarea id="video-transcript" value={transcript} onChange={(event) => setTranscript(event.target.value)} maxLength={6000} minLength={40} required style={{ minHeight: 200 }} disabled={disabled} /></div>
      <div className="demo-actions"><RunButton loading={loading} disabled={disabled || transcript.trim().length < 40}><Scissors size={16} /> Suggest clips</RunButton></div>
    </form>
    <ErrorNote message={state.status === "error" ? state.error : undefined} />
    {state.result && <div className="clip-list" style={{ marginTop: 22 }}>{state.result.clips.map((clip, index) => <div className="clip-choice clip-active" key={index}><strong>{clip.start}{clip.end !== "n/a" ? `–${clip.end}` : ""}</strong><span><b>{clip.title}</b><br />{clip.reason}</span><Scissors size={15} /></div>)}</div>}
  </div>;
}

type SiteConcept = { brandName: string; tagline: string; navItems: string[]; eyebrow: string; headline: string; subtext: string; cta: string; sections: { title: string; description: string }[] };

function WebDemo({ disabled }: { disabled: boolean }) {
  const { state, run, loading } = useDemo<SiteConcept>("web");
  const [business, setBusiness] = useState("");
  const [style, setStyle] = useState("Hospitality");
  const c = state.result;
  return <div>
    <Heading title="A homepage concept for your business" text="Describe a business. A live AI model drafts the homepage structure and copy, shown in a visual style you can switch. It’s a text concept, not a built website." />
    <form onSubmit={(event) => { event.preventDefault(); void run({ business }); }}>
      <div className="field"><label htmlFor="web-business">Business description</label><input id="web-business" value={business} onChange={(event) => setBusiness(event.target.value)} maxLength={300} minLength={5} required placeholder="A family-run physiotherapy clinic in Noida" disabled={disabled} /></div>
      <div className="demo-actions"><RunButton loading={loading} disabled={disabled || business.trim().length < 5}><Code2 size={16} /> Draft concept</RunButton></div>
    </form>
    <ErrorNote message={state.status === "error" ? state.error : undefined} />
    {c && <>
      <div className="site-switches" role="group" aria-label="Choose a visual style">{["Hospitality", "Retail", "Professional"].map((name) => <button className={`button button-small ${style === name ? "button-primary" : "button-secondary"}`} type="button" key={name} onClick={() => setStyle(name)} aria-pressed={style === name}>{name}</button>)}</div>
      <div className={`site-mock site-mock-${style.toLowerCase()}`}>
        <div className="mock-nav"><strong>{c.brandName.toUpperCase()}</strong><span>{c.navItems.join("　 ")}</span></div>
        <div className="mock-hero"><small>{(c.eyebrow || c.tagline).toUpperCase()}</small><strong>{c.headline}</strong><span>{c.subtext}</span><i>{c.cta}　→</i></div>
      </div>
      {c.sections.length > 0 && <div className="grid-3" style={{ marginTop: 16 }}>{c.sections.map((section) => <div className="card" key={section.title} style={{ padding: 16 }}><h3 style={{ fontSize: "1rem" }}>{section.title}</h3><p>{section.description}</p></div>)}</div>}
      <p className="form-note">AI-generated concept for the business you described. Not a built or live website.</p>
    </>}
  </div>;
}

export function DemoCenter() {
  const [active, setActive] = useState<DemoId>("chatbot");
  const [available, setAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/demos/chatbot", { cache: "no-store" }).then((response) => response.json()).then((data: { available?: boolean }) => setAvailable(!!data.available)).catch(() => setAvailable(false));
  }, []);
  const disabled = available === false;

  return (
    <div className="demo-layout">
      <nav className="demo-tabs" aria-label="Choose a demonstration">
        {demos.map(({ id, name, icon: Icon }) => (
          <button className="demo-tab" type="button" key={id} aria-pressed={active === id} onClick={() => setActive(id)}>
            <Icon size={18} /><span>{name}</span><ArrowRight size={15} className="demo-tab-arrow" />
          </button>
        ))}
      </nav>

      <section className="demo-surface">
        <div className="demo-surface-top"><span className="eyebrow">Live AI demonstration</span><span className="demo-mode">{disabled ? "Unavailable · AI service not configured" : <><i className="status-dot" /> Text results generated live by an AI model · review before use</>}</span></div>
        {disabled && <p className="demo-error" role="status">The live AI service is not configured on this server, so demonstrations can’t generate results right now. Nothing is simulated. Please <Link href="/contact">contact us</Link> to see a walkthrough.</p>}
        <div aria-live="polite">
          {active === "chatbot" && <ChatbotDemo disabled={disabled} />}
          {active === "receptionist" && <ReceptionistDemo disabled={disabled} />}
          {active === "call-center" && <CallCenterDemo disabled={disabled} />}
          {active === "automation" && <AutomationDemo disabled={disabled} />}
          {active === "documents" && <DocumentsDemo disabled={disabled} />}
          {active === "marketing" && <MarketingDemo disabled={disabled} />}
          {active === "video" && <VideoDemo disabled={disabled} />}
          {active === "web" && <WebDemo disabled={disabled} />}
        </div>
        <p className="form-note">Demonstrations use text you enter, are rate limited, and send it to an external AI provider to generate results. Please don’t enter personal or confidential information.</p>
      </section>
    </div>
  );
}
