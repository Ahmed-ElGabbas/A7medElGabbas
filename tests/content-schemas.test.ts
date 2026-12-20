import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { parse } from "@/server/http";
import {
  certificateSchema,
  navItemSchema,
  projectSchema,
  sectionMetaSchema,
  siteConfigSchema,
  socialLinksSchema,
} from "@/server/schemas/content";

const problems = (schema: z.ZodType, value: unknown) => {
  try {
    parse(schema, value);
    return null;
  } catch (error) {
    return (error as { messages: string[] }).messages;
  }
};

describe("social links", () => {
  it("saves when profile links are blank, storing them as none", () => {
    const github = "https://github.com/someone";
    const blank = { linkedin: "", twitter: "  ", facebook: null };
    expect(parse(socialLinksSchema, { email: "a@b.co", phone: "", github, ...blank })).toEqual({
      email: "a@b.co",
      phone: "",
      github,
      linkedin: null,
      twitter: null,
      facebook: null,
    });
  });

  it.each(["not a link", "javascript:alert(1)", "mailto:a@b.co"])("still refuses %s", (github) => {
    expect(problems(socialLinksSchema, { github })).toEqual(["github must be a URL address"]);
  });
});

describe("section headings", () => {
  it("accepts one edited field, with or without the id the old API wanted", () => {
    expect(parse(sectionMetaSchema, { subtitle: "New note" })).toEqual({ subtitle: "New note" });
    expect(problems(sectionMetaSchema, { id: "about", title: "About" })).toBeNull();
  });

  it("refuses an empty title", () => {
    expect(problems(sectionMetaSchema, { title: "" })).toHaveLength(1);
  });
});

describe("other content", () => {
  it("refuses a certificate link that would run code", () => {
    const edit = certificateSchema.partial();
    expect(problems(edit, { credentialUrl: " JavaScript:alert(1)" })).not.toBeNull();
    expect(problems(edit, { credentialUrl: "https://icpc.global" })).toBeNull();
  });

  it("refuses to empty a required field in an edit", () => {
    expect(problems(projectSchema.partial(), { title: null })).toEqual(["title must be a string"]);
    expect(problems(projectSchema.partial(), { imageUrl: null })).toBeNull();
    expect(problems(projectSchema.partial(), { highlight: null })).toBeNull();
  });

  it("names the field in its messages", () => {
    expect(problems(projectSchema.partial(), { technologies: ["ok", 5] })).toEqual([
      "each value in technologies must be a string",
    ]);
    expect(problems(navItemSchema, { label: "Blog", href: "blog" })).toEqual([
      "href must be an anchor (#about) or a path (/about)",
    ]);
  });

  it("refuses a site address that would break every page", () => {
    const edit = siteConfigSchema.partial();
    expect(problems(edit, { url: "ahmed.example" })).toHaveLength(1);
    expect(problems(edit, { url: "https://ahmed.example" })).toBeNull();
    expect(problems(edit, { url: null })).toBeNull();
  });

  it("checks the time zone and the label overrides", () => {
    const edit = siteConfigSchema.partial();
    expect(problems(edit, { timeZone: "Africa/Cairo", uiText: { "hero.cv": "CV" } })).toBeNull();
    expect(problems(edit, { timeZone: "Mars/Base" })).toHaveLength(1);
    expect(problems(edit, { uiText: { "Bad key": "x" } })).toHaveLength(1);
    expect(problems(edit, { uiText: ["x"] })).toHaveLength(1);
  });
});
