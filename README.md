# Open Questions

A static two-author journal. Requires Python 3.9 or newer.

From this folder, run `python3 build.py` and open `dist/index.html` in your browser. Repeat after edits. Alternatively run `python3 build.py --serve` and refresh http://127.0.0.1:8000 after saving. Ctrl+C stops the preview.

## Publish a post locally

Copy an example in posts/ and name it YYYY-MM-DD-short-title.md using lowercase letters, digits and hyphens. The newest filename appears first. Prefix the filename with _ to hide a draft from the build. Drafts are still visible to anyone with repository access.

Use this format, with the byline directly below the title.

```md
# Your title
Your name or both names

Opening paragraph with **bold**, *italics* and a [source](https://example.org).

## A question

- First thought
- Second thought
```

Separate paragraphs, headings and lists with blank lines. The example shows the supported Markdown subset. Delete or replace the sample posts before publishing.

## Customize and share

- Edit about.md for your introduction and NAME and INTRO in build.py for the homepage.
- Adjust colors and layout in assets/style.css and the animation in assets/landscape.js.
- Commit the source files. The build regenerates dist/ and removes obsolete HTML there.
- For static hosting use build command `python3 build.py` and publish directory `dist`. Share the Git repository with Aditya once you have a remote.

## About page

Edit the shared introduction in `about.md`. Each profile has its own file in `authors/`. Put the name on the first line after `# ` and the bio below it.

Add 600 × 400 pictures as `assets/shubham.jpg` and `assets/aditya.jpg`. JPEG, PNG and WebP also work with the corresponding lowercase extension. Use one picture per author. The site automatically replaces the illustrations with your pictures on the next build.
