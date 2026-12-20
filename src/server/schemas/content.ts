import { z } from "zod";
import { isDrivePage, toDirectImageUrl } from "@/config/images";
import { RESUME_SECTIONS } from "@/lib/resume";

/** Required text. */
const text = (max: number) => z.string().trim().min(1).max(max);
/** Text that may be left out or cleared. */
const note = (max: number) => z.string().trim().max(max).nullish();
const list = (max: number, count: number) => z.array(z.string().max(max)).max(count);

const oneOf = <const T extends string>(field: string, keys: readonly T[]) =>
  z.enum(keys, `${field} must be one of: ${keys.join(", ")}`);

/** An https address, or a path on this site. */
const MEDIA_REF = /^(https:\/\/[^\s]+|\/[A-Za-z0-9\-_.~!$&'()*+,;=:@%/?#[\]]*)$/;
const mediaRef = (field: string) =>
  z
    .string()
    .trim()
    .max(2048)
    .regex(MEDIA_REF, `${field} must be an https URL or a root-relative path`)
    .nullish();

/** A web address. As before, it may be typed without "https://". */
function isWebAddress(value: string): boolean {
  if (/[\s<>]/.test(value)) return false;
  const address = /^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`;
  if (!URL.canParse(address)) return false;
  const { protocol, username } = new URL(address);
  return ["http:", "https:", "ftp:"].includes(protocol) && !username;
}

/* ------------------------------ site config ------------------------------ */

const isTimeZone = (value: string) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
};

const labels = z.record(z.string().regex(/^[a-z][A-Za-z0-9.]{0,63}$/), z.string().max(300));

const line = (max: number) => z.string().max(max).nullish();

/** A picture's address. Drive share links become direct ones, and blank is none. */
const imageLink = (field: string) =>
  z
    .string()
    .max(500)
    .transform((value) => toDirectImageUrl(value) || null)
    .refine(
      (value) => !value || (MEDIA_REF.test(value) && !value.startsWith("//") && !isDrivePage(value)),
      `${field} must be a link to an image file: a Google Drive file link, an https URL or a root-relative path`,
    )
    .nullish();

export const siteConfigSchema = z.strictObject({
  name: z.string().min(1).max(120),
  firstName: line(120),
  lastName: line(120),
  title: z.string().min(1).max(200),
  metaDescription: z.string().min(1).max(500),
  // Every page builds its links from this one, so an incomplete address would
  // take the whole site down, the admin included.
  url: z
    .string()
    .max(500)
    .refine(
      (value) => /^https?:\/\//i.test(value) && isWebAddress(value),
      "url must be a URL address starting with https://",
    )
    .nullish(),
  headline: line(400),
  photoUrl: imageLink("photoUrl"),
  iconUrl: imageLink("iconUrl"),
  resumeUrl: line(500),
  location: line(200),
  status: line(120),
  statusSubtext: line(160),
  roles: z.array(z.string().max(120)).optional(),
  defaultTheme: z.enum(["light", "dark"]).optional(),
  timeZone: z.string().refine(isTimeZone, "timeZone must be a valid IANA time-zone").optional(),
  uiText: z
    .custom<Record<string, string>>(
      (value) =>
        labels.safeParse(value).success && Object.keys(value as object).length <= 80,
      "uiText must be a flat object of up to 80 labels, each at most 300 characters",
    )
    .optional(),
});

/** A profile link. Left blank it is stored as "none" instead of being refused. */
const profileLink = (field: string) =>
  z
    .string()
    .trim()
    .max(500)
    .refine((value) => !value || isWebAddress(value), `${field} must be a URL address`)
    .transform((value) => value || null)
    .nullish();

export const socialLinksSchema = z.strictObject({
  email: line(254),
  phone: line(40),
  github: profileLink("github"),
  linkedin: profileLink("linkedin"),
  twitter: profileLink("twitter"),
  facebook: profileLink("facebook"),
});

/**
 * Only the fields that changed need to be sent. The section comes from the
 * address; an `id` in the body, which the old API insisted on, is ignored.
 */
export const sectionMetaSchema = z.strictObject({
  id: z.unknown().optional(),
  index: line(8),
  label: line(64),
  title: z.string().min(1).max(160).optional(),
  subtitle: line(400),
  order: z.int().optional(),
});

export const navItemSchema = z.strictObject({
  label: z.string().min(1).max(64),
  href: z
    .string()
    .min(2)
    .max(200)
    .regex(/^(#|\/)[A-Za-z0-9\-_/#?=&.]*$/, "href must be an anchor (#about) or a path (/about)"),
});

/* ----------------------------- hero and about ---------------------------- */

export const statSchema = z.strictObject({ value: text(32), label: text(64) });

export const aboutSchema = z.strictObject({
  sectionSubtitle: note(200),
  narrativeTitle: note(200),
  paragraphs: list(1200, 20).optional(),
  highlights: list(200, 20).optional(),
  academicFocusTitle: note(200),
  academicFocusDescription: note(1200),
});

export const quickFactSchema = z.strictObject({
  label: text(64),
  value: text(120),
  detail: note(200),
  icon: oneOf("icon", [
    "graduation",
    "location",
    "sparkles",
    "terminal",
    "code",
    "briefcase",
    "award",
    "user",
    "globe",
    "heart",
  ]).nullish(),
});

/* --------------------------------- skills -------------------------------- */

export const skillCategorySchema = z.strictObject({
  title: text(64),
  icon: oneOf("icon", [
    "code",
    "layout",
    "smartphone",
    "server",
    "database",
    "wrench",
    "palette",
    "cloud",
    "brain",
    "terminal",
  ]).nullish(),
});

export const skillSchema = z.strictObject({ name: text(64) });

export const spotlightSchema = z.strictObject({
  summary: note(400),
  patterns: list(80, 12).optional(),
  primaryProject: note(120),
});

export const quoteSchema = z.strictObject({
  quote: z.string().trim().max(600).optional(),
  author: note(80),
});

export const tickerSkillSchema = z.strictObject({ label: text(48) });

/* ------------------------------- experience ------------------------------ */

export const experienceSchema = z.strictObject({
  role: text(120),
  company: text(120),
  period: text(64),
  description: text(1200),
  technologies: list(48, 30).optional(),
});

export const educationSchema = z.strictObject({
  degree: text(160),
  institution: text(160),
  period: text(64),
  description: note(1200),
  gpa: note(64),
  courses: list(80, 30).optional(),
});

export const futureGoalsSchema = z.strictObject({
  title: z.string().trim().max(120).optional(),
  description: note(600),
  items: list(160, 12).optional(),
});

/* ------------------------- projects, certificates ------------------------ */

export const projectSchema = z.strictObject({
  title: text(200),
  description: text(2000),
  highlight: note(120),
  technologies: list(64, 40).optional(),
  category: text(64),
  featured: z.boolean().optional(),
  status: z.enum(["DEPLOYED", "COMPLETED", "IN_PROGRESS"]).optional(),
  imageUrl: mediaRef("imageUrl"),
  githubUrl: mediaRef("githubUrl"),
  demoUrl: mediaRef("demoUrl"),
  // Not trimmed: the write-up's line breaks carry meaning.
  body: z.string().max(20_000).nullish(),
  gallery: z
    .array(
      z
        .string()
        .max(2048)
        .regex(MEDIA_REF, "each gallery entry must be an https URL or a root-relative path"),
    )
    .max(12)
    .optional(),
});

export const certificateSchema = z.strictObject({
  title: text(200),
  issuer: text(160),
  issueDate: text(40),
  credentialId: text(120),
  credentialUrl: z
    .string()
    .trim()
    .max(2048)
    // It becomes a link on the public page, so it must not be able to run code.
    .refine((value) => !/^(javascript|data|vbscript):/i.test(value), "credentialUrl must be a web address")
    .nullish(),
  category: z.enum(["MOBILE_FLUTTER", "WEB_FRONTEND", "BACKEND_APIS", "ALGORITHMS_AI"]),
  skills: list(64, 40).optional(),
  badgeText: text(64),
  description: text(2000),
  featured: z.boolean().optional(),
  previewImageUrl: mediaRef("previewImageUrl"),
  fileUrl: mediaRef("fileUrl"),
});

export const certificateStatSchema = z.strictObject({
  value: text(24),
  label: text(80),
  desc: note(120),
});

export const issuingOrganizationSchema = z.strictObject({ name: text(120) });

/* -------------------------------- resume -------------------------------- */

/** Accepted and dropped, so a form that sends a whole row back still saves. */
const ignored = z.unknown().optional().transform(() => undefined);
/** Optional text; blank is stored as "none". */
const optionalText = (max: number) =>
  z.string().trim().max(max).transform((value) => value || null).nullish();
/** Optional web address or path on this site; blank is "none". */
const optionalLink = (field: string) =>
  z
    .string()
    .trim()
    .max(500)
    .refine(
      (value) => !value || (MEDIA_REF.test(value) && !value.startsWith("//")) || isWebAddress(value),
      `${field} must be a URL address`,
    )
    .transform((value) => value || null)
    .nullish();
/** Lines of text; empty lines are dropped. */
const lines = (max: number, count: number) =>
  z
    .array(z.string().max(max))
    .max(count)
    .transform((values) => values.map((value) => value.trim()).filter(Boolean))
    .optional();

const resumeSectionSetting = z.strictObject({
  title: z.string().trim().max(80).optional(),
  enabled: z.boolean().optional(),
});

export const resumeProfileSchema = z.strictObject({
  id: ignored,
  updatedAt: ignored,
  name: optionalText(120),
  headline: optionalText(200),
  summary: optionalText(2000),
  email: z
    .string()
    .trim()
    .max(254)
    .refine((value) => !value || z.email().safeParse(value).success, "email must be an email address")
    .transform((value) => value || null)
    .nullish(),
  phone: optionalText(40),
  location: optionalText(120),
  website: optionalLink("website"),
  github: optionalLink("github"),
  linkedin: optionalLink("linkedin"),
  showEmail: z.boolean().optional(),
  showPhone: z.boolean().optional(),
  showLocation: z.boolean().optional(),
  showWebsite: z.boolean().optional(),
  showGithub: z.boolean().optional(),
  showLinkedin: z.boolean().optional(),
  sections: z.partialRecord(z.enum(RESUME_SECTIONS), resumeSectionSetting).optional(),
  pdfUrl: optionalLink("pdfUrl"),
  usePdf: z.boolean().optional(),
});

/** One entry. Only the title is required; the section comes from the address. */
export const resumeItemSchema = z.strictObject({
  id: ignored,
  section: ignored,
  order: ignored,
  updatedAt: ignored,
  title: text(200),
  subtitle: optionalText(200),
  location: optionalText(120),
  period: optionalText(60),
  detail: optionalText(300),
  link: optionalLink("link"),
  tags: lines(60, 60),
  bullets: lines(600, 20),
  visible: z.boolean().optional(),
});
