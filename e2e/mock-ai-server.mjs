// Test-only stand-in for an OpenAI-compatible /chat/completions provider.
// It lets automated tests exercise the full server pipeline without live provider credentials.
import http from "node:http";

const port = Number(process.env.MOCK_AI_PORT ?? 4010);

function lastUser(messages) {
  const user = [...messages].reverse().find((message) => message.role === "user");
  return user?.content ?? "";
}

function answer(messages) {
  const system = messages.find((message) => message.role === "system")?.content ?? "";
  const user = lastUser(messages);
  if (user.includes("__bad_json__")) return "this is not json";
  if (system.includes("You are the Enqodex AI assistant")) { const titles = [...system.matchAll(/^\[([^\]\n]+)\]/gm)].map((match) => match[1]); return `(mock) Top knowledge: ${titles.slice(0, 3).join(" | ")}. You asked: ${user.slice(0, 80)}`; }
  if (system.includes("website chatbot demonstrating")) return JSON.stringify({ reply: `Maple Street Café is open Monday-Saturday 8:00-17:00. (mock) You said: ${user.slice(0, 60)}` });
  if (system.includes("AI receptionist")) {
    const all = messages.map((message) => message.content).join(" ");
    const complete = /@|\d{6,}/.test(all);
    return JSON.stringify({ reply: complete ? "Thanks, I've noted that for the team." : "Could I have your name and a callback number?", handoff: complete ? { callerName: "Sam", reason: "Booking", preferredTime: "Friday", callback: "9876543210", summary: "Sam wants a Friday booking." } : null });
  }
  if (system.includes("triage an incoming")) return JSON.stringify({ intent: "Order status", category: user.toLowerCase().includes("refund") ? "billing" : "order", urgency: "high", sentiment: "negative", queue: "Orders", summary: "Customer asks about a late order.", suggestedFirstResponse: "I'm sorry about the delay.", missingInfo: ["Order number"] });
  if (system.includes("business inquiry in an automation workflow")) return JSON.stringify({ fields: { name: "Priya", company: "Acme", contact: "priya@acme.test", request: "Chatbot for website", timeframe: "" }, missingDetails: ["Timeframe"], ownerTeam: "sales", priority: "normal", draftReply: "Thanks Priya. When would you like to start?" });
  if (system.includes("extract structured data")) return JSON.stringify({ documentType: "Invoice", fields: [{ label: "Reference", value: "INV-2048" }, { label: "Total", value: "$1,240.00" }], warnings: [], needsReview: true });
  if (system.includes("marketing copywriter")) return JSON.stringify({ concepts: [{ label: "Warm welcome", headline: "Make room for a slower morning", copy: "Come in and stay a while." }, { label: "Product led", headline: "Seasonal blend is here", copy: "Roasted nearby." }, { label: "Community", headline: "Good coffee, better company", copy: "Bring a friend." }] });
  if (system.includes("promising short-form clip")) return JSON.stringify({ clips: [{ start: "00:42", end: "01:10", title: "The most common question", reason: "Self-contained answer." }] });
  if (system.includes("web strategist")) return JSON.stringify({ brandName: "Maple & Co", tagline: "Good things, locally", navItems: ["Story", "Menu", "Contact"], eyebrow: "Local favourite", headline: "A better morning starts here", subtext: "Fresh food and friendly faces.", cta: "Visit us", sections: [{ title: "Menu", description: "Seasonal dishes." }, { title: "Story", description: "Our roots." }, { title: "Visit", description: "Find us." }] });
  const titles = [...system.matchAll(/^\[([^\]\n]+)\]/gm)].map((match) => match[1]);
  return `(mock) Top knowledge: ${titles.slice(0, 3).join(" | ")}. You asked: ${user.slice(0, 80)}`;
}

http.createServer((request, response) => {
  let raw = "";
  request.on("data", (chunk) => { raw += chunk; });
  request.on("end", async () => {
    if (request.url !== "/chat/completions" || request.method !== "POST") { response.writeHead(404).end(); return; }
    if (!request.headers.authorization?.startsWith("Bearer ")) { response.writeHead(401).end("{}"); return; }
    const body = JSON.parse(raw);
    const user = lastUser(body.messages);
    if (user.includes("__fail__")) { response.writeHead(500).end("boom"); return; }
    if (user.includes("__slow__")) await new Promise((resolve) => setTimeout(resolve, 3000));
    const content = answer(body.messages);
    if (body.stream) {
      response.writeHead(200, { "Content-Type": "text/event-stream" });
      for (const piece of content.match(/.{1,12}/gs) ?? []) response.write(`data: ${JSON.stringify({ choices: [{ delta: { content: piece } }] })}\n\n`);
      response.end("data: [DONE]\n\n");
      return;
    }
    response.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ choices: [{ message: { content } }] }));
  });
}).listen(port, () => console.log(`mock AI listening on ${port}`));
