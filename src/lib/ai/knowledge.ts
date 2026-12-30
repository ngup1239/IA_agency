import { faqs, industries } from "@/lib/site-data";
import { getPublishedServices } from "@/lib/service-catalog";
import { getContentBlock, getPublishedBlogPosts } from "@/lib/public-content";

export type KnowledgeChunk = { id: string; title: string; text: string; url?: string };

const email = () => process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "enqodex@gmail.com";
const phone = () => process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "+919899364743";

/** Facts below are taken from the public website pages (about, how-it-works, technology, portfolio, delhi-ncr, demos, contact). */
function staticChunks(): KnowledgeChunk[] {
  return [
    { id: "overview", title: "What Enqodex is", url: "/about", text: "Enqodex helps businesses explore and implement AI, automation, customer experience, and digital technology solutions. It works across AI solutions, business process automation, marketing workflows, software integration, and digital experiences. Websites are one part of the work, not all of it. Enqodex does not claim client results, awards, or years in business on its website." },
    { id: "principles", title: "How Enqodex works with clients (principles)", url: "/about", text: "Start with context: learn about goals, users, tools, and constraints. Recommend with care: choose technology because it fits. Design responsibly: keep privacy, security, human oversight, and limitations in view. Work transparently: align on scope, expectations, and the next decision." },
    { id: "process", title: "Engagement process", url: "/how-it-works", text: "Four steps. 1) Listen and understand the people, processes, systems, and outcomes. 2) Explore the options: where AI, automation, or a simpler digital improvement may fit, surfacing dependencies, risks, and constraints early. 3) Agree the approach: scope, responsibilities, review points, and realistic measures. 4) Build and learn: implement in manageable steps, review with stakeholders, and adjust. Enqodex does not guarantee specific performance, savings, rankings, or business results." },
    { id: "technology", title: "Technology and capabilities", url: "/technology", text: "Capability areas: AI applications (conversational experiences, knowledge tools, task-focused AI); automation and orchestration (connecting systems and teams with visible exceptions and handoffs); integration thinking (APIs, business software, existing data flows); data and analytics; privacy and security (data access, deployment options, retention, governance discussed per solution); digital products (accessible web experiences and applications). Enqodex does not claim every solution needs generative AI or that one model suits every workload. Specific tools, vendors, or model names for client projects are not published on the website." },
    { id: "portfolio", title: "Portfolio and case study concepts", url: "/portfolio", text: "The portfolio contains clearly labeled illustrative concepts, not client projects, testimonials, or evidence of results: (1) a more organized appointment inquiry for a clinic scenario, (2) an invoice review workflow for an operations scenario, (3) a clearer product discovery journey for a retail scenario. Enqodex does not publish fabricated metrics, customer names, or completed engagements." },
    { id: "delhi-ncr", title: "Location and service area", url: "/delhi-ncr", text: "Enqodex serves businesses across Delhi NCR, including Delhi, Noida, Greater Noida, Gurugram, and Ghaziabad. Visitors should contact Enqodex to discuss their location and requirements." },
    { id: "contact", title: "Contact details and how to get started", url: "/contact", text: `Email: ${email()}. Phone and WhatsApp: ${phone()}. Visitors can send a message at /contact or request a free introductory consultation at /consultation. The consultation form requests a conversation and does not reserve a calendar slot; the team follows up to agree a time. Please do not share sensitive personal, financial, medical, or confidential information through the website.` },
    { id: "pricing", title: "Pricing", url: "/consultation", text: "Enqodex does not publish prices, packages, rates, or timelines. Costs depend on requirements and are discussed during a consultation. Never quote or estimate prices." },
    { id: "demos", title: "Interactive demo center", url: "/demos", text: "The demo center (/demos) offers eight hands-on demonstrations backed by a live AI model on the Enqodex server: AI chatbot (a sample business assistant), AI receptionist (a text-based conversation where the visitor plays the caller), call center flow (classifies and routes a caller message), business automation (turns a pasted inquiry into structured fields, missing details, and a drafted reply), document processing (extracts structured fields from pasted document text), marketing creative (drafts campaign copy concepts from a brief), video clipping (suggests clip moments from a pasted transcript), and website concepts (drafts a website structure from a business description). Demos accept text only: they do not place phone calls, process audio, video, images, or scanned files, and do not connect to customer systems. Outputs are AI-generated and should be reviewed by a person." },
    { id: "assistant", title: "About this assistant", text: "This chat assistant is an AI that answers from information published on the Enqodex website. It can make mistakes, cannot see private business records, and cannot book appointments directly; a person at Enqodex follows up on consultation and inquiry requests." },
  ];
}

export async function loadKnowledge(): Promise<KnowledgeChunk[]> {
  const chunks = staticChunks();

  const services = await getPublishedServices().catch(() => []);
  for (const service of services) {
    chunks.push({
      id: `service-${service.slug}`,
      title: `Service: ${service.name} (${service.category})`,
      url: `/services/${service.slug}`,
      text: `${service.name} is in the ${service.category} category. ${service.short} Typical features: ${service.features.join("; ")}. Example use cases: ${service.useCases.join("; ")}. Benefits: ${service.benefits.join("; ")}. Approach: ${service.process}`,
    });
  }
  const categories = new Map<string, string[]>();
  for (const service of services) categories.set(service.category, [...(categories.get(service.category) ?? []), service.name]);
  chunks.push({ id: "service-catalog", title: "Service catalog overview", url: "/services", text: `Enqodex service categories and services: ${[...categories].map(([category, names]) => `${category}: ${names.join(", ")}`).join(". ")}.` });

  for (const industry of industries) {
    chunks.push({
      id: `industry-${industry.slug}`,
      title: `Industry: ${industry.name}`,
      url: `/industries/${industry.slug}`,
      text: `${industry.name}. Challenge: ${industry.challenge} Possible solutions: ${industry.solutions.join("; ")}. Example use case (illustrative, not a past client project): ${industry.useCase} Benefit: ${industry.benefit} Related services: ${industry.services.join(", ")}.`,
    });
  }

  for (const [index, faq] of faqs.entries()) chunks.push({ id: `faq-${index}`, title: `FAQ: ${faq.question}`, url: "/faq", text: `${faq.question} ${faq.answer}` });

  const about = await getContentBlock("about-intro").catch(() => null);
  if (about?.body) chunks.push({ id: "about-intro", title: "About Enqodex (editable introduction)", url: "/about", text: about.body });

  const posts = await getPublishedBlogPosts().catch(() => []);
  for (const post of posts) chunks.push({ id: `post-${post.slug}`, title: `Insight article: ${post.title}`, url: `/insights/${post.slug}`, text: `${post.summary} ${post.content.slice(0, 1500)}` });

  return chunks;
}

let cache: { expiresAt: number; chunks: KnowledgeChunk[] } | null = null;

export async function getKnowledge() {
  if (cache && cache.expiresAt > Date.now()) return cache.chunks;
  const chunks = await loadKnowledge();
  cache = { expiresAt: Date.now() + 60_000, chunks };
  return chunks;
}

const stopwords = new Set("a an and are as at be by can do does for from how i in is it its me my of on or our so that the their them there these they this to us we what when where which who will with you your".split(" "));

export function tokenize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((word) => word.length > 1 && !stopwords.has(word)).map((word) => word.replace(/(ing|ers|er|es|s)$/, ""));
}

/** BM25 keyword retrieval; no embeddings or external services are needed for a catalog of this size. */
export function retrieve(chunks: KnowledgeChunk[], query: string, limit = 6) {
  const normalizedQuery = query.toLowerCase();
  const terms = [...new Set(tokenize(query))];
  if (!terms.length) return chunks.filter((chunk) => ["overview", "service-catalog"].includes(chunk.id));

  const documents = chunks.map((chunk) => ({ chunk, tokens: tokenize(`${chunk.title} ${chunk.title} ${chunk.text}`) }));
  const averageLength = documents.reduce((sum, document) => sum + document.tokens.length, 0) / Math.max(1, documents.length);
  const documentFrequency = new Map<string, number>();
  for (const term of terms) documentFrequency.set(term, documents.filter((document) => document.tokens.includes(term)).length);

  const scored = documents.map(({ chunk, tokens }) => {
    let score = 0;
    for (const term of terms) {
      const frequency = tokens.filter((token) => token === term).length;
      if (!frequency) continue;
      const matches = documentFrequency.get(term) ?? 0;
      const idf = Math.log(1 + (documents.length - matches + 0.5) / (matches + 0.5));
      score += idf * ((frequency * 2.2) / (frequency + 1.2 * (0.25 + 0.75 * (tokens.length / averageLength))));
    }
    const name = chunk.title.replace(/^[A-Za-z ]+: /, "").replace(/ \(.*\)$/, "").toLowerCase();
    if (name.length > 3 && normalizedQuery.includes(name)) score += 6;
    return { chunk, score };
  }).filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, limit).map((item) => item.chunk);

  return scored.length ? scored : chunks.filter((chunk) => ["overview", "service-catalog"].includes(chunk.id));
}
