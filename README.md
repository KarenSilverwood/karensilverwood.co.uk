# karensilverwood.co.uk

Website for Karen Silverwood, naturopath and herbalist. A static site built with
[Eleventy](https://www.11ty.dev/), published on GitHub Pages, and edited through
[Pages CMS](https://pagescms.org) so no HTML or Git knowledge is needed.

## For Karen: editing the site

1. Go to **https://app.pagescms.org** and sign in with GitHub.
2. Choose this repository.
3. **Pages** lists every page. Click one to edit it, or **Add a new page**.
   - *Where in the menu?* picks the menu heading it appears under.
   - Type in **Page content** like a normal word processor. Use the picture button to add photos.
   - Click **Save**. The live site updates in a minute or two.
4. **Photos** and **PDFs and documents** (left-hand menu) upload and manage files.
5. To show a list of PDFs (newsletters, information sheets), use **PDF downloads** at the bottom of a page.
6. To remove a page from the site without deleting it, tick **Hide this page**.

Photos: don't worry about size. The site shrinks big phone photos automatically.

## For developers

```bash
npm install
npm start        # http://localhost:8080, live reload
npm run build    # output in _site/
```

| Path | What it is |
| --- | --- |
| `content/pages/*.md` | One Markdown file per page. Front matter: `title`, `menu`, `menu_order`, `menu_title`, `draft`, `hero`, `downloads`, `url_path`. |
| `_data/site.yml` | Site name, tagline, footer. |
| `_data/menu_groups.yml` | The dropdown menu headings and their order. |
| `_includes/layouts/` | Page templates. |
| `assets/css/style.css` | All styling. Fonts are self-hosted in `assets/fonts/`. |
| `uploads/` | Photos and PDFs (the old WordPress uploads folder, same year/month layout). |
| `.pages.yml` | Pages CMS configuration. |
| `.github/workflows/pages.yml` | Builds and deploys on every push to `main`. |

* Migrated pages keep their old WordPress URL through `url_path`. New pages get
  `/<file-name>/`. Draft pages are not built.
* In Markdown, an image titled `"left"` or `"right"` floats; `"thumb"` shows a 100px square.
  The CMS stores picture alignment this way.
* Images wider than 900px are converted to WebP at build time (`eleventy.config.js`).
* Adding a new dropdown: add it to `_data/menu_groups.yml` **and** to the `menu`
  select in `.pages.yml`.

### Hosting

1. Repo **Settings → Pages → Source: GitHub Actions**.
2. Custom domain `karensilverwood.co.uk` is set by the `CNAME` file.
3. DNS: point the domain at GitHub Pages (see GitHub's docs) once you are happy with the preview.
