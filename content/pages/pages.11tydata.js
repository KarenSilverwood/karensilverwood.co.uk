// Every file in this folder is a page on the site.
// URL: migrated pages keep their old WordPress URL (url_path); new pages
// get /<file-name>/ . Draft pages are not published at all.
export default {
  layout: "layouts/page.njk",
  tags: "pages",
  eleventyComputed: {
    permalink: (data) => (data.draft ? false : data.url_path || `/${data.page.fileSlug}/`),
    eleventyExcludeFromCollections: (data) => !!data.draft,
  },
};
