// Decap CMS preview templates: render each entry with the site's own markup and
// Tailwind classes, styled by the site CSS that index.html injects.
// These mirror src/pages/*.astro by hand. When a page's markup changes, update
// its template here too. Plain JS on purpose: Decap loads it as-is, no build step.
/* global CMS, h */

const eyebrowCls = "text-xs uppercase tracking-[0.3em] text-accent";
const h2Cls = "mt-3 max-w-xl text-balance font-heading text-3xl tracking-tight md:text-4xl";
const labelCls = "text-xs uppercase tracking-[0.2em] text-stone";
// Page-scoped prose styles (prose-legal / prose-service) are not in the shared
// Layout CSS, so markdown bodies get the same look via arbitrary variants.
const proseCls =
  "leading-relaxed text-stone [&_h2]:mt-10 [&_h2]:font-heading [&_h2]:text-xl [&_h2]:text-ink [&_h2:first-child]:mt-0 [&_p]:mt-3 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mt-2 [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4";

const data = (entry, key) => {
  const v = entry.getIn(["data", key]);
  return v && v.toJS ? v.toJS() : v;
};
const asset = (getAsset, path) => (path ? getAsset(path)?.toString() : undefined);
const paragraphs = (text) =>
  (text || "")
    .trim()
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map((p, i) => h("p", { key: i }, p.trim()));
// Plain markdown body without a CMS field (expertise): headings + paragraphs are enough here.
const simpleMarkdown = (text) =>
  (text || "")
    .trim()
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map((block, i) =>
      block.startsWith("## ") ? h("h2", { key: i }, block.slice(3)) : h("p", { key: i }, block.trim()),
    );
const note = (text) =>
  h("p", { className: "mt-6 border border-dashed border-hairline p-4 text-sm text-stone" }, text);

const Hero = ({ image, alt, gray, height, eyebrow, title, children }) =>
  h(
    "section",
    { className: `relative flex ${height} items-end overflow-hidden bg-ink` },
    image &&
      h("img", {
        src: image,
        alt: alt || "",
        className: `absolute inset-0 h-full w-full object-cover${gray ? " grayscale" : ""}`,
      }),
    h("div", { className: "absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-ink/40" }),
    h(
      "div",
      { className: "container-page relative z-10 pb-16 pt-40 text-paper" },
      eyebrow && h("p", { className: eyebrowCls }, eyebrow),
      title &&
        h(
          "h1",
          { className: "mt-4 max-w-3xl text-balance font-heading text-4xl font-semibold tracking-tight md:text-6xl" },
          title,
        ),
      children,
    ),
  );

const Gallery = ({ items, getAsset }) =>
  items && items.length
    ? h(
        "div",
        { className: "mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" },
        items.map((g, i) =>
          h(
            "div",
            { key: i, className: "overflow-hidden rounded-sm bg-mist" },
            h("img", { src: asset(getAsset, g.image), alt: g.alt || "", className: "h-full w-full object-cover" }),
          ),
        ),
      )
    : null;

const Cta = ({ heading, label }) =>
  h(
    "section",
    { className: "border-t border-hairline bg-accent py-16 md:py-20" },
    h(
      "div",
      { className: "container-page flex flex-col items-start justify-between gap-8 md:flex-row md:items-center" },
      h("h2", { className: "max-w-xl text-balance font-heading text-3xl tracking-tight text-ink md:text-4xl" }, heading),
      label &&
        h(
          "span",
          { className: "shrink-0 rounded-full bg-ink px-8 py-4 text-sm font-medium tracking-wide text-paper" },
          label,
        ),
    ),
  );

const TestimonialCard = ({ quote, name, role }) =>
  h(
    "figure",
    { className: "border border-hairline bg-paper p-8 md:p-10" },
    h("span", { className: "font-heading text-4xl text-accent", "aria-hidden": "true" }, "“"),
    h("blockquote", { className: "mt-2 text-balance font-heading text-xl leading-snug text-ink md:text-2xl" }, quote),
    h(
      "figcaption",
      { className: "mt-6 text-sm text-stone" },
      h("span", { className: "font-medium text-ink" }, name),
      role ? ` - ${role}` : null,
    ),
  );

const SectionHead = ({ eyebrow, heading }) =>
  h(
    "div",
    null,
    eyebrow && h("p", { className: eyebrowCls }, eyebrow),
    heading && h("h2", { className: h2Cls }, heading),
  );

// ---- Templates ----

const HomePreview = ({ entry, getAsset }) => {
  const d = (k) => data(entry, k);
  const button = (label, cls) =>
    label && h("span", { className: `rounded-full px-7 py-3 text-sm font-medium tracking-wide ${cls}` }, label);
  return h(
    "div",
    null,
    h(
      Hero,
      {
        image: asset(getAsset, d("heroImage")),
        alt: d("heroImageAlt"),
        gray: true,
        height: "h-[100svh] min-h-[600px]",
        eyebrow: d("heroEyebrow"),
      },
      h(
        "h1",
        { className: "mt-5 max-w-3xl text-balance font-heading text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl" },
        d("heroHeading"),
      ),
      d("heroSubheading") &&
        h("p", { className: "mt-6 max-w-lg text-balance text-base leading-relaxed text-paper/80 md:text-lg" }, d("heroSubheading")),
      h(
        "div",
        { className: "mt-9 flex flex-wrap gap-4" },
        button(d("heroCtaPrimaryLabel"), "bg-accent text-ink"),
        button(d("heroCtaSecondaryLabel"), "border border-paper/40 text-paper"),
      ),
    ),
    h(
      "section",
      { className: "container-page py-16 md:py-20" },
      h(SectionHead, { eyebrow: d("featuredEyebrow"), heading: d("featuredHeading") }),
      note("Featured projects appear here automatically (Projects with “Featured” on)."),
    ),
    h(
      "section",
      { className: "bg-mist py-16 md:py-20" },
      h(
        "div",
        { className: "container-page" },
        h(SectionHead, { eyebrow: d("expertiseEyebrow"), heading: d("expertiseHeading") }),
        note("Expertise cards appear here automatically."),
      ),
    ),
    (d("aboutHeading") || d("aboutBody")) &&
      h(
        "section",
        { className: "container-page grid gap-10 py-16 md:grid-cols-2 md:items-center md:py-20" },
        d("aboutImage") &&
          h(
            "div",
            { className: "aspect-[4/3] overflow-hidden bg-mist" },
            h("img", { src: asset(getAsset, d("aboutImage")), alt: d("aboutImageAlt") || "", className: "h-full w-full object-cover grayscale" }),
          ),
        h(
          "div",
          null,
          h(SectionHead, { eyebrow: d("aboutEyebrow"), heading: d("aboutHeading") }),
          d("aboutBody") && h("p", { className: "mt-5 max-w-lg text-balance leading-relaxed text-stone" }, d("aboutBody")),
        ),
      ),
    h(
      "section",
      { className: "border-t border-hairline py-16 md:py-20" },
      h(
        "div",
        { className: "container-page" },
        h(SectionHead, { eyebrow: d("testimonialsEyebrow"), heading: d("testimonialsHeading") }),
        note("Testimonials appear here automatically."),
      ),
    ),
    d("ctaHeading") && h(Cta, { heading: d("ctaHeading"), label: d("ctaButtonLabel") }),
  );
};

const ProjectPreview = ({ entry, getAsset }) => {
  const d = (k) => data(entry, k);
  const info = [
    ["Location", d("location")],
    ["Completion", d("year")],
    ["Area", d("area")],
    ["Services", (d("services") || []).join(", ")],
  ].filter(([, v]) => v);
  return h(
    "div",
    null,
    h(Hero, {
      image: asset(getAsset, d("heroImage")),
      alt: d("heroImageAlt"),
      height: "h-[85svh] min-h-[520px]",
      eyebrow: d("category"),
      title: d("title"),
    }),
    h(
      "section",
      { className: "container-page grid gap-10 border-b border-hairline py-14 sm:grid-cols-2 lg:grid-cols-4" },
      info.map(([label, value]) =>
        h("div", { key: label }, h("p", { className: labelCls }, label), h("p", { className: "mt-2 font-heading text-lg" }, value)),
      ),
    ),
    h(
      "section",
      { className: "container-page grid gap-10 py-16 md:grid-cols-3" },
      h("h2", { className: "font-heading text-2xl tracking-tight md:col-span-1" }, "Overview"),
      h("div", { className: "max-w-2xl space-y-5 leading-relaxed text-stone md:col-span-2" }, paragraphs(d("description"))),
    ),
    (d("gallery") || []).length > 0 &&
      h(
        "section",
        { className: "container-page py-16" },
        h("h2", { className: "font-heading text-2xl tracking-tight" }, "Gallery"),
        h(Gallery, { items: d("gallery"), getAsset }),
      ),
  );
};

const ExpertisePreview = ({ entry, getAsset }) => {
  const d = (k) => data(entry, k);
  return h(
    "div",
    null,
    h(
      "section",
      { className: "container-page pb-14 pt-36 md:pt-44" },
      h("p", { className: `mt-8 ${eyebrowCls}` }, "Expertise"),
      h("h1", { className: "mt-3 max-w-3xl text-balance font-heading text-4xl tracking-tight md:text-6xl" }, d("title")),
      h("p", { className: "mt-6 max-w-2xl text-balance text-lg leading-relaxed text-stone" }, d("detailIntro")),
    ),
    h(
      "section",
      { className: "container-page grid gap-10 pb-20 pt-6 md:grid-cols-[0.8fr_1.4fr] md:pb-28" },
      h(
        "div",
        { className: "border-t border-hairline pt-6" },
        d("image") &&
          h(
            "div",
            { className: "aspect-[4/3] overflow-hidden bg-mist" },
            h("img", { src: asset(getAsset, d("image")), alt: d("imageAlt") || "", className: "h-full w-full object-cover grayscale" }),
          ),
        h("p", { className: `mt-6 ${labelCls}` }, "How We Help"),
        h("p", { className: "mt-4 max-w-xs text-sm leading-relaxed text-stone" }, d("description")),
      ),
      h("div", { className: `max-w-2xl ${proseCls}` }, simpleMarkdown(d("body"))),
    ),
    (d("gallery") || []).length > 0 &&
      h(
        "section",
        { className: "container-page pb-20 md:pb-28" },
        h("h2", { className: "border-t border-hairline pt-6 font-heading text-2xl tracking-tight" }, "Gallery"),
        h(Gallery, { items: d("gallery"), getAsset }),
      ),
  );
};

const AboutPreview = ({ entry, getAsset }) => {
  const d = (k) => data(entry, k);
  const founders = d("founders") || [];
  const timeline = d("timeline") || [];
  const stats = d("stats") || [];
  return h(
    "div",
    null,
    h(Hero, {
      image: asset(getAsset, d("heroImage")),
      alt: d("heroImageAlt"),
      height: "h-[70svh] min-h-[480px]",
      eyebrow: d("eyebrow"),
      title: d("heading"),
    }),
    founders.length > 0 &&
      h(
        "section",
        { className: "py-16 md:py-20" },
        h(
          "div",
          { className: "container-page" },
          h(SectionHead, { eyebrow: "The Team", heading: "Founders" }),
          h(
            "div",
            { className: "mt-12 grid gap-10 sm:grid-cols-2 lg:max-w-3xl" },
            founders.map((f, i) =>
              h(
                "div",
                { key: i },
                h(
                  "div",
                  { className: "aspect-[3/4] overflow-hidden bg-mist" },
                  f.photo
                    ? h("img", { src: asset(getAsset, f.photo), alt: f.photoAlt || f.name, className: "h-full w-full object-cover grayscale" })
                    : h(
                        "div",
                        { className: "flex h-full w-full items-center justify-center" },
                        h("span", { className: "font-heading text-6xl text-stone/40" }, (f.name || "").charAt(0)),
                      ),
                ),
                h("h3", { className: "mt-4 font-heading text-lg tracking-tight" }, f.name),
                f.role && h("p", { className: "mt-0.5 text-xs uppercase tracking-[0.15em] text-accent" }, f.role),
                f.bio && h("p", { className: "mt-3 text-sm leading-relaxed text-stone" }, f.bio),
              ),
            ),
          ),
        ),
      ),
    (d("storyHeading") || d("storyBody")) &&
      h(
        "section",
        { className: "border-t border-hairline container-page grid gap-12 py-16 md:grid-cols-2 md:py-20" },
        h(SectionHead, { eyebrow: d("storyEyebrow"), heading: d("storyHeading") }),
        h("div", { className: "space-y-5 leading-relaxed text-stone" }, paragraphs(d("storyBody"))),
      ),
    (d("vision") || d("mission")) &&
      h(
        "section",
        { className: "border-y border-hairline bg-mist py-16 md:py-20" },
        h(
          "div",
          { className: "container-page grid gap-12 md:grid-cols-2" },
          [
            ["Vision", d("vision")],
            ["Mission", d("mission")],
          ]
            .filter(([, v]) => v)
            .map(([t, v]) =>
              h("div", { key: t }, h("h2", { className: "font-heading text-2xl tracking-tight" }, t), h("p", { className: "mt-4 max-w-md leading-relaxed text-stone" }, v)),
            ),
        ),
      ),
    stats.length > 0 &&
      h(
        "section",
        { className: "container-page py-16 md:py-20" },
        h(
          "div",
          { className: "grid gap-10 sm:grid-cols-2 lg:grid-cols-4" },
          stats.map((s, i) =>
            h(
              "div",
              { key: i, className: "text-center md:text-left" },
              h("p", { className: "font-heading text-4xl tracking-tight text-ink md:text-5xl" }, `${s.value ?? ""}${s.suffix || ""}`),
              h("p", { className: "mt-2 text-sm uppercase tracking-[0.15em] text-stone" }, s.label),
            ),
          ),
        ),
      ),
    timeline.length > 0 &&
      h(
        "section",
        { className: "border-t border-hairline bg-ink py-16 text-paper md:py-20" },
        h(
          "div",
          { className: "container-page" },
          h(SectionHead, { eyebrow: "Milestones", heading: "A brief timeline." }),
          h(
            "ol",
            { className: "mt-14 grid gap-10 border-t border-paper/15 pt-10 md:grid-cols-4 md:gap-6" },
            timeline.map((t, i) =>
              h(
                "li",
                { key: i },
                h("p", { className: "font-heading text-lg text-accent" }, t.year),
                h("p", { className: "mt-2 font-heading text-lg" }, t.title),
                h("p", { className: "mt-2 text-sm leading-relaxed text-paper/70" }, t.body),
              ),
            ),
          ),
        ),
      ),
  );
};

const TestimonialPreview = ({ entry }) =>
  h(
    "section",
    { className: "container-page py-16" },
    h("div", { className: "max-w-2xl" }, h(TestimonialCard, { quote: data(entry, "quote"), name: data(entry, "name"), role: data(entry, "role") })),
  );

const PagePreview = ({ entry, getAsset }) => {
  const d = (k) => data(entry, k);
  const partners = d("partners") || [];
  const header = d("heroImage")
    ? h(Hero, { image: asset(getAsset, d("heroImage")), alt: d("heroImageAlt"), gray: true, height: "h-[60svh] min-h-[420px]", eyebrow: d("eyebrow"), title: d("heading") })
    : h(
        "section",
        { className: "container-page pb-16 pt-36 md:pt-44" },
        d("eyebrow") && h("p", { className: eyebrowCls }, d("eyebrow")),
        h("h1", { className: "mt-3 max-w-2xl text-balance font-heading text-4xl tracking-tight md:text-6xl" }, d("heading")),
      );
  return h(
    "div",
    null,
    header,
    d("intro") &&
      h("section", { className: "container-page py-12" }, h("p", { className: "max-w-2xl leading-relaxed text-stone" }, d("intro"))),
    partners.length > 0 &&
      h(
        "section",
        { className: "container-page py-12" },
        h(
          "div",
          { className: "grid gap-10 sm:grid-cols-2 lg:grid-cols-3" },
          partners.map((p, i) =>
            h(
              "div",
              { key: i },
              h(
                "div",
                { className: "aspect-[3/4] overflow-hidden bg-mist" },
                p.photo && h("img", { src: asset(getAsset, p.photo), alt: p.photoAlt || p.name, className: "h-full w-full object-cover grayscale" }),
              ),
              h("h3", { className: "mt-4 font-heading text-lg tracking-tight" }, p.name),
              p.role && h("p", { className: "mt-0.5 text-xs uppercase tracking-[0.15em] text-accent" }, p.role),
              p.bio && h("p", { className: "mt-3 text-sm leading-relaxed text-stone" }, p.bio),
            ),
          ),
        ),
      ),
    (d("gallery") || []).length > 0 && h("section", { className: "container-page pb-20" }, h(Gallery, { items: d("gallery"), getAsset })),
  );
};

const LegalPreview = ({ entry, widgetFor }) =>
  h(
    "section",
    { className: "container-page max-w-3xl py-36 md:py-44" },
    h("p", { className: eyebrowCls }, "Legal"),
    h("h1", { className: "mt-3 font-heading text-4xl tracking-tight md:text-5xl" }, data(entry, "title")),
    h("p", { className: "mt-4 text-sm text-stone" }, `Last updated: ${data(entry, "lastUpdated") || ""}`),
    h("div", { className: `mt-12 max-w-none ${proseCls}` }, widgetFor("body")),
  );

CMS.registerPreviewTemplate("home", HomePreview);
CMS.registerPreviewTemplate("projects", ProjectPreview);
CMS.registerPreviewTemplate("expertise", ExpertisePreview);
CMS.registerPreviewTemplate("about", AboutPreview);
CMS.registerPreviewTemplate("testimonials", TestimonialPreview);
CMS.registerPreviewTemplate("pages", PagePreview);
CMS.registerPreviewTemplate("privacy-policy", LegalPreview);
