import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { Category } from "../models/category.model";
import {
  IPortfolioLink,
  IPortfolioTechStack,
  Portfolio,
  ProjectStatus,
  slugifyPortfolio,
} from "../models/portfolio.model";

type DefaultPortfolio = {
  title: string;
  slug: string;
  categories: string[];
  shortDescription: string;
  overview: string;
  techStack: IPortfolioTechStack;
  keyFeatures: string[];
  projectStatus: ProjectStatus;
  startDate: string;
  endDate?: string;
  projectLinks: IPortfolioLink[];
  projectVideo: { source: "youtube"; url: string };
  featureImage: string;
  galleryImages: string[];
  isFeatured: boolean;
  isBestProject: boolean;
  sku: string;
  sortOrder: number;
};

const placeholderLink = (
  slug: string,
  type: IPortfolioLink["type"] = "website",
): IPortfolioLink => ({
  type,
  url: `https://example.com/portfolio/${slug}`,
  githubRepoUrl: `https://github.com/your-username/${slug}`,
  googlePlayUrl: "",
  appStoreUrl: "",
});

// These links, videos, and gallery images are starter content. Replace them from
// the dashboard when the final project assets are ready.
const defaultPortfolios: DefaultPortfolio[] = [
  {
    title: "Go Converto – AI-Powered Business Chatbot & Lead Generation Platform",
    slug: "go-converto-ai-powered-business-chatbot-lead-generation-platform",
    categories: [
      "Full Stack",
      "SaaS Product",
      "AI & Automation",
      "AI Project",
      "Dashboard",
    ],
    shortDescription:
      "An AI-driven customer engagement platform that learns from business content, answers questions, captures qualified leads, and supports bookings around the clock.",
    overview: `
      <p>Go Converto is a full-stack AI customer engagement platform designed to turn a company's existing knowledge into useful, contextual conversations. Businesses can connect their content, configure an assistant, and deploy it across customer-facing channels without rebuilding their current website.</p>
      <h2>The challenge</h2>
      <p>Teams often lose potential customers when common questions remain unanswered outside office hours. Information is also spread across pages, documents, and support material, making consistent responses difficult.</p>
      <h2>The solution</h2>
      <p>The platform combines a retrieval-augmented generation pipeline with lead capture, booking flows, conversation management, and an administration dashboard. FastAPI handles AI and backend workflows, while Next.js provides the customer and management experiences.</p>
      <h2>Engineering focus</h2>
      <ul>
        <li>Grounded responses from approved business knowledge</li>
        <li>Multi-tenant data boundaries and secure authentication</li>
        <li>Real-time chat with conversation history</li>
        <li>Reusable website and WordPress integration options</li>
        <li>Observable, scalable deployment on cloud infrastructure</li>
      </ul>
      <p>The result is a complete SaaS workflow that connects AI assistance with practical business outcomes such as qualified leads, appointments, and faster support.</p>
    `,
    techStack: {
      frontend: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Redux Toolkit", "Framer Motion"],
      mobile: ["React Native", "Expo"],
      backend: ["Python", "FastAPI", "REST API", "WebSocket", "NextAuth.js", "Stripe"],
      database: ["MongoDB", "Redis", "Pinecone"],
      ai: ["OpenAI API", "LangChain", "RAG", "Vector Search", "Prompt Engineering"],
      devops: ["Docker", "Nginx", "GitHub Actions", "DigitalOcean", "Vercel", "Cloudflare"],
    },
    keyFeatures: [
      "AI chatbot trained on business knowledge",
      "RAG-based contextual answers with source-aware retrieval",
      "Automated lead capture and qualification",
      "Appointment and booking workflow",
      "Conversation management dashboard",
      "Multi-tenant workspace and access control",
      "Website and WordPress integration",
      "Real-time chat delivery and analytics",
    ],
    projectStatus: "ongoing",
    startDate: "2024-01-01",
    projectLinks: [
      {
        type: "website",
        url: "https://www.goconverto.com",
        githubRepoUrl: "https://github.com/your-username/go-converto",
        googlePlayUrl: "",
        appStoreUrl: "",
      },
      {
        type: "dashboard",
        url: "https://www.admin.goconverto.com/",
        githubRepoUrl: "",
        googlePlayUrl: "",
        appStoreUrl: "",
      },
    ],
    projectVideo: {
      source: "youtube",
      url: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
    },
    featureImage: "https://i.ibb.co/HTybm5SZ/Group-11-png.png",
    galleryImages: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1531746790731-6c087fecd65a?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1600&q=85",
    ],
    isFeatured: true,
    isBestProject: true,
    sku: "PRT-GOCONVERTO-001",
    sortOrder: 10,
  },
  {
    title: "Real-Time Trading & Market Operations Platform",
    slug: "real-time-trading-market-operations-platform",
    categories: ["Full Stack", "Frontend", "Backend / API", "Dashboard"],
    shortDescription:
      "A responsive online trading platform with live market views, secure account workflows, portfolio tracking, order management, and an operations dashboard.",
    overview: `
      <p>This project brings live market data, account activity, trading actions, and operational controls into one dependable product experience. The interface is designed for information-heavy workflows where clarity, speed, and predictable feedback matter.</p>
      <h2>Product approach</h2>
      <p>The system separates frequently changing market information from transactional account operations. Real-time updates keep charts, watchlists, and order states current, while validated APIs protect sensitive actions and maintain a clear audit trail.</p>
      <h2>Technical solution</h2>
      <p>React and TypeScript power reusable market and portfolio interfaces. Node.js services handle authentication, trading workflows, notifications, and third-party integrations. PostgreSQL stores transactional records, while Redis supports caching and event-driven workloads.</p>
      <ul>
        <li>Responsive market dashboard and watchlists</li>
        <li>Order placement, status updates, and history</li>
        <li>Portfolio position and performance views</li>
        <li>Role-based administrative operations</li>
        <li>API validation, audit logging, and error recovery</li>
      </ul>
      <p>The completed platform demonstrates how frontend performance, secure API design, and reliable data processing work together in a complex financial application.</p>
    `,
    techStack: {
      frontend: ["React", "Next.js", "TypeScript", "Redux Toolkit", "Tailwind CSS", "Recharts"],
      mobile: [],
      backend: ["Node.js", "Express.js", "REST API", "GraphQL", "WebSocket", "JWT"],
      database: ["PostgreSQL", "Redis"],
      ai: [],
      devops: ["Docker", "Nginx", "Linux", "CI/CD", "AWS", "Postman"],
    },
    keyFeatures: [
      "Live market data and streaming price updates",
      "Secure order management workflow",
      "Portfolio and transaction tracking",
      "Custom watchlists and interactive charts",
      "Role-based administration dashboard",
      "Alerts and account notifications",
      "Audit-ready activity records",
    ],
    projectStatus: "completed",
    startDate: "2022-01-01",
    endDate: "2023-12-31",
    projectLinks: [placeholderLink("real-time-trading-market-operations-platform")],
    projectVideo: {
      source: "youtube",
      url: "https://www.youtube.com/watch?v=jfKfPfyJRdk",
    },
    featureImage: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1800&q=85",
    galleryImages: [
      "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1642790106117-e829e14a795f?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&w=1600&q=85",
    ],
    isFeatured: true,
    isBestProject: true,
    sku: "PRT-TRADING-002",
    sortOrder: 20,
  },
  {
    title: "Multi-Tenant SaaS Operations Suite",
    slug: "multi-tenant-saas-operations-suite",
    categories: ["Full Stack", "SaaS Product", "Dashboard", "Backend / API"],
    shortDescription:
      "A modular SaaS operations suite for managing organizations, users, subscriptions, projects, permissions, notifications, and business reporting from one place.",
    overview: `
      <p>The Multi-Tenant SaaS Operations Suite is built around the workflows a growing product needs after its first release: organization management, invitations, permissions, subscription boundaries, reporting, and reliable background operations.</p>
      <h2>Architecture</h2>
      <p>Next.js provides fast workspace and administration interfaces. A service-oriented Node.js API keeps domain rules separate from transport and database code. Every protected operation is scoped to a tenant and checked against explicit role permissions.</p>
      <h2>Operational design</h2>
      <p>Long-running jobs such as reports, imports, exports, and notifications run outside the main request lifecycle. Structured audit events make important changes traceable, while dashboards give teams a clear view of usage and product activity.</p>
      <ul>
        <li>Organization workspaces and guided onboarding</li>
        <li>Role-based access and team invitations</li>
        <li>Subscription plans and feature entitlements</li>
        <li>Usage reporting and activity analytics</li>
        <li>Background jobs and notification workflows</li>
        <li>Administration, audit, and support tools</li>
      </ul>
      <p>The system is designed so new product modules can reuse the same identity, permission, billing, and operations foundations.</p>
    `,
    techStack: {
      frontend: ["React", "Next.js", "TypeScript", "Tailwind CSS", "TanStack Query", "Recharts"],
      mobile: [],
      backend: ["Node.js", "Express.js", "REST API", "GraphQL", "JWT", "Stripe"],
      database: ["PostgreSQL", "MongoDB", "Redis"],
      ai: [],
      devops: ["Docker", "AWS", "DigitalOcean", "Nginx", "GitHub Actions", "PM2"],
    },
    keyFeatures: [
      "Multi-tenant organization workspaces",
      "Team invitations and granular role permissions",
      "Subscription and entitlement management",
      "Operational dashboard and reporting",
      "Background job processing",
      "Audit history and administrator tools",
      "Reusable notification system",
    ],
    projectStatus: "maintenance",
    startDate: "2023-07-01",
    endDate: "2024-12-31",
    projectLinks: [
      placeholderLink("multi-tenant-saas-operations-suite"),
      placeholderLink("multi-tenant-saas-operations-suite/dashboard", "dashboard"),
    ],
    projectVideo: {
      source: "youtube",
      url: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
    },
    featureImage: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1800&q=85",
    galleryImages: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1600&q=85",
    ],
    isFeatured: true,
    isBestProject: true,
    sku: "PRT-SAAS-003",
    sortOrder: 30,
  },
  {
    title: "Enterprise Knowledge Assistant with RAG",
    slug: "enterprise-knowledge-assistant-rag",
    categories: ["AI & Automation", "AI Project", "AI & Machine Learning", "Full Stack"],
    shortDescription:
      "A citation-aware enterprise assistant that retrieves approved knowledge, handles multi-step questions, and gives teams fast, grounded answers across private documents.",
    overview: `
      <p>The Enterprise Knowledge Assistant helps teams search policies, product documentation, operational guides, and internal knowledge through a conversational interface. Its answers are grounded in approved documents and include the source context used during generation.</p>
      <h2>AI workflow</h2>
      <p>A versioned ingestion pipeline extracts and cleans documents, creates structure-aware chunks, enriches metadata, and writes embeddings to a vector index. LangGraph manages query rewriting, retrieval, relevance checks, generation, citations, and safe fallback behavior.</p>
      <h2>Production safeguards</h2>
      <p>Tenant and permission filters are applied before retrieval. Low-confidence questions return a clear fallback instead of an unsupported answer. Evaluation records retrieval quality, groundedness, latency, and user feedback so failures can guide the next release.</p>
      <ul>
        <li>Document ingestion and incremental re-indexing</li>
        <li>Hybrid search with metadata filtering</li>
        <li>Conversation memory and multi-step agent flow</li>
        <li>Source citations and confidence-aware fallback</li>
        <li>Role-based knowledge access</li>
        <li>Evaluation, feedback, and usage analytics</li>
      </ul>
      <p>The solution turns scattered information into a measurable AI product that can be improved as company knowledge and user needs change.</p>
    `,
    techStack: {
      frontend: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
      mobile: [],
      backend: ["Python", "FastAPI", "REST API", "WebSocket"],
      database: ["PostgreSQL", "Redis", "Pinecone"],
      ai: ["OpenAI API", "LangChain", "LangGraph", "RAG", "Embeddings", "Vector Search"],
      devops: ["Docker", "AWS", "Nginx", "GitHub Actions", "OpenAPI"],
    },
    keyFeatures: [
      "Private knowledge ingestion pipeline",
      "Hybrid retrieval and metadata filtering",
      "LangGraph-powered multi-step reasoning",
      "Grounded answers with source citations",
      "Permission-aware document access",
      "Streaming chat and conversation history",
      "Evaluation and user feedback dashboard",
    ],
    projectStatus: "maintenance",
    startDate: "2024-04-01",
    endDate: "2025-08-31",
    projectLinks: [placeholderLink("enterprise-knowledge-assistant-rag")],
    projectVideo: {
      source: "youtube",
      url: "https://www.youtube.com/watch?v=aircAruvnKk",
    },
    featureImage: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1800&q=85",
    galleryImages: [
      "https://images.unsplash.com/photo-1531746790731-6c087fecd65a?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=1600&q=85",
    ],
    isFeatured: true,
    isBestProject: true,
    sku: "PRT-RAG-004",
    sortOrder: 40,
  },
  {
    title: "Web3 Digital Asset Operations DApp",
    slug: "web3-digital-asset-operations-dapp",
    categories: ["Full Stack", "Frontend", "Dashboard", "SaaS Product"],
    shortDescription:
      "A wallet-connected decentralized application for viewing assets, preparing contract interactions, tracking transactions, and managing Web3 activity through a clear interface.",
    overview: `
      <p>This Web3 DApp presents wallet balances, digital assets, transaction activity, and smart-contract actions through a familiar product interface. It is designed to make blockchain workflows understandable without hiding transaction cost, network, or confirmation state from the user.</p>
      <h2>User experience</h2>
      <p>The application guides users from wallet connection through network validation, transaction review, signing, pending confirmation, and final status. Human-readable summaries help users understand what they are approving before a wallet request opens.</p>
      <h2>Application architecture</h2>
      <p>Next.js renders the product interface, Web3 libraries manage wallet and contract communication, and backend services index application-specific activity for faster reporting. Contract addresses and network configuration remain environment-specific.</p>
      <ul>
        <li>Wallet connection and network switching</li>
        <li>Asset balance and transaction views</li>
        <li>Smart-contract read and write workflows</li>
        <li>Gas estimate and transaction preview</li>
        <li>Pending, confirmed, and failed state handling</li>
        <li>Administrative activity dashboard</li>
      </ul>
      <p>The final product connects decentralized transactions with the validation, feedback, and operational visibility expected from a modern web application.</p>
    `,
    techStack: {
      frontend: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Ethers.js", "Wagmi"],
      mobile: [],
      backend: ["Node.js", "Express.js", "REST API", "Web3.js"],
      database: ["PostgreSQL", "Redis"],
      ai: [],
      devops: ["Docker", "Vercel", "DigitalOcean", "GitHub Actions", "Cloudflare"],
    },
    keyFeatures: [
      "Wallet connection and network validation",
      "Digital asset overview",
      "Smart-contract interaction flows",
      "Gas estimate and transaction preview",
      "Live transaction status tracking",
      "Indexed activity history",
      "Responsive operations dashboard",
    ],
    projectStatus: "completed",
    startDate: "2024-02-01",
    endDate: "2024-11-30",
    projectLinks: [placeholderLink("web3-digital-asset-operations-dapp")],
    projectVideo: {
      source: "youtube",
      url: "https://www.youtube.com/watch?v=gyMwXuJrbJQ",
    },
    featureImage: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1800&q=85",
    galleryImages: [
      "https://images.unsplash.com/photo-1620321023374-d1a68fbc720d?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1640161704729-cbe966a08476?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1639322537228-f710d846310a?auto=format&fit=crop&w=1600&q=85",
    ],
    isFeatured: false,
    isBestProject: false,
    sku: "PRT-WEB3-005",
    sortOrder: 50,
  },
  {
    title: "Visual Quality Inspection AI Prototype",
    slug: "visual-quality-inspection-ai-prototype",
    categories: ["AI Project", "AI & Machine Learning", "AI & Automation", "Dashboard"],
    shortDescription:
      "A computer vision prototype that detects visual defects, highlights uncertain cases for review, and turns operator feedback into the next version of the training dataset.",
    overview: `
      <p>The Visual Quality Inspection prototype explores how computer vision can support repeatable inspection workflows. Images pass through validation, preprocessing, model inference, threshold-based decisions, and a human review queue for uncertain cases.</p>
      <h2>Model workflow</h2>
      <p>A versioned PyTorch pipeline keeps dataset definitions, transforms, training configuration, evaluation results, and exported models connected. Experiments are compared with class-level precision, recall, confusion matrices, and visual error review.</p>
      <h2>From model to product</h2>
      <p>FastAPI exposes a typed inference service, while a React dashboard displays predictions, confidence, highlighted regions, and reviewer corrections. The deployment flow separates model training from the lightweight runtime used for inference.</p>
      <ul>
        <li>Image upload and input-quality validation</li>
        <li>Defect classification and localization</li>
        <li>Confidence thresholds and human review queue</li>
        <li>Visual prediction and error analysis</li>
        <li>Dataset and model version tracking</li>
        <li>Reviewer feedback for future retraining</li>
      </ul>
      <p>The project demonstrates the complete path from data analysis to a maintainable AI feature, including the feedback loop required after deployment.</p>
    `,
    techStack: {
      frontend: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
      mobile: [],
      backend: ["Python", "FastAPI", "REST API"],
      database: ["PostgreSQL", "Redis"],
      ai: ["PyTorch", "TensorFlow", "OpenCV", "Scikit-learn", "Computer Vision", "ONNX"],
      devops: ["Docker", "AWS", "GitHub Actions", "MLflow", "OpenAPI"],
    },
    keyFeatures: [
      "Versioned image dataset pipeline",
      "Defect classification and localization",
      "Confidence-based review workflow",
      "Visual prediction inspection dashboard",
      "Model evaluation and error analysis",
      "Optimized inference API",
      "Human feedback collection",
    ],
    projectStatus: "completed",
    startDate: "2025-01-01",
    endDate: "2025-07-31",
    projectLinks: [placeholderLink("visual-quality-inspection-ai-prototype")],
    projectVideo: {
      source: "youtube",
      url: "https://www.youtube.com/watch?v=aircAruvnKk",
    },
    featureImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1800&q=85",
    galleryImages: [
      "https://images.unsplash.com/photo-1535378917042-10a22c95931a?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1600&q=85",
    ],
    isFeatured: false,
    isBestProject: false,
    sku: "PRT-VISION-006",
    sortOrder: 60,
  },
  {
    title: "Cross-Platform Client Operations App",
    slug: "cross-platform-client-operations-app",
    categories: ["Mobile App", "Full Stack", "Dashboard", "Backend / API"],
    shortDescription:
      "A React Native operations app for assignments, customer records, field updates, media capture, notifications, and reliable synchronization across Android and iOS.",
    overview: `
      <p>The Cross-Platform Client Operations App gives teams a focused mobile workflow for viewing assignments, updating customer records, capturing evidence, and keeping office staff informed while work is in progress.</p>
      <h2>Mobile workflow</h2>
      <p>React Native and Expo provide a shared Android and iOS codebase. Screens are organized around the tasks users perform in the field, with clear sync state, optimistic feedback, and recovery when a connection is interrupted.</p>
      <h2>Connected operations</h2>
      <p>A secure API coordinates assignments, media uploads, push notifications, and account permissions. The accompanying web dashboard lets administrators schedule work, review updates, and monitor operational progress.</p>
      <ul>
        <li>Assignment list and job details</li>
        <li>Customer records and status updates</li>
        <li>Photo and document capture</li>
        <li>Offline-friendly drafts and synchronization</li>
        <li>Push notifications and activity timeline</li>
        <li>Administrator scheduling dashboard</li>
      </ul>
      <p>The application pairs a practical mobile experience with the backend controls required to keep distributed work accurate and visible.</p>
    `,
    techStack: {
      frontend: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
      mobile: ["React Native", "Expo", "Android", "iOS", "Expo Notifications"],
      backend: ["Node.js", "Express.js", "REST API", "JWT"],
      database: ["PostgreSQL", "Redis"],
      ai: [],
      devops: ["Docker", "DigitalOcean", "GitHub Actions", "Nginx", "Firebase"],
    },
    keyFeatures: [
      "Shared Android and iOS application",
      "Assignment and customer management",
      "Photo and document capture",
      "Offline-friendly data synchronization",
      "Push notifications and activity history",
      "Role-based account access",
      "Web administration dashboard",
    ],
    projectStatus: "ongoing",
    startDate: "2025-03-01",
    projectLinks: [
      {
        ...placeholderLink("cross-platform-client-operations-app", "mobile"),
        googlePlayUrl: "https://play.google.com/store/apps/details?id=com.example.clientops",
        appStoreUrl: "https://apps.apple.com/app/id0000000000",
      },
      placeholderLink("cross-platform-client-operations-app/dashboard", "dashboard"),
    ],
    projectVideo: {
      source: "youtube",
      url: "https://www.youtube.com/watch?v=0-S5a0eXPoc",
    },
    featureImage: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1800&q=85",
    galleryImages: [
      "https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1607252650355-f7fd0460ccdb?auto=format&fit=crop&w=1600&q=85",
    ],
    isFeatured: false,
    isBestProject: false,
    sku: "PRT-MOBILE-007",
    sortOrder: 70,
  },
  {
    title: "Secure API & Workflow Automation Hub",
    slug: "secure-api-workflow-automation-hub",
    categories: ["Backend / API", "AI & Automation", "SaaS Product", "Dashboard"],
    shortDescription:
      "A centralized integration platform for connecting business tools, scheduling workflows, processing webhooks, monitoring jobs, and safely retrying failed automation.",
    overview: `
      <p>The Secure API & Workflow Automation Hub connects external services to repeatable business processes. Teams can configure triggers, map data, run multi-step workflows, and monitor every execution from a central dashboard.</p>
      <h2>Reliable integrations</h2>
      <p>Incoming webhooks are authenticated, validated, stored, and acknowledged quickly. Background workers perform the remaining steps with idempotency keys, controlled retries, and dead-letter handling so temporary provider failures do not silently lose work.</p>
      <h2>Operational visibility</h2>
      <p>Each run records its trigger, steps, duration, result, and structured error details. Administrators can filter execution history, retry safe failures, pause a workflow, and inspect which external dependency caused a problem.</p>
      <ul>
        <li>Webhook and scheduled workflow triggers</li>
        <li>Visual multi-step workflow configuration</li>
        <li>Secure credential and API connection management</li>
        <li>Queue-based execution with retries</li>
        <li>Execution logs and failure inspection</li>
        <li>Role-based workspace permissions</li>
      </ul>
      <p>The platform provides a maintainable foundation for integrations that would otherwise be scattered across scripts, cron jobs, and individual services.</p>
    `,
    techStack: {
      frontend: ["React", "Next.js", "TypeScript", "Tailwind CSS", "React Flow"],
      mobile: [],
      backend: ["Node.js", "Express.js", "Python", "FastAPI", "REST API", "GraphQL"],
      database: ["PostgreSQL", "MongoDB", "Redis"],
      ai: ["OpenAI API", "Function Calling", "Prompt Engineering"],
      devops: ["Docker", "AWS", "Nginx", "GitHub Actions", "BullMQ", "OpenAPI"],
    },
    keyFeatures: [
      "Webhook and scheduled triggers",
      "Multi-step workflow builder",
      "Encrypted integration credentials",
      "Queue processing and controlled retries",
      "Idempotent execution safeguards",
      "Searchable run history and error logs",
      "Workspace roles and audit events",
    ],
    projectStatus: "maintenance",
    startDate: "2023-09-01",
    endDate: "2025-02-28",
    projectLinks: [
      placeholderLink("secure-api-workflow-automation-hub"),
      placeholderLink("secure-api-workflow-automation-hub/backend", "backend"),
    ],
    projectVideo: {
      source: "youtube",
      url: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
    },
    featureImage: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1800&q=85",
    galleryImages: [
      "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=85",
    ],
    isFeatured: false,
    isBestProject: false,
    sku: "PRT-AUTOMATION-008",
    sortOrder: 80,
  },
];

const run = async () => {
  await connectDB();

  const requiredCategoryNames = [
    ...new Set(defaultPortfolios.flatMap((portfolio) => portfolio.categories)),
  ];
  const categories = await Category.find({
    name: { $in: requiredCategoryNames },
    isActive: true,
  });
  const categoryByName = new Map(
    categories.map((category) => [category.name, category._id]),
  );
  const missingCategories = requiredCategoryNames.filter(
    (name) => !categoryByName.has(name),
  );

  if (missingCategories.length > 0) {
    throw new Error(
      `Missing portfolio categories: ${missingCategories.join(", ")}. Run \"npm run seed:categories\" first.`,
    );
  }

  let created = 0;
  let existing = 0;

  for (const portfolio of defaultPortfolios) {
    const slug = slugifyPortfolio(portfolio.slug || portfolio.title);
    const found = await Portfolio.exists({ slug });

    if (found) {
      existing += 1;
      console.log(`Skipped existing portfolio: ${portfolio.title}`);
      continue;
    }

    await Portfolio.create({
      title: portfolio.title,
      slug,
      category: portfolio.categories.map(
        (name) => categoryByName.get(name) as mongoose.Types.ObjectId,
      ),
      shortDescription: portfolio.shortDescription,
      overview: portfolio.overview.trim(),
      techStack: portfolio.techStack,
      keyFeatures: portfolio.keyFeatures,
      projectStatus: portfolio.projectStatus,
      startDate: new Date(portfolio.startDate),
      endDate: portfolio.endDate ? new Date(portfolio.endDate) : undefined,
      projectBudget: {
        amount: 0,
        currency: "USD",
        isPublic: false,
      },
      projectLinks: portfolio.projectLinks,
      projectVideo: portfolio.projectVideo,
      featureImage: portfolio.featureImage,
      galleryImages: portfolio.galleryImages,
      isFeatured: portfolio.isFeatured,
      isBestProject: portfolio.isBestProject,
      visibility: "published",
      sku: portfolio.sku,
      price: 0,
      discountPrice: undefined,
      unit: "pcs",
      weight: 1,
      stock: 0,
      isActive: true,
      sortOrder: portfolio.sortOrder,
    });
    created += 1;
    console.log(`Created portfolio: ${portfolio.title}`);
  }

  console.log(
    `Default portfolios ready: ${created} created, ${existing} already existed, ${defaultPortfolios.length} total.`,
  );
  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error("Portfolio seeding failed:", error);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
