/**
 * The short pieces of interface text the admin can reword: button labels and
 * form placeholders. This list is the single source: the defaults the site
 * uses, and the fields the admin's "Labels" tab shows. Overrides are stored as
 * a flat map on the site config; a missing or blank one falls back to here.
 *
 * Rows are [key, group, name shown in the admin, default text].
 */
const FIELDS = [
  ["nav.cta", "Navbar", "Contact button", "Let's talk"],
  ["nav.resume", "Navbar", "Resume button", "Resume"],
  ["hero.cta", "Hero", "Main button", "Hire me"],
  ["hero.copyEmail", "Hero", "Copy email button", "Copy email"],
  ["hero.copied", "Hero", "After copying", "Copied"],
  ["hero.resume", "Hero", "CV link", "View CV"],
  ["projects.visit", "Projects", "Live site button", "Visit site"],
  ["projects.code", "Projects", "Source code button", "Code"],
  ["projects.view", "Projects", "Open a project", "View project"],
  ["projects.more", "Projects", "GitHub link", "More on GitHub"],
  ["projects.activity", "Projects", "GitHub squares title", "GitHub activity"],
  ["contact.nameLabel", "Contact form", "Name label", "Name"],
  ["contact.namePlaceholder", "Contact form", "Name placeholder", "Your full name"],
  ["contact.emailLabel", "Contact form", "Email label", "Email"],
  ["contact.emailPlaceholder", "Contact form", "Email placeholder", "you@company.com"],
  ["contact.subjectLabel", "Contact form", "Subject label", "Subject"],
  ["contact.subjectPlaceholder", "Contact form", "Subject placeholder", "A mobile app, a web platform, a role…"],
  ["contact.messageLabel", "Contact form", "Message label", "Message"],
  ["contact.messagePlaceholder", "Contact form", "Message placeholder", "What are you building, and when do you need it?"],
  ["contact.submit", "Contact form", "Send button", "Send message"],
  ["contact.sending", "Contact form", "While sending", "Sending…"],
  ["contact.sentTitle", "Contact form", "After sending: title", "Message sent."],
  ["contact.sentBody", "Contact form", "After sending: text", "Thank you for writing. I will get back to you soon."],
  ["contact.sendAnother", "Contact form", "Send another button", "Send another"],
  ["footer.top", "Footer", "Back to top", "Back to top"],
] as const;

export type UiTextKey = (typeof FIELDS)[number][0];
export type UiText = Record<UiTextKey, string>;

export const UI_TEXT_FIELDS: ReadonlyArray<{
  key: UiTextKey;
  group: string;
  name: string;
  fallback: string;
}> = FIELDS.map(([key, group, name, fallback]) => ({ key, group, name, fallback }));

/** Defaults with the admin's non-blank overrides laid over them. */
export function resolveUiText(overrides?: Record<string, unknown> | null): UiText {
  const text = Object.fromEntries(FIELDS.map(([key, , , fallback]) => [key, fallback])) as UiText;
  for (const { key } of UI_TEXT_FIELDS) {
    const value = overrides?.[key];
    if (typeof value === "string" && value.trim()) text[key] = value;
  }
  return text;
}

/** The URL segment for a project page, made from its title. */
export function slugify(title: string): string {
  return (
    title
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "project"
  );
}

/** A zone Intl can format with, or the fallback. An unknown zone makes Intl throw. */
export function safeTimeZone(zone: string | null | undefined, fallback = "Africa/Cairo"): string {
  if (!zone) return fallback;
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone: zone });
    return zone;
  } catch {
    return fallback;
  }
}
