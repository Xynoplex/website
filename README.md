# Xynoplex website

Xynoplex helps people discover public knowledge bases built on [Xynos Logos](https://xynolog.com) and run them with [Xynoros](https://xynoros.com).

[Browse the knowledge base directory](https://github.com/Xynoplex/knowledge-bases) · [Suggest a collection](https://github.com/Xynoplex/knowledge-bases/issues/new)

## Where to contribute

Use this repository for the website’s design, navigation and code. Add or update collection listings in [Xynoplex/knowledge-bases](https://github.com/Xynoplex/knowledge-bases). Each collection’s own repository holds its sources, annotations and history.

## Preview and check

Clone with `--recurse-submodules`, or run `git submodule update --init`, then
open `index.html` directly or run `python3 -m http.server 8000` and visit
[localhost](http://localhost:8000). The directory is static. Search, dialogs,
copy buttons and theme switching run in the browser. Without JavaScript,
the two main collection links go directly to the repository and its quick start.

```sh
node --check site.js
python3 scripts/check.py
python3 scripts/check.py --directory ../knowledge-bases/README.md
```

The last command compares the site with a checkout of the directory. The
Website workflow runs this comparison against the public directory on pull
requests and pushes to main.

## Update the directory

After a listing lands in the directory, update its article in `index.html`.
For a new collection, copy the existing article, give it unique IDs and
update its headings, illustration, source links, counts and commands.
Keep the repository URL on the primary link and the setup guide on the
secondary link. Search uses the summary, source names and repository path.
Check that the links still resolve in the collection's own repository.

## Publish

With GitHub Actions selected as the Pages source, run the Website workflow
manually on main. It publishes the site and brand files pinned at `brand/`.

## Artwork and typography

The Xynoplex mark, palette, and Source Serif 4 and DM Sans web fonts live in
the [brand repository](https://github.com/Xynoplex/brand), pinned as a
submodule at `brand/`. The contour lines and Iowa scene are site-specific
artwork. The Iowa scene is an AI-generated illustration for this site,
separate from the collection's photographs.
