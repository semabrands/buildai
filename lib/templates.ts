import type { CanvasComponent, Page, Theme } from "@/types";

export interface AppTemplate {
  id: string;
  name: string;
  description: string;
  category: "Marketing" | "Dashboard" | "Form" | "Content" | "E-commerce";
  accentColor: string;
  data: {
    theme: Theme;
    pages: Page[];
  };
}

type LooseComponent = { id: string; type: string; x: number; y: number; w: number; h: number; props: Record<string, unknown> };

function page(components: LooseComponent[]): Page {
  return {
    id: "page-home",
    name: "Home",
    slug: "home",
    isHome: true,
    variables: [],
    components: components as unknown as CanvasComponent[],
  };
}

export const TEMPLATES: AppTemplate[] = [
  // ── 1. Landing Page ────────────────────────────────────────────────────────
  {
    id: "tpl-landing",
    name: "Landing Page",
    description: "Hero section, feature cards, and CTA for any product launch",
    category: "Marketing",
    accentColor: "#7C3AED",
    data: {
      theme: { primaryColor: "#7C3AED", secondaryColor: "#A78BFA", fontFamily: "Inter", borderRadius: 8, darkMode: false },
      pages: [page([
        { id: "n1",  type: "navbar",  x: 0, y: 0,  w: 12, h: 3,  props: { text: "MyStartup" } },
        { id: "h1",  type: "hero",    x: 0, y: 3,  w: 12, h: 8,  props: { text: "Build Something Amazing", label: "The fastest way to launch your idea to market" } },
        { id: "c1",  type: "card",   x: 0, y: 11, w: 4,  h: 5,  props: { text: "Fast & Reliable",    label: "Deploy in seconds with zero configuration." } },
        { id: "c2",  type: "card",   x: 4, y: 11, w: 4,  h: 5,  props: { text: "Secure by Default",  label: "Enterprise-grade security built in from day one." } },
        { id: "c3",  type: "card",   x: 8, y: 11, w: 4,  h: 5,  props: { text: "Scales Instantly",   label: "From zero to millions of users without worry." } },
        { id: "b1",  type: "button", x: 4, y: 17, w: 4,  h: 2,  props: { text: "Get Started Free", variant: "primary" } },
        { id: "dv1", type: "divider",x: 0, y: 20, w: 12, h: 1,  props: {} },
      ])],
    },
  },

  // ── 2. SaaS Dashboard ──────────────────────────────────────────────────────
  {
    id: "tpl-dashboard",
    name: "SaaS Dashboard",
    description: "Metrics overview with stat cards, a bar chart, and a data table",
    category: "Dashboard",
    accentColor: "#2563EB",
    data: {
      theme: { primaryColor: "#2563EB", secondaryColor: "#93C5FD", fontFamily: "Inter", borderRadius: 6, darkMode: false },
      pages: [page([
        { id: "n1",  type: "navbar", x: 0, y: 0,  w: 12, h: 3,  props: { text: "Dashboard" } },
        { id: "s1",  type: "card",  x: 0, y: 3,  w: 3,  h: 4,  props: { text: "1,234",  label: "Total Users" } },
        { id: "s2",  type: "card",  x: 3, y: 3,  w: 3,  h: 4,  props: { text: "$45.2K", label: "Revenue" } },
        { id: "s3",  type: "card",  x: 6, y: 3,  w: 3,  h: 4,  props: { text: "128",    label: "Orders" } },
        { id: "s4",  type: "card",  x: 9, y: 3,  w: 3,  h: 4,  props: { text: "+24%",   label: "Growth" } },
        { id: "ch1", type: "chart", x: 0, y: 7,  w: 8,  h: 8,  props: { chartType: "bar", chartData: [
          { label: "Jan", value: 40 }, { label: "Feb", value: 65 }, { label: "Mar", value: 55 },
          { label: "Apr", value: 80 }, { label: "May", value: 72 }, { label: "Jun", value: 90 },
        ]} },
        { id: "c4",  type: "card",  x: 8, y: 7,  w: 4,  h: 8,  props: { text: "Activity Feed", label: "Recent account changes appear here." } },
        { id: "t1",  type: "table", x: 0, y: 15, w: 12, h: 8,  props: {} },
      ])],
    },
  },

  // ── 3. Contact Form ────────────────────────────────────────────────────────
  {
    id: "tpl-contact",
    name: "Contact Form",
    description: "Minimal contact page with name, email, and message fields",
    category: "Form",
    accentColor: "#059669",
    data: {
      theme: { primaryColor: "#059669", secondaryColor: "#6EE7B7", fontFamily: "Inter", borderRadius: 10, darkMode: false },
      pages: [page([
        { id: "n1",  type: "navbar",  x: 0, y: 0,  w: 12, h: 3,  props: { text: "Contact Us" } },
        { id: "hd1", type: "heading", x: 2, y: 4,  w: 8,  h: 2,  props: { text: "Get in Touch", fontSize: "2.5rem" } },
        { id: "tx1", type: "text",    x: 2, y: 6,  w: 8,  h: 2,  props: { text: "Fill out the form below and we'll get back to you within 24 hours." } },
        { id: "f1",  type: "form",    x: 2, y: 8,  w: 8,  h: 12, props: { fields: [
          { id: "ff1", label: "Your Name",      type: "text",  placeholder: "John Doe",          required: true  },
          { id: "ff2", label: "Email Address",  type: "email", placeholder: "john@example.com",  required: true  },
          { id: "ff3", label: "Subject",        type: "text",  placeholder: "How can we help?",  required: false },
          { id: "ff4", label: "Message",        type: "text",  placeholder: "Tell us more...",   required: true  },
        ]} },
        { id: "dv1", type: "divider", x: 0, y: 21, w: 12, h: 1,  props: {} },
      ])],
    },
  },

  // ── 4. Blog Article ────────────────────────────────────────────────────────
  {
    id: "tpl-blog",
    name: "Blog Article",
    description: "Longform article layout with cover image and related posts",
    category: "Content",
    accentColor: "#D97706",
    data: {
      theme: { primaryColor: "#D97706", secondaryColor: "#FDE68A", fontFamily: "Georgia, serif", borderRadius: 4, darkMode: false },
      pages: [page([
        { id: "n1",  type: "navbar",  x: 0, y: 0,  w: 12, h: 3,  props: { text: "The Blog" } },
        { id: "hd1", type: "heading", x: 1, y: 3,  w: 10, h: 3,  props: { text: "How to Build a Product Users Love", fontSize: "2.25rem" } },
        { id: "tx1", type: "text",    x: 1, y: 6,  w: 10, h: 2,  props: { text: "By Jane Smith · May 30, 2025 · 8 min read", fontSize: "0.875rem" } },
        { id: "im1", type: "image",   x: 1, y: 8,  w: 10, h: 8,  props: { src: "", alt: "Blog cover image" } },
        { id: "tx2", type: "text",    x: 1, y: 16, w: 10, h: 4,  props: { text: "Great products don't happen by accident. They are the result of relentless focus on user needs, constant iteration, and a willingness to throw away what doesn't work." } },
        { id: "dv1", type: "divider", x: 1, y: 20, w: 10, h: 1,  props: {} },
        { id: "hd2", type: "heading", x: 1, y: 21, w: 10, h: 2,  props: { text: "More Articles", fontSize: "1.5rem" } },
        { id: "c1",  type: "card",   x: 0, y: 23, w: 4,  h: 5,  props: { text: "Design Systems 101",     label: "Build a consistent design system from scratch." } },
        { id: "c2",  type: "card",   x: 4, y: 23, w: 4,  h: 5,  props: { text: "The Art of User Research", label: "Learn what your users really need." } },
        { id: "c3",  type: "card",   x: 8, y: 23, w: 4,  h: 5,  props: { text: "Shipping Fast",           label: "Speed of iteration beats perfection." } },
      ])],
    },
  },

  // ── 5. Admin Panel ─────────────────────────────────────────────────────────
  {
    id: "tpl-admin",
    name: "Admin Panel",
    description: "User management table with stat cards and action buttons",
    category: "Dashboard",
    accentColor: "#4F46E5",
    data: {
      theme: { primaryColor: "#4F46E5", secondaryColor: "#818CF8", fontFamily: "Inter", borderRadius: 6, darkMode: false },
      pages: [page([
        { id: "n1",  type: "navbar",  x: 0,  y: 0,  w: 12, h: 3,  props: { text: "Admin Panel" } },
        { id: "hd1", type: "heading", x: 0,  y: 3,  w: 7,  h: 2,  props: { text: "Users", fontSize: "1.5rem" } },
        { id: "b1",  type: "button", x: 10, y: 3,  w: 2,  h: 2,  props: { text: "+ Add User", variant: "primary", size: "sm" } },
        { id: "s1",  type: "card",   x: 0,  y: 5,  w: 3,  h: 4,  props: { text: "3,842", label: "Total Users" } },
        { id: "s2",  type: "card",   x: 3,  y: 5,  w: 3,  h: 4,  props: { text: "312",   label: "Active Now"  } },
        { id: "s3",  type: "card",   x: 6,  y: 5,  w: 3,  h: 4,  props: { text: "98.2%", label: "Uptime"      } },
        { id: "s4",  type: "card",   x: 9,  y: 5,  w: 3,  h: 4,  props: { text: "14",    label: "Pending"     } },
        { id: "t1",  type: "table",  x: 0,  y: 9,  w: 12, h: 12, props: {} },
      ])],
    },
  },

  // ── 6. Product Store ───────────────────────────────────────────────────────
  {
    id: "tpl-store",
    name: "Product Store",
    description: "E-commerce layout with hero banner, product grid, and CTA",
    category: "E-commerce",
    accentColor: "#DC2626",
    data: {
      theme: { primaryColor: "#DC2626", secondaryColor: "#FCA5A5", fontFamily: "Inter", borderRadius: 8, darkMode: false },
      pages: [page([
        { id: "n1",  type: "navbar",  x: 0, y: 0,  w: 12, h: 3,  props: { text: "ShopCo" } },
        { id: "h1",  type: "hero",    x: 0, y: 3,  w: 12, h: 7,  props: { text: "Summer Collection 2025", label: "Up to 50% off — limited time only" } },
        { id: "hd1", type: "heading", x: 0, y: 10, w: 12, h: 2,  props: { text: "Featured Products", fontSize: "1.75rem" } },
        { id: "c1",  type: "card",   x: 0, y: 12, w: 4,  h: 7,  props: { text: "Classic Tee — $29",   label: "Comfortable everyday cotton t-shirt in 8 colors." } },
        { id: "c2",  type: "card",   x: 4, y: 12, w: 4,  h: 7,  props: { text: "Slim Chino — $79",    label: "Modern slim fit chino pants for any occasion." } },
        { id: "c3",  type: "card",   x: 8, y: 12, w: 4,  h: 7,  props: { text: "Leather Belt — $49",  label: "Full-grain leather belt, handcrafted in Italy." } },
        { id: "b1",  type: "button", x: 4, y: 20, w: 4,  h: 2,  props: { text: "View All Products", variant: "primary" } },
        { id: "dv1", type: "divider",x: 0, y: 23, w: 12, h: 1,  props: {} },
      ])],
    },
  },
];

export const CATEGORIES = ["All", "Marketing", "Dashboard", "Form", "Content", "E-commerce"] as const;
export type Category = (typeof CATEGORIES)[number];
