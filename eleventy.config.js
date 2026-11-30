import fs from "node:fs";
import path from "node:path";
import markdownIt from "markdown-it";
import * as yaml from "js-yaml";
import { EleventyHtmlBasePlugin } from "@11ty/eleventy";
import Image from "@11ty/eleventy-img";

const MAX_WIDTH = 900; // content column width in the design

export default function (eleventyConfig) {
  // YAML data files (editable in the CMS)
  eleventyConfig.addDataExtension("yml,yaml", (contents) => yaml.load(contents));

  // ---- files copied straight to the site
  eleventyConfig.addPassthroughCopy("uploads");
  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.addPassthroughCopy({ "static/robots.txt": "robots.txt" });
  eleventyConfig.addPassthroughCopy("CNAME");
  eleventyConfig.setServerPassthroughCopyBehavior("passthrough");

  // ---- Markdown: raw HTML allowed (map embed); images titled "left"/"right"
  //      become floated images (that is how the CMS stores alignment).
  const md = markdownIt({ html: true, linkify: true, typographer: false });
  const defaultImage = md.renderer.rules.image;
  md.renderer.rules.image = (tokens, idx, options, env, self) => {
    const t = tokens[idx];
    const title = t.attrGet("title");
    if (title === "left" || title === "right" || title === "thumb") {
      t.attrSet("class", title === "thumb" ? "thumb" : `align${title}`);
      t.attrs = t.attrs.filter(([k]) => k !== "title");
    }
    return defaultImage(tokens, idx, options, env, self);
  };
  eleventyConfig.setLibrary("md", md);

  // ---- main menu, built from page front matter
  eleventyConfig.addCollection("menu", (api) => {
    const pages = api.getFilteredByTag("pages").filter((p) => p.data.menu && p.data.menu !== "none");
    const groups = yaml.load(fs.readFileSync("_data/menu_groups.yml", "utf8"));
    const byOrder = (a, b) => (a.order - b.order) || a.label.localeCompare(b.label);
    const item = (p) => ({
      label: p.data.menu_title || p.data.title,
      url: p.url,
      order: p.data.menu_order ?? 100,
    });
    const items = [];
    for (const p of pages.filter((p) => p.data.menu === "main")) items.push({ ...item(p), children: [] });
    for (const g of groups) {
      const children = pages.filter((p) => p.data.menu === g.id).map(item).sort(byOrder);
      if (children.length) items.push({ label: g.label, url: null, order: g.order, children });
    }
    return items.sort(byOrder);
  });

  // ---- shrink big photos at build time (phone photos are often 5 MB+)
  eleventyConfig.addTransform("resize-images", async function (content) {
    if (!(this.page.outputPath || "").endsWith(".html")) return content;
    const re = /<img\b[^>]*?\bsrc="(\/uploads\/[^"]+)"[^>]*>/g;
    const jobs = [];
    for (const m of content.matchAll(re)) jobs.push(m);
    let out = content;
    for (const m of jobs) {
      const tag = m[0];
      const src = decodeURI(m[1]);
      const file = path.join(process.cwd(), src);
      if (!fs.existsSync(file) || !/\.(jpe?g|png|webp)$/i.test(file)) continue;
      let replacement = tag;
      try {
        const opts = {
          widths: [MAX_WIDTH, MAX_WIDTH * 2],
          formats: ["webp"],
          outputDir: "_site/img/",
          urlPath: "/img/",
          cacheOptions: { duration: "*", directory: ".cache" },
          sharpWebpOptions: { quality: 82 },
        };
        const probe = await Image(file, { ...opts, widths: ["auto"], dryRun: true });
        const orig = probe.webp[0];
        if (orig.width <= MAX_WIDTH) {
          // Small images (thumbnails etc.) are left at their own size.
          replacement = tag.replace(/<img\b/, `<img width="${orig.width}" height="${orig.height}" loading="lazy" decoding="async"`);
        } else {
          const best = (await Image(file, opts)).webp;
          const small = best.find((b) => b.width === MAX_WIDTH) || best[0];
          const big = best.find((b) => b.width === MAX_WIDTH * 2);
          const srcset = big ? ` srcset="${small.url} 1x, ${big.url} 2x"` : "";
          replacement = tag
            .replace(/\bsrc="[^"]+"/, `src="${small.url}"${srcset}`)
            .replace(/<img\b/, `<img width="${small.width}" height="${small.height}" loading="lazy" decoding="async"`);
        }
      } catch (e) {
        console.warn("image skipped:", src, e.message);
      }
      out = out.replace(tag, replacement);
    }
    return out;
  });

  // Must come after the image transform above: rewrites /links to include the
  // path prefix when the site is served from a sub-folder (e.g. a GitHub preview).
  eleventyConfig.addPlugin(EleventyHtmlBasePlugin);

  return {
    pathPrefix: process.env.PATH_PREFIX || "/",
    dir: { input: ".", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["md", "njk", "html"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
