import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { InsightCategory } from "../models/insightCategory.model";
import { Insight, slugifyInsight } from "../models/insight.model";

type DefaultInsight = {
  title: string;
  slug: string;
  categories: string[];
  shortDescription: string;
  description: string;
  featureImage: string;
  isFeatured: boolean;
};

const defaultInsights: DefaultInsight[] = [
  {
    title: "Building a Production-Ready RAG Assistant with FastAPI, LangGraph, and Vector Search",
    slug: "building-production-ready-rag-assistant-fastapi-langgraph-vector-search",
    categories: [
      "Generative AI",
      "Large Language Models",
      "AI Agents",
      "API Development",
      "Python",
    ],
    shortDescription:
      "A practical architecture for turning private knowledge into grounded AI answers with reliable retrieval, citations, conversation state, evaluation, and production safeguards.",
    featureImage:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1800&q=85",
    isFeatured: true,
    description: `
      <p>Retrieval-Augmented Generation looks simple in a diagram: accept a question, search a knowledge base, pass the results to a language model, and return an answer. The difficult part begins when that diagram has to serve real users. Documents change, questions are ambiguous, retrieval can miss the most useful passage, and a confident model can still produce an unsupported response.</p>

      <p>This guide describes the architecture I use when moving a RAG assistant from prototype to production. The goal is not to add as many AI tools as possible. The goal is to build a system whose answers can be traced, measured, improved, and maintained.</p>

      <h2>Start with the answer contract</h2>
      <p>Before choosing an embedding model or vector database, define what a trustworthy answer must contain. For a business assistant, a useful contract might require the response to:</p>
      <ul>
        <li>answer only from approved company knowledge;</li>
        <li>cite the documents that support important claims;</li>
        <li>say when the available context is insufficient;</li>
        <li>respect user permissions and document visibility;</li>
        <li>remain fast enough for a natural conversation.</li>
      </ul>
      <p>This contract shapes every later decision. It determines how documents are prepared, what metadata is stored, how the graph handles low-confidence retrieval, and what the evaluation suite must measure.</p>

      <h2>Build ingestion as a repeatable pipeline</h2>
      <p>A RAG system is only as dependable as its indexed knowledge. I treat ingestion as a versioned data pipeline rather than a one-time upload script. Each document moves through extraction, cleanup, chunking, metadata enrichment, embedding, and indexing.</p>
      <p>Chunk size should follow the structure of the source. A policy document benefits from section-aware chunks, while product documentation may work better when headings, code examples, and explanatory text remain together. Every chunk should retain metadata such as document ID, title, source URL, section, tenant, access level, and content version.</p>

      <pre><code>Document → Parse → Clean → Structure-aware chunks
         → Metadata → Embeddings → Vector index</code></pre>

      <p>Stable document and chunk identifiers make re-indexing safer. When a document changes, the pipeline can replace only the affected records instead of rebuilding the entire index.</p>

      <h2>Use retrieval as a decision process</h2>
      <p>Semantic similarity alone is rarely enough. Production retrieval often combines vector search with keyword search, metadata filters, and re-ranking. The first stage searches broadly. The second stage scores a smaller group of candidates more carefully.</p>
      <ol>
        <li>Rewrite conversational questions into a standalone search query.</li>
        <li>Apply tenant, permission, product, language, or date filters.</li>
        <li>Run semantic and lexical retrieval.</li>
        <li>Merge and de-duplicate the candidates.</li>
        <li>Re-rank the best passages before generation.</li>
      </ol>
      <p>This approach helps with exact product names, error codes, and identifiers that pure semantic search can overlook. It also gives the application more control over which sources may influence an answer.</p>

      <h2>Let LangGraph manage the workflow</h2>
      <p>A single prompt chain becomes difficult to reason about once the assistant needs query rewriting, tool use, fallbacks, approval steps, or retry logic. LangGraph makes those decisions explicit as nodes and transitions.</p>
      <p>A practical graph can classify the request, retrieve context, grade the retrieved passages, generate an answer, verify that citations exist, and route weak results to a safe fallback. Conversation state can store only the information required for the next decision instead of repeatedly sending the entire history to the model.</p>

      <blockquote>A graph is valuable when it makes failure visible. Every branch should explain why the system continued, retried, used a tool, or declined to answer.</blockquote>

      <h2>Keep FastAPI at the system boundary</h2>
      <p>FastAPI provides a clean boundary between the AI workflow and the product. Pydantic models validate requests and responses, dependency injection handles authentication and tenant context, and async endpoints support streaming without blocking unrelated work.</p>
      <p>I normally separate the API layer from ingestion workers and model orchestration. The request path should remain small: authenticate, validate, load conversation state, execute the graph, stream the result, and record telemetry. Expensive parsing and embedding jobs belong in background workers.</p>

      <h2>Evaluate the system, not only the model</h2>
      <p>Good-looking demo answers are not an evaluation strategy. Build a dataset from real questions and expected source documents. Measure retrieval recall, citation correctness, groundedness, refusal quality, latency, and cost. Keep failure examples in the dataset so that every fix becomes a regression test.</p>
      <p>Production monitoring should capture the rewritten query, retrieved document IDs, retrieval scores, graph path, model version, latency, token usage, and user feedback. Sensitive document content should be redacted or excluded according to the application's privacy requirements.</p>

      <h2>A reliable release path</h2>
      <ol>
        <li>Validate the use case with a small, representative document set.</li>
        <li>Create an evaluation dataset before optimizing prompts.</li>
        <li>Add hybrid retrieval, metadata filters, and citations.</li>
        <li>Introduce graph branches only for observed failure modes.</li>
        <li>Load-test streaming, vector search, and model-provider limits.</li>
        <li>Release to a small audience and review unanswered questions.</li>
      </ol>

      <p>The strongest RAG systems are not the ones with the longest prompt. They are the ones where knowledge quality, retrieval decisions, generation behavior, and user feedback form one measurable loop.</p>
    `,
  },
  {
    title: "How I Structure a Full-Stack SaaS Product with Next.js and FastAPI",
    slug: "how-i-structure-full-stack-saas-nextjs-fastapi",
    categories: [
      "Full Stack Development",
      "Next.js",
      "React",
      "Backend Development",
      "Software Architecture",
    ],
    shortDescription:
      "A practical blueprint for organizing a modern SaaS application across product flows, frontend boundaries, APIs, background jobs, data, security, and deployment.",
    featureImage:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1800&q=85",
    isFeatured: false,
    description: `
      <p>A SaaS product is more than a frontend connected to an API. It has onboarding, authentication, billing boundaries, background work, permissions, notifications, operational tools, and a long list of states that users will eventually encounter. A good architecture makes those workflows clear without making the first release unnecessarily complex.</p>

      <p>When I build with Next.js and FastAPI, I divide the system by responsibility. Next.js owns the web experience and server-rendered product surface. FastAPI owns domain rules, data access, long-running integrations, and AI or automation workloads. The database remains the source of truth.</p>

      <h2>Model the product before the folders</h2>
      <p>I begin with users and actions rather than a directory structure. Who uses the product? What can each role see or change? Which action creates business value? What must happen when an operation fails halfway through?</p>
      <p>A simple journey map often reveals the first domain boundaries:</p>
      <ul>
        <li>identity and organization membership;</li>
        <li>workspace or project management;</li>
        <li>the core product workflow;</li>
        <li>billing and entitlements;</li>
        <li>notifications, audit events, and support tools.</li>
      </ul>
      <p>These boundaries later become API modules, database ownership rules, and dashboard navigation. Starting with the workflow prevents technical layers from hiding the real product.</p>

      <h2>Use Next.js as the experience layer</h2>
      <p>Server Components are a strong default for pages that primarily read data. Client Components should be introduced around interactions that need state, browser APIs, or event handlers. Keeping the client boundary small reduces JavaScript and makes loading behavior easier to understand.</p>
      <p>I keep route-specific components near their page and move reusable product components into a shared UI layer. Forms have typed schemas, clear pending states, field-level errors, and a final server response. Optimistic updates are useful when the rollback behavior is equally clear.</p>

      <h2>Keep FastAPI focused on domain behavior</h2>
      <p>The API should express product operations, not mirror database tables. An endpoint such as <code>POST /workspaces/:id/invitations</code> describes intent more clearly than a generic request to create an invitation record.</p>
      <p>A consistent request path looks like this:</p>
      <pre><code>Route → Authentication → Validation → Service
      → Repository → Database → Response schema</code></pre>
      <p>Routes translate HTTP. Services enforce business rules. Repositories contain reusable queries when the data layer becomes complex. Pydantic response models prevent internal fields from leaking into the public contract.</p>

      <h2>Design tenancy and authorization early</h2>
      <p>In a multi-tenant product, checking that a user is signed in is only the beginning. Every relevant query must also enforce organization or workspace scope. Role checks belong near the operation, and sensitive changes should create an audit event.</p>
      <p>I prefer explicit authorization functions such as <code>can_manage_members</code> or <code>can_publish_project</code>. They are easier to test and review than permission logic scattered across controllers and interface components.</p>

      <h2>Move slow work out of requests</h2>
      <p>Email delivery, document processing, AI generation, exports, and large integrations should run as background jobs. The API creates a job record and responds quickly. A worker performs the operation, stores progress, retries safe failures, and records a final result.</p>
      <p>The interface can poll job status, receive a real-time event, or refresh through cache invalidation. Idempotency keys prevent duplicate work when a request is retried.</p>

      <h2>Treat observability as a product feature</h2>
      <p>Logs should contain request IDs, user or tenant context, operation names, duration, and structured error details. Metrics should show request rates, failure rates, queue depth, and the latency of external services. Health checks must distinguish between a running process and a system that can actually reach its critical dependencies.</p>

      <h2>Ship the smallest complete vertical slice</h2>
      <p>Instead of building every database table and then every API, I ship one complete user journey through the interface, API, data model, permissions, monitoring, and deployment. That slice exposes integration problems early and becomes a repeatable pattern for the next feature.</p>

      <p>The architecture should make common work predictable. Next.js and FastAPI are effective together when each owns a clear boundary and both are organized around the product's real workflows.</p>
    `,
  },
  {
    title: "From Dataset to Deployment: A Practical Computer Vision Workflow with PyTorch",
    slug: "dataset-to-deployment-computer-vision-workflow-pytorch",
    categories: [
      "Computer Vision",
      "Machine Learning",
      "Deep Learning",
      "Python",
      "MLOps",
    ],
    shortDescription:
      "An end-to-end computer vision workflow covering problem definition, dataset quality, PyTorch training, evaluation, inference optimization, monitoring, and iteration.",
    featureImage:
      "https://images.unsplash.com/photo-1535378917042-10a22c95931a?auto=format&fit=crop&w=1800&q=85",
    isFeatured: false,
    description: `
      <p>Computer vision projects often begin with a notebook that performs well on a small test set. A production system has a harder job. It must handle new lighting, different cameras, unexpected backgrounds, damaged inputs, changing data, and performance limits on the device where inference runs.</p>

      <p>The model is only one part of that system. The most important decisions usually concern the problem definition, the dataset, the evaluation design, and the feedback loop after deployment.</p>

      <h2>Define the visual decision</h2>
      <p>Start by describing the action the product must take. “Detect defects” is vague. “Identify surface cracks larger than a defined threshold and send uncertain examples to human review” is measurable.</p>
      <p>The product decision determines the computer vision task. Classification predicts a label for an image. Object detection locates one or more objects. Segmentation produces precise regions. Tracking connects detections across video frames. Choosing a more complex task than the product needs increases annotation cost and inference time.</p>

      <h2>Make dataset quality visible</h2>
      <p>I create a small data report before training. It includes class distribution, source devices, image dimensions, duplicate rates, missing labels, and representative examples from each environment. Data should be split by source or time when random splitting would leak nearly identical frames into training and validation.</p>
      <ul>
        <li>Write an annotation guide with positive, negative, and ambiguous examples.</li>
        <li>Review disagreement between annotators.</li>
        <li>Keep a challenging test set that reflects real deployment conditions.</li>
        <li>Version images, annotations, and preprocessing code together.</li>
      </ul>

      <h2>Build a reproducible PyTorch baseline</h2>
      <p>The first model should be easy to reproduce. Fix random seeds where practical, record package versions, store configuration with each run, and keep preprocessing identical between training and inference.</p>
      <pre><code>Dataset + transforms → DataLoader → Model
        → Loss → Optimizer → Validation metrics
        → Checkpoint + experiment metadata</code></pre>
      <p>Transfer learning is usually the fastest baseline. A pretrained backbone can establish whether the dataset contains enough signal before the team invests in custom architecture work.</p>

      <h2>Evaluate the product threshold</h2>
      <p>Accuracy can hide costly failure modes. For an imbalanced classifier, precision, recall, F1 score, and a confusion matrix provide more useful detail. Detection systems need class-level precision and recall across confidence and overlap thresholds. Segmentation needs region-level metrics and visual inspection.</p>
      <p>The final decision threshold should reflect business cost. Missing a safety issue may be more expensive than creating a false alarm. Plotting performance across thresholds makes that tradeoff explicit.</p>

      <h2>Study failures before changing the model</h2>
      <p>I group incorrect predictions into categories such as motion blur, occlusion, low light, confusing background, annotation error, or unseen object type. This turns “the model is wrong” into an actionable data plan.</p>
      <blockquote>The fastest improvement often comes from collecting the right examples, not from adding another layer to the network.</blockquote>

      <h2>Design inference for its real environment</h2>
      <p>A cloud GPU, an edge device, and a mobile phone have different constraints. Measure end-to-end latency, including image decoding, resizing, model execution, post-processing, and network transfer. Batch size, precision, image resolution, and model format can all change the result.</p>
      <p>Exporting to TorchScript or ONNX can simplify deployment and unlock optimized runtimes. Quantization may reduce memory and latency, but the optimized model must be evaluated on the same test set because numerical changes can affect borderline predictions.</p>

      <h2>Monitor data and decisions</h2>
      <p>Production monitoring should track input quality, prediction distribution, confidence, latency, failure rate, and human overrides. Save samples according to the application's privacy policy, especially uncertain or corrected examples. Those samples become candidates for the next dataset version.</p>

      <h2>Close the loop</h2>
      <ol>
        <li>Collect representative data and define a measurable decision.</li>
        <li>Train a reproducible baseline.</li>
        <li>Analyze errors and improve the dataset.</li>
        <li>Optimize the complete inference path.</li>
        <li>Deploy gradually with monitoring and human review.</li>
        <li>Use production feedback to plan the next model version.</li>
      </ol>

      <p>A successful computer vision product is a maintained learning system. PyTorch provides the modeling tools, while careful data design, evaluation, deployment, and monitoring make the result dependable.</p>
    `,
  },
  {
    title: "Designing APIs That Stay Reliable as Products Grow",
    slug: "designing-apis-that-stay-reliable-as-products-grow",
    categories: [
      "API Development",
      "Node.js",
      "TypeScript",
      "Application Security",
      "Software Testing",
    ],
    shortDescription:
      "Practical patterns for designing secure, predictable REST and GraphQL APIs with clear contracts, authorization, idempotency, observability, and tests that matter.",
    featureImage:
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1800&q=85",
    isFeatured: false,
    description: `
      <p>An API can be easy to start and difficult to change. Early endpoints may serve one interface and a small team. Later, the same contract supports mobile clients, dashboards, integrations, background workers, and customers who depend on behavior that was never formally documented.</p>

      <p>Reliable API design is the practice of making those expectations explicit. The framework matters less than the consistency of the contract and the discipline around change.</p>

      <h2>Design around operations</h2>
      <p>Resources are useful, but product actions should remain visible. A payment retry, invitation acceptance, report export, or subscription cancellation has rules that do not fit a generic CRUD abstraction.</p>
      <p>Use nouns for stable resources and clear action endpoints when the operation represents a business transition. The route, request schema, response schema, and status code should tell one coherent story.</p>

      <h2>Standardize success and failure</h2>
      <p>Clients become simpler when every endpoint follows the same conventions. Define how validation errors identify fields, how pagination works, how timestamps are represented, and which response is returned when a resource is missing or access is denied.</p>
      <pre><code>{
  "success": false,
  "message": "Validation failed",
  "errors": ["Email is required"]
}</code></pre>
      <p>Do not expose stack traces, database errors, or internal implementation details. Log the full technical error with a request ID, then return a safe and useful public message.</p>

      <h2>Separate authentication from authorization</h2>
      <p>Authentication answers who made the request. Authorization answers whether that identity may perform this action on this resource. A valid token does not guarantee access to another workspace's data.</p>
      <p>Enforce ownership and tenant scope in the database query whenever possible. This avoids fetching a resource first and checking permission later. Administrative overrides should be explicit, narrow, and included in audit logs.</p>

      <h2>Validate at every trust boundary</h2>
      <p>Runtime validation protects the application even when TypeScript types disappear after compilation. Validate route parameters, query strings, JSON bodies, uploaded files, and responses from external services. Normalize only where the transformation is safe and expected.</p>
      <p>Database constraints remain essential. API validation improves feedback; unique indexes, references, and schema rules protect the source of truth during concurrency and background work.</p>

      <h2>Make retries safe</h2>
      <p>Networks fail after a server completes work but before the client receives the response. If the client retries a payment, order, or job request, duplicate operations can occur. An idempotency key lets the server return the original result for the same logical request.</p>
      <p>Transactions help when multiple writes must succeed together. For distributed work, an outbox pattern can record the state change and the event in one database transaction, then publish the event asynchronously.</p>

      <h2>Choose REST and GraphQL by access pattern</h2>
      <p>REST works well for stable operations, public integrations, files, and cacheable resources. GraphQL is valuable when interfaces need flexible combinations of related data. Both require limits, authorization, observability, and versioning discipline.</p>
      <p>For GraphQL, watch resolver fan-out, query depth, field-level permission rules, and unbounded list fields. For REST, avoid endpoints that force many sequential calls for one common screen.</p>

      <h2>Test behavior at the right layers</h2>
      <ul>
        <li>Unit-test domain rules with no network or database.</li>
        <li>Integration-test routes, validation, authorization, and persistence together.</li>
        <li>Contract-test important external integrations.</li>
        <li>End-to-end test a few critical product journeys.</li>
      </ul>
      <p>A test that only repeats the implementation adds little confidence. Focus on permission boundaries, invalid transitions, duplicate requests, partial failures, and the response contract clients actually consume.</p>

      <h2>Observe before users report the problem</h2>
      <p>Track request volume, latency percentiles, status codes, database time, external-service time, and queue delays. Structured logs should share the same request or trace ID across services. Alerts should represent user impact rather than every isolated error.</p>

      <p>An API stays reliable when its behavior is intentional, its failure modes are understood, and every change can be observed. That foundation lets the product grow without turning each new feature into a risky integration.</p>
    `,
  },
  {
    title: "A Practical Deployment Path from Docker to AWS and DigitalOcean",
    slug: "practical-deployment-path-docker-aws-digitalocean",
    categories: [
      "Cloud Computing",
      "DevOps",
      "Docker",
      "CI/CD",
      "AWS",
      "Infrastructure as Code",
    ],
    shortDescription:
      "A clear deployment workflow for containerized applications, covering environments, CI/CD, secrets, migrations, observability, rollback, and infrastructure that can evolve safely.",
    featureImage:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1800&q=85",
    isFeatured: false,
    description: `
      <p>Deploying an application is easy when success means “the process started.” Operating it is harder. The system must restart safely, protect secrets, apply database migrations, handle traffic, expose useful health signals, and recover when a release is unhealthy.</p>

      <p>I use the same core deployment principles whether the target is AWS, DigitalOcean, or another cloud provider. The services change, but the delivery path should remain repeatable.</p>

      <h2>Create one production image</h2>
      <p>A Docker image should contain the application and its runtime dependencies, while configuration is supplied by the environment. Multi-stage builds keep build tools out of the final image. A non-root user, pinned base image, health check, and small build context reduce both risk and size.</p>
      <pre><code>Source → Test → Build image → Security scan
       → Registry → Deploy → Health check → Traffic</code></pre>
      <p>Build the image once and promote that exact artifact through staging and production. Rebuilding for each environment can introduce differences that are difficult to explain later.</p>

      <h2>Keep environments separate</h2>
      <p>Development, staging, and production should use separate databases, credentials, storage, and third-party keys. Environment variables can configure hostnames and feature flags, but secrets belong in a managed secret store or protected deployment system.</p>
      <p>Never copy a production database into a developer laptop without an approved, privacy-safe process. Seed development and staging with synthetic data that represents important application states.</p>

      <h2>Make CI prove the artifact</h2>
      <p>A useful CI pipeline installs from a lockfile, runs static checks, executes meaningful tests, builds the application, creates the container, and scans the result. The pipeline should fail before deployment when the artifact cannot start or its critical contract is broken.</p>
      <p>Deployment permissions should be narrower than repository permissions. Production releases can require protected branches or an approval environment while still keeping the build automated.</p>

      <h2>Handle database migrations deliberately</h2>
      <p>A database migration should be backward-compatible with the currently running application during a rolling release. I prefer expand-and-contract changes: add the new structure, deploy code that supports both forms, migrate data, then remove the old structure in a later release.</p>
      <p>Run migrations as a controlled job rather than from every application replica. Record which migration ran, when it ran, and whether it completed.</p>

      <h2>Choose the smallest suitable platform</h2>
      <p>A DigitalOcean droplet with managed database and object storage can be an excellent starting point for a focused product. AWS offers a wider range of managed services and scaling controls when the system needs them. The right platform is the one the team can operate confidently at the current stage.</p>
      <p>Start with a small number of clear components: application service, managed database, object storage, DNS and TLS, centralized logs, and backups. Add queues, caches, replicas, and orchestration in response to measured needs.</p>

      <h2>Define health and readiness</h2>
      <p>A liveness check answers whether the process should be restarted. A readiness check answers whether it should receive traffic. Readiness may depend on database connectivity or required initialization, but it should avoid slow checks that overload dependencies.</p>
      <p>After deployment, the platform should wait for healthy instances before shifting traffic. A failed rollout should stop automatically and preserve a known-good version for rollback.</p>

      <h2>Observe the user-facing signals</h2>
      <ul>
        <li>request success and error rates;</li>
        <li>latency percentiles for important routes;</li>
        <li>CPU, memory, disk, and connection pressure;</li>
        <li>queue depth and background-job failures;</li>
        <li>database performance and backup status.</li>
      </ul>
      <p>Logs, metrics, and traces are most useful when they share deployment version and request identifiers. That context makes it possible to connect a user report to a release and a specific failing dependency.</p>

      <h2>Practice rollback and recovery</h2>
      <p>A rollback plan is only real after it has been tested. Keep previous images available, document the release command, and verify that database changes will not block the older application. Backups need restoration tests, not only successful backup notifications.</p>

      <p>A mature deployment process is intentionally boring. Every release follows the same visible path, health decides whether traffic moves, and the team can explain what is running, how it changed, and how to recover.</p>
    `,
  },
];

const run = async () => {
  await connectDB();

  const requiredCategoryNames = [
    ...new Set(defaultInsights.flatMap((insight) => insight.categories)),
  ];
  const categories = await InsightCategory.find({
    name: { $in: requiredCategoryNames },
    isActive: true,
  })
    .select("_id name")
    .lean();
  const categoryIdByName = new Map(
    categories.map((category) => [category.name, category._id]),
  );
  const missingCategories = requiredCategoryNames.filter(
    (name) => !categoryIdByName.has(name),
  );

  if (missingCategories.length) {
    throw new Error(
      `Missing insight categories: ${missingCategories.join(", ")}. Run npm run seed:insight-categories first.`,
    );
  }

  let created = 0;
  let existing = 0;

  // Reverse insertion keeps the first article as the newest featured insight.
  for (const defaultInsight of [...defaultInsights].reverse()) {
    const slug = slugifyInsight(defaultInsight.slug || defaultInsight.title);
    const found = await Insight.findOne({ slug }).select("_id").lean();
    if (found) {
      existing += 1;
      continue;
    }

    await Insight.create({
      title: defaultInsight.title,
      slug,
      category: defaultInsight.categories.map((name) => categoryIdByName.get(name)),
      shortDescription: defaultInsight.shortDescription,
      description: defaultInsight.description.trim(),
      featureImage: defaultInsight.featureImage,
      isFeatured: defaultInsight.isFeatured,
      visibility: "published",
    });
    created += 1;
  }

  console.log(
    `Default insights ready: ${created} created, ${existing} already existed.`,
  );
};

run()
  .catch((error) => {
    console.error("Insight seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => undefined);
  });
