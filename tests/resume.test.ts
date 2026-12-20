import { describe, expect, it } from "vitest";
import { parse } from "@/server/http";
import { resumeItemSchema, resumeProfileSchema } from "@/server/schemas/content";
import { resumeFromPortfolio, sectionSetting } from "@/lib/resume";

const ok = <T>(schema: Parameters<typeof parse>[0], body: unknown) => parse(schema, body) as T;
const fails = (schema: Parameters<typeof parse>[0], body: unknown) => {
  try {
    parse(schema, body);
  } catch (error) {
    return (error as { message: string | string[] }).message;
  }
  throw new Error("expected the body to be refused");
};

describe("resume item", () => {
  it("needs only a title, and stores blank optional fields as none", () => {
    const item = ok<Record<string, unknown>>(resumeItemSchema, {
      title: "  Teaching Assistant ",
      subtitle: "",
      location: "   ",
      period: "",
      link: "",
      tags: [" React ", ""],
      bullets: ["First", "", "  "],
    });
    expect(item).toMatchObject({
      title: "Teaching Assistant",
      subtitle: null,
      location: null,
      period: null,
      link: null,
      tags: ["React"],
      bullets: ["First"],
    });
  });

  it("ignores the row fields an edit form sends back", () => {
    const item = ok<Record<string, unknown>>(resumeItemSchema, {
      id: "abc",
      section: "projects",
      order: 3,
      updatedAt: "2026-01-01",
      title: "X",
    });
    expect(item.id).toBeUndefined();
    expect(item.section).toBeUndefined();
    expect(item.order).toBeUndefined();
  });

  it("refuses a missing title, a bad link and unknown fields with clear messages", () => {
    // A bare host is fine, as in every link field: the page adds https://.
    expect(ok<Record<string, unknown>>(resumeItemSchema, { title: "X", link: "github.com/me" }).link).toBe("github.com/me");
    expect(String(fails(resumeItemSchema, { title: " " }))).toMatch(/title/);
    expect(String(fails(resumeItemSchema, { title: "X", link: "not a link" }))).toMatch(/link must be a URL/);
    expect(String(fails(resumeItemSchema, { title: "X", colour: "red" }))).toMatch(/colour/);
  });
});

describe("resume profile", () => {
  it("accepts an empty body and blank contact details", () => {
    expect(ok(resumeProfileSchema, {})).toEqual({});
    expect(ok(resumeProfileSchema, { email: "", phone: "", website: "" })).toEqual({
      email: null,
      phone: null,
      website: null,
    });
  });

  it("refuses a bad email and an unknown section", () => {
    expect(String(fails(resumeProfileSchema, { email: "nope" }))).toMatch(/email/);
    fails(resumeProfileSchema, { sections: { hobbies: { enabled: false } } });
  });

  it("names sections by their default title until renamed", () => {
    expect(sectionSetting({}, "community")).toEqual({ title: "Community & Leadership", enabled: true });
    expect(sectionSetting({ experience: { title: " ", enabled: false } }, "experience")).toEqual({
      title: "Experience",
      enabled: false,
    });
  });
});

describe("import from portfolio", () => {
  const { profile, items } = resumeFromPortfolio({
    site: { name: "A", headline: "Developer", url: "https://a.dev", location: "Cairo", resumeUrl: "/cv.pdf" },
    links: { email: "a@a.dev", phone: "+20 1", github: "https://github.com/a" },
    about: { paragraphs: ["Hello there.", "More."] },
    education: [{ degree: "B.Sc.", institution: "HNU", period: "2024 — 2028", courses: ["Algorithms", "OOP"] }],
    skillCategories: [{ title: "Languages", skills: [{ name: "Go" }, "SQL"] }],
    experiences: [{ role: "Dev", company: "Acme", period: "2024", description: "Built things. Shipped them.", technologies: ["Go"] }],
    projects: [{ title: "Site", description: "A site.", technologies: ["Next.js"], githubUrl: "https://github.com/a/site" }],
    certificates: [{ title: "Cert", issuer: "Coursera", issueDate: "2025" }],
  });

  it("maps every portfolio section and keeps phone and location private", () => {
    expect(profile).toMatchObject({ headline: "Developer", summary: "Hello there.", showPhone: false, showLocation: false, pdfUrl: "/cv.pdf", usePdf: false });
    expect(items.map((item) => item.section)).toEqual(["education", "skills", "experience", "projects", "certifications"]);
    expect(items.find((item) => item.section === "skills")?.tags).toEqual(["Go", "SQL"]);
    expect(items.find((item) => item.section === "experience")?.bullets).toEqual(["Built things.", "Shipped them."]);
    expect(items.find((item) => item.section === "education")?.bullets).toContain("Coursework: Algorithms, OOP");
    expect(items.find((item) => item.section === "projects")?.link).toBe("https://github.com/a/site");
  });
});
