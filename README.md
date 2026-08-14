# Visiting Japan

Etiquette and phrases for first-time visitors to Japan, organised by the situation
you're actually standing in — airport, train platform, restaurant, taxi, onsen.

Each situation gives you three things:

- **Keep in mind** — the customs that a visitor plausibly gets wrong.
- **Phrases to use** — Japanese, romaji, English, with a tap-to-hear button.
- **What you'll hear** — the stock phrases staff will say *to you*, so they're not a surprise.

## Running it

It's a static site with no build step and no dependencies. Open `index.html`
directly in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

## Deploying to GitHub Pages

[.github/workflows/deploy.yml](.github/workflows/deploy.yml) publishes the site on
every push to `main`. It needs **Settings → Pages → Source: GitHub Actions** set
once on the repo — with the default "Deploy from a branch" the workflow fails.

Everything uses relative paths and hash-based routing, so it works from a project
subpath (`drvaughan.github.io/visiting_japan/`) without configuration.

The `.nojekyll` file stops GitHub running the content through Jekyll.

## Offline use

A service worker caches the whole app on first visit, so it keeps working on a
train with no signal — which is the point. It registers in secure contexts, which
covers both GitHub Pages and `http://localhost`, so you can test offline mode
locally. It will *not* register when opening `index.html` as a `file://` URL.
On a phone, use "Add to Home Screen" to get it as a standalone app.

To verify offline works: load the page, then in DevTools → Network tick
**Offline** and reload. It should come back fully.

## Editing the content

All content lives in [data/scenarios.js](data/scenarios.js) as one object. To add
a situation, append to `scenarios`:

```js
{
  "slug": "post-office",          // becomes the #/post-office URL
  "title": "Post office",
  "emoji": "📮",
  "tagline": "One line shown on the home card",
  "pinned": false,                // optional; pinned cards span the full width
  "etiquette":  [ { "title": "…", "body": "…" } ],
  "phrases":    [ { "ja": "…", "romaji": "…", "en": "…", "note": "optional" } ],
  "listen_for": [ { "ja": "…", "romaji": "…", "en": "…" } ]   // optional
}
```

Nothing else needs touching — cards, routing and search pick it up automatically.

If you edit the file list in `sw.js`, bump the `CACHE` version string so returning
visitors get the update.

## Files

```
index.html              shell
assets/app.js           routing, rendering, search, speech
assets/style.css        styling (light + dark)
data/scenarios.js       all content
sw.js                   offline cache
manifest.webmanifest    installable-app metadata
```

## A caveat

Rules, fares and payment systems change, and etiquette varies by region and by how
formal a place is. This is a primer to stop you feeling lost, not an authority —
check visa, customs, medication and tax-free details against official sources
before you fly. Nobody expects a visitor to get everything right; making an
obvious effort counts for more than precision.
