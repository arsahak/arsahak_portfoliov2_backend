import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { Category } from "../models/category.model";

const defaultCategories = [
  {
    name: "Full Stack",
    description: "End-to-end web application projects",
    image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Frontend",
    description: "Frontend interfaces and web experiences",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Backend / API",
    description: "Backend services and API projects",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Dashboard",
    description: "Admin panels, dashboards, and internal tools",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "E-commerce",
    description: "Online stores and commerce solutions",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "AI & Automation",
    description: "AI-powered tools and automated workflows",
    image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "UI/UX Design",
    description: "User interface and experience design work",
    image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Mobile App",
    description: "Mobile application projects",
    image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Plugin",
    description: "Plugins and integrations for existing platforms",
    image: "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Extension",
    description: "Browser and application extension projects",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "SaaS Product",
    description: "Software-as-a-service products and platforms",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "AI Project",
    description: "Artificial intelligence and machine learning projects",
    image: "https://images.unsplash.com/photo-1531746790731-6c087fecd65a?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "AI & Machine Learning",
    description: "Machine learning models, intelligent systems, and data-driven projects",
    image: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=1200&q=80",
  },
] as const;

const run = async () => {
  await connectDB();

  let created = 0;
  let existing = 0;
  let imagesAdded = 0;

  for (const category of defaultCategories) {
    const found = await Category.findOne({ name: category.name });
    if (found) {
      existing += 1;
      if (!found.image) {
        found.image = category.image;
        await found.save();
        imagesAdded += 1;
      }
      continue;
    }

    await Category.create({
      ...category,
      parent: null,
      isActive: true,
    });
    created += 1;
  }

  console.log(
    `Default portfolio categories ready: ${created} created, ${existing} already existed, ${imagesAdded} missing images added.`,
  );
  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error("Category seeding failed:", error);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
