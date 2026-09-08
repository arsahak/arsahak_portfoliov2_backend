import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { InsightCategory } from "../models/insightCategory.model";

const defaultCategories = [
  // Core software development
  { name: "Technology", description: "General technology news, trends, and commentary" },
  { name: "Software Development", description: "Principles, practices, and stories from building software" },
  { name: "Web Development", description: "Building websites and web applications" },
  { name: "Frontend Development", description: "Client-side interfaces, UI code, and browser tech" },
  { name: "Backend Development", description: "Servers, APIs, and application logic" },
  { name: "Full Stack Development", description: "End-to-end development across the whole stack" },
  { name: "Mobile Development", description: "Building apps for phones and tablets" },
  { name: "iOS Development", description: "Apple platform app development with Swift and SwiftUI" },
  { name: "Android Development", description: "Android app development with Kotlin and Java" },
  { name: "Cross-Platform Development", description: "React Native, Flutter, and shared-codebase mobile apps" },
  { name: "Game Development", description: "Building games and game engines" },
  { name: "Desktop Applications", description: "Native and cross-platform desktop software" },
  { name: "API Development", description: "Designing and building REST, GraphQL, and RPC APIs" },
  { name: "Microservices", description: "Service-oriented architecture and distributed systems" },
  { name: "Serverless Computing", description: "Functions-as-a-service and event-driven architectures" },
  { name: "Software Architecture", description: "System design patterns and architectural decisions" },
  { name: "Software Testing", description: "Unit, integration, and end-to-end testing practices" },
  { name: "Open Source", description: "Open-source projects, contributions, and communities" },

  // AI & data
  { name: "Artificial Intelligence", description: "AI research, tools, and real-world applications" },
  { name: "Machine Learning", description: "Model training, algorithms, and ML engineering" },
  { name: "Deep Learning", description: "Neural network architectures and deep learning research" },
  { name: "Natural Language Processing", description: "Text understanding, generation, and language models" },
  { name: "Computer Vision", description: "Image recognition, processing, and visual AI" },
  { name: "Generative AI", description: "Text, image, audio, and video generation models" },
  { name: "Large Language Models", description: "LLMs, prompting, fine-tuning, and applications" },
  { name: "AI Agents", description: "Autonomous and tool-using AI agent systems" },
  { name: "Data Science", description: "Analysis, statistics, and insight extraction from data" },
  { name: "Data Engineering", description: "Data pipelines, ETL, and data infrastructure" },
  { name: "Data Analytics", description: "Business intelligence and analytics tooling" },
  { name: "Big Data", description: "Large-scale data processing and storage systems" },
  { name: "MLOps", description: "Deploying, monitoring, and operating ML systems in production" },
  { name: "Robotics", description: "Robotics engineering and autonomous systems" },
  { name: "Neural Networks", description: "Foundational concepts and architectures in neural networks" },
  { name: "AI Ethics", description: "Responsible AI, bias, safety, and governance" },

  // Cloud & infrastructure
  { name: "Cloud Computing", description: "Cloud platforms, services, and architecture" },
  { name: "AWS", description: "Amazon Web Services tools and best practices" },
  { name: "Microsoft Azure", description: "Azure cloud services and architecture" },
  { name: "Google Cloud Platform", description: "GCP services, tools, and infrastructure" },
  { name: "DevOps", description: "Culture, practices, and tooling for fast, reliable delivery" },
  { name: "CI/CD", description: "Continuous integration and continuous delivery pipelines" },
  { name: "Containerization", description: "Packaging and running applications in containers" },
  { name: "Kubernetes", description: "Container orchestration with Kubernetes" },
  { name: "Docker", description: "Building and managing Docker containers and images" },
  { name: "Infrastructure as Code", description: "Terraform, Pulumi, and automated infrastructure provisioning" },
  { name: "Site Reliability Engineering", description: "Reliability, observability, and incident management" },
  { name: "Networking", description: "Computer networking fundamentals and infrastructure" },
  { name: "Edge Computing", description: "Processing data closer to where it's generated" },

  // Security
  { name: "Cybersecurity", description: "Protecting systems, networks, and data from threats" },
  { name: "Ethical Hacking", description: "Authorized security testing and vulnerability research" },
  { name: "Network Security", description: "Securing network infrastructure and traffic" },
  { name: "Application Security", description: "Secure coding and application-layer defenses" },
  { name: "Data Privacy", description: "Data protection regulations and privacy engineering" },
  { name: "Cryptography", description: "Encryption, hashing, and cryptographic protocols" },
  { name: "Penetration Testing", description: "Simulated attacks to find and fix security weaknesses" },

  // Design
  { name: "UI/UX Design", description: "User interface and user experience design practice" },
  { name: "Product Design", description: "Designing digital products end to end" },
  { name: "Graphic Design", description: "Visual design, branding, and illustration" },
  { name: "Web Design", description: "Visual and interaction design for websites" },
  { name: "Design Systems", description: "Reusable components, tokens, and design guidelines" },
  { name: "Accessibility", description: "Building inclusive, accessible digital experiences" },
  { name: "Responsive Design", description: "Designing for multiple screen sizes and devices" },
  { name: "Motion Design", description: "Animation and micro-interactions in digital products" },

  // Databases
  { name: "Databases", description: "Database systems, design, and management" },
  { name: "SQL", description: "Relational databases and SQL query techniques" },
  { name: "NoSQL", description: "Document, key-value, and other non-relational databases" },
  { name: "Database Administration", description: "Managing, tuning, and scaling database systems" },
  { name: "Data Modeling", description: "Designing schemas and data structures" },

  // Programming languages
  { name: "JavaScript", description: "JavaScript language features, patterns, and tooling" },
  { name: "TypeScript", description: "Typed JavaScript development and tooling" },
  { name: "Python", description: "Python language, libraries, and use cases" },
  { name: "Java", description: "Java language and the JVM ecosystem" },
  { name: "C++", description: "Systems and performance-critical programming in C++" },
  { name: "C#", description: "C# language and the .NET ecosystem" },
  { name: "Go", description: "The Go programming language and its ecosystem" },
  { name: "Rust", description: "Systems programming with memory-safe Rust" },
  { name: "PHP", description: "PHP language and web development ecosystem" },
  { name: "Ruby", description: "The Ruby language and its frameworks" },
  { name: "Swift", description: "Apple's Swift programming language" },
  { name: "Kotlin", description: "Kotlin for Android and multiplatform development" },

  // Frameworks & tools
  { name: "React", description: "The React library and its ecosystem" },
  { name: "Next.js", description: "Full-stack React framework patterns and features" },
  { name: "Vue.js", description: "The Vue.js framework and ecosystem" },
  { name: "Angular", description: "The Angular framework and ecosystem" },
  { name: "Node.js", description: "Server-side JavaScript with Node.js" },
  { name: "Django", description: "The Django web framework for Python" },
  { name: "Laravel", description: "The Laravel PHP framework" },
  { name: "Spring Boot", description: "Java application development with Spring Boot" },
  { name: "Tailwind CSS", description: "Utility-first CSS styling with Tailwind" },

  // Emerging tech
  { name: "Blockchain", description: "Distributed ledger technology and its applications" },
  { name: "Cryptocurrency", description: "Digital currencies and crypto markets" },
  { name: "Web3", description: "Decentralized apps and the next generation of the web" },
  { name: "NFTs", description: "Non-fungible tokens and digital ownership" },
  { name: "AR & VR", description: "Augmented and virtual reality experiences" },
  { name: "IoT", description: "Connected devices and the Internet of Things" },
  { name: "Quantum Computing", description: "Quantum algorithms and computing research" },

  // Career & business
  { name: "Tech Careers", description: "Career advice and growth for tech professionals" },
  { name: "Remote Work", description: "Working effectively in distributed teams" },
  { name: "Freelancing", description: "Freelance and independent contracting in tech" },
  { name: "Startups", description: "Building and scaling early-stage companies" },
  { name: "Entrepreneurship", description: "Founding and running technology businesses" },
  { name: "Product Management", description: "Product strategy, discovery, and delivery" },
  { name: "Project Management", description: "Planning and delivering technical projects" },
  { name: "Tech Leadership", description: "Engineering management and technical leadership" },
  { name: "Interview Preparation", description: "Technical interview prep and coding challenges" },
  { name: "Productivity Tools", description: "Tools and workflows for getting more done" },
  { name: "Tech News", description: "Breaking news and announcements from the tech industry" },
  { name: "Industry Trends", description: "Analysis of where technology is heading" },
] as const;

const run = async () => {
  await connectDB();

  let created = 0;
  let existing = 0;

  for (const category of defaultCategories) {
    const found = await InsightCategory.findOne({ name: category.name });
    if (found) {
      existing += 1;
      continue;
    }

    await InsightCategory.create({
      ...category,
      parent: null,
      isActive: true,
    });
    created += 1;
  }

  console.log(
    `Default insight categories ready: ${created} created, ${existing} already existed.`,
  );
  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error("Insight category seeding failed:", error);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
