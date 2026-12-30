export type ServiceCategory = "AI Customer Experience" | "Business Automation" | "AI Marketing & Content" | "Web & Digital Solutions" | "Advanced AI Solutions";

export type Service = {
  slug: string;
  name: string;
  category: ServiceCategory;
  short: string;
  problems: string[];
  features: string[];
  useCases: string[];
  benefits: string[];
  process: string;
};

type ServiceSeed = [string, string, string];

const serviceSeeds: Record<ServiceCategory, ServiceSeed[]> = {
  "AI Customer Experience": [
    ["ai-voice-agents", "AI Voice Agents", "Voice experiences for handling routine conversations and routing requests."],
    ["ai-call-centers", "AI Call Centers", "AI-assisted call operations designed around your customer service workflows."],
    ["ai-receptionists", "AI Receptionists", "A virtual first point of contact for common questions and incoming requests."],
    ["ai-appointment-booking", "AI Appointment Booking", "Booking flows that help customers find and request a suitable time."],
    ["ai-customer-support", "AI Customer Support", "Helpful, knowledge-grounded assistance across your support channels."],
    ["ai-chatbots", "AI Chatbots", "Conversational website experiences for answering questions and guiding next steps."],
    ["whatsapp-ai-assistants", "WhatsApp AI Assistants", "Conversational assistance designed for WhatsApp business interactions."],
    ["ai-sales-assistants", "AI Sales Assistants", "AI support for product questions, qualification, and sales handoffs."],
  ],
  "Business Automation": [
    ["business-process-automation", "Business Process Automation", "Streamline repeatable processes with clear controls and human oversight."],
    ["workflow-automation", "Workflow Automation", "Connect tools and steps to reduce manual handoffs across your business."],
    ["crm-automation", "CRM Automation", "Keep customer records and follow-ups moving through your CRM."],
    ["email-automation", "Email Automation", "Trigger relevant email workflows from customer and operational events."],
    ["document-processing-ocr", "Document Processing & OCR", "Extract and route information from documents for review and action."],
    ["invoice-data-entry-automation", "Invoice & Data Entry Automation", "Reduce repetitive entry work with structured extraction and validation."],
    ["ai-reporting-analytics", "AI Reporting & Analytics", "Make business data easier to explore, summarize, and act on."],
    ["ai-knowledge-assistants", "AI Knowledge Assistants", "Help teams find approved answers in their internal information."],
  ],
  "AI Marketing & Content": [
    ["ai-lead-generation-solutions", "AI Lead Generation Solutions", "Support inbound capture and qualification with useful, permission-based experiences."],
    ["ai-advertising-creatives", "AI Advertising Creatives", "Explore on-brand creative concepts and variations for campaign teams."],
    ["ai-social-media-management", "AI Social Media Management", "Plan and coordinate social content with human review and brand controls."],
    ["ai-video-clipping", "AI Video Clipping", "Find promising moments in longer recordings for short-form editing workflows."],
    ["ai-video-editing", "AI Video Editing", "Accelerate parts of video production while keeping creative direction with your team."],
    ["ai-content-generation", "AI Content Generation", "Draft useful, brand-aware content that your team can refine and approve."],
    ["ai-email-marketing", "AI Email Marketing", "Use customer context to improve the planning and production of email campaigns."],
    ["ai-marketing-automation", "AI Marketing Automation", "Coordinate campaign steps and audience journeys across marketing tools."],
  ],
  "Web & Digital Solutions": [
    ["professional-website-development", "Professional Website Development", "Build fast, accessible websites that make your business easier to understand."],
    ["e-commerce-development", "E-commerce Development", "Create online storefronts with considered product and checkout journeys."],
    ["landing-page-development", "Landing Page Development", "Design focused pages for a product, service, campaign, or launch."],
    ["website-redesign", "Website Redesign", "Refresh an existing website around clearer customer needs and business goals."],
    ["seo-optimization", "SEO Optimization", "Improve technical foundations and useful content for search discoverability."],
    ["web-application-development", "Web Application Development", "Develop tailored web software for customer and internal workflows."],
    ["website-maintenance", "Website Maintenance", "Keep websites updated, monitored, and ready for ongoing improvements."],
    ["digital-transformation-consulting", "Digital Transformation Consulting", "Plan practical technology changes aligned to business priorities."],
  ],
  "Advanced AI Solutions": [
    ["custom-ai-agents", "Custom AI Agents", "Design task-focused agents with defined tools, boundaries, and human checkpoints."],
    ["multi-agent-ai-workflows", "Multi-Agent AI Workflows", "Coordinate specialist AI tasks in governed, observable workflows."],
    ["local-private-ai-deployment", "Local & Private AI Deployment", "Explore deployment options for workloads with specific privacy requirements."],
    ["ai-integration-existing-software", "AI Integration with Existing Software", "Add appropriate AI capabilities to the tools your teams already use."],
    ["ai-powered-data-analysis", "AI-Powered Data Analysis", "Make datasets easier to query, summarize, and investigate with safeguards."],
    ["custom-ai-software-development", "Custom AI Software Development", "Build purpose-designed software around an AI-enabled business need."],
    ["ai-consulting-strategy", "AI Consulting & Strategy", "Identify suitable AI opportunities and shape a considered adoption plan."],
    ["enterprise-ai-automation", "Enterprise AI Automation", "Plan scalable automation with security, governance, and operational fit in mind."],
  ],
};

export const serviceCategories = Object.entries(serviceSeeds).map(([name, entries]) => ({
  name: name as ServiceCategory,
  services: entries.map(([slug]) => slug),
}));

const defaultProblems = [
  "Routine requests and repetitive work take time away from higher-value tasks.",
  "Information and customer handoffs are spread across tools and teams.",
  "Existing processes are difficult to measure or improve consistently.",
];

export const services: Service[] = Object.entries(serviceSeeds).flatMap(([category, entries]) =>
  entries.map(([slug, name, short]) => ({
    slug,
    name,
    category: category as ServiceCategory,
    short,
    problems: defaultProblems,
    features: ["Designed around your current tools and workflows", "Clear review and escalation points", "Measured against agreed business objectives"],
    useCases: [`Explore a ${name} workflow with a clear human handoff`, "Connect customer requests with the right team or system", "Route common requests using agreed information and rules"],
    benefits: ["Less repetitive manual handling where automation is suitable", "A clearer and more consistent customer or team experience", "A practical foundation for measured improvement"],
    process: `We map your current workflow, identify where ${name} may help, agree what should remain with a person, then prototype and review the approach with your team.`,
  })),
);

export const serviceBySlug = Object.fromEntries(services.map((service) => [service.slug, service])) as Record<string, Service>;

export type Industry = {
  slug: string;
  name: string;
  challenge: string;
  solutions: string[];
  useCase: string;
  benefit: string;
  services: string[];
};

export const industries: Industry[] = [
  { slug: "restaurants-hospitality", name: "Restaurants & Hospitality", challenge: "Busy teams juggle reservations, guest questions, and service operations.", solutions: ["AI guest FAQ assistants", "Reservation and inquiry workflows", "Modern booking and menu experiences"], useCase: "Help guests find opening hours, menu details, or reservation options before a team member steps in.", benefit: "More consistent guest information and fewer repetitive inquiries for staff to handle.", services: ["AI Receptionists", "AI Appointment Booking", "Professional Website Development"] },
  { slug: "healthcare-clinics", name: "Healthcare & Clinics", challenge: "Front desks manage appointment requests and recurring administrative questions.", solutions: ["Appointment request workflows", "Carefully scoped patient FAQs", "Document intake support"], useCase: "Route a routine appointment request to the right team for confirmation.", benefit: "A more organized inquiry journey, with sensitive decisions kept with qualified staff.", services: ["AI Appointment Booking", "AI Customer Support", "Document Processing & OCR"] },
  { slug: "real-estate", name: "Real Estate", challenge: "Teams coordinate property inquiries, viewing requests, and follow-ups.", solutions: ["Property inquiry assistants", "CRM and viewing workflows", "Property discovery experiences"], useCase: "Collect a prospect's property preferences and route the request to an agent.", benefit: "Clearer inquiry context and more consistent follow-up handoffs.", services: ["AI Sales Assistants", "CRM Automation", "Web Application Development"] },
  { slug: "retail-ecommerce", name: "Retail & E-commerce", challenge: "Customers need product guidance while teams maintain catalogs and fulfillment workflows.", solutions: ["Product discovery assistants", "E-commerce experiences", "Order inquiry routing"], useCase: "Guide a shopper to relevant product information and the right support channel.", benefit: "A more helpful shopping journey and less fragmented customer support.", services: ["AI Chatbots", "E-commerce Development", "AI Customer Support"] },
  { slug: "salons-beauty", name: "Salons & Beauty", challenge: "Appointments, service questions, and cancellations interrupt time with clients.", solutions: ["Appointment request automation", "Service and availability FAQs", "Customer follow-up workflows"], useCase: "Let a customer request a service and preferred time for team confirmation.", benefit: "A smoother booking experience and more organized front-desk requests.", services: ["AI Appointment Booking", "AI Receptionists", "CRM Automation"] },
  { slug: "education", name: "Education", challenge: "Staff handle recurring admissions, program, and schedule questions.", solutions: ["Admissions information assistants", "Document intake workflows", "Student and staff knowledge tools"], useCase: "Help prospective learners find program information and the right admissions contact.", benefit: "More accessible information and fewer avoidable handoffs.", services: ["AI Knowledge Assistants", "Document Processing & OCR", "Web Application Development"] },
  { slug: "financial-services", name: "Financial Services", challenge: "Teams balance information requests with careful review and compliance needs.", solutions: ["Internal knowledge assistants", "Document workflow support", "Governed reporting tools"], useCase: "Help an employee locate an approved internal process without automating financial advice.", benefit: "A more findable knowledge base with human review for consequential decisions.", services: ["AI Knowledge Assistants", "Document Processing & OCR", "AI Reporting & Analytics"] },
  { slug: "legal-professional-services", name: "Legal & Professional Services", challenge: "Experts spend time organizing documents, inquiries, and repeatable client processes.", solutions: ["Secure document workflow exploration", "Client inquiry routing", "Private knowledge assistants"], useCase: "Classify incoming documents for a qualified team member to review.", benefit: "More structured intake while professional judgement remains with your team.", services: ["Document Processing & OCR", "Local & Private AI Deployment", "Workflow Automation"] },
  { slug: "manufacturing", name: "Manufacturing", challenge: "Operational teams coordinate documentation, reporting, and disconnected systems.", solutions: ["Document and data workflows", "Operational reporting support", "Software integration planning"], useCase: "Extract specified fields from a supplier document and flag them for validation.", benefit: "A clearer review workflow and better visibility into routine information handling.", services: ["Invoice & Data Entry Automation", "AI Reporting & Analytics", "AI Integration with Existing Software"] },
  { slug: "logistics", name: "Logistics", challenge: "High volumes of status questions and operational updates create coordination overhead.", solutions: ["Customer status assistants", "Workflow and CRM automation", "Operations reporting"], useCase: "Route a shipment inquiry using information approved for customer sharing.", benefit: "More consistent status communication and organized escalation.", services: ["AI Customer Support", "Workflow Automation", "AI Reporting & Analytics"] },
  { slug: "startups-smes", name: "Startups & SMEs", challenge: "Small teams balance customer service, marketing, and operations with limited capacity.", solutions: ["Practical workflow automation", "AI customer experience pilots", "Digital foundations that can grow"], useCase: "Begin with one repeatable inquiry or admin process and review results before expanding.", benefit: "A manageable path to test where technology can help your team.", services: ["Business Process Automation", "AI Consulting & Strategy", "Professional Website Development"] },
];

export const faqs = [
  { question: "What does EnqodeX do?", answer: "EnqodeX helps businesses explore and implement AI, automation, customer experience, and digital technology solutions. Work is scoped around your goals, systems, and requirements." },
  { question: "Do you only build websites?", answer: "No. Websites are one part of our work. We also support AI customer experiences, business automation, marketing workflows, software integration, and AI strategy." },
  { question: "Can you work with our existing software?", answer: "Often, yes. We start by understanding the tools, data, access controls, and constraints involved, then recommend an integration approach where it is practical." },
  { question: "Are your AI demos live products?", answer: "The demonstrations in our demo center send the text you enter to a live AI model and show the result it generates, using fictional sample businesses. They are text-based previews: they do not place calls, process audio, video, images, or scanned files, or connect to production software. If the AI service is unavailable, the demos say so instead of showing made-up results." },
  { question: "How do you handle privacy and sensitive data?", answer: "We discuss data handling, permissions, retention, and deployment requirements during discovery. Avoid sending sensitive personal or confidential information through the website inquiry form." },
  { question: "How do we get started?", answer: "Share a little about your goals through the contact or consultation form. We can then discuss scope, fit, and possible next steps without promising a particular outcome." },
];
