# AI IftiStudios website

Landing page + master prompt blog for the AI IftiStudios YouTube channel (currently still named "Gracie does AI", @graciedoesai), built with Eleventy.
Planned hosting: free on Cloudflare Pages at https://aiiftistudios.pages.dev (a custom domain can be added later).
Started as a copy of the NumenAI Studio site; the two are separate projects with separate accounts.

## Run it on your computer
```
npm install
npm start          # site at http://localhost:8080
```

## Post a new master prompt
**Option A: Dashboard.** Open `/admin`, click **New Master Prompt Post**, fill the form, publish.
(To try the dashboard locally, run `npm run cms` in a second terminal, then open http://localhost:8080/admin.)

**Option B: Ask Claude.** "New post: [YouTube link] + [prompt]".

**Option C: By hand.** Copy any file in `src/blog/posts/`, rename it, and edit the top section:
- `youtubeId`: the part after `watch?v=`
- `category`: Cartoon, Kids, Documentary, Stickman…
- `prompt`: paste your master prompt (keep it indented)
- `tools`: tool names + links (affiliate links welcome)

## Auto-import from YouTube
`npm run sync` reads the channel's latest videos and pulls each video's master prompt into the website
(new videos become new posts; edited Docs update the prompt, Word and PDF files).

**Where the prompt comes from (no link needed in the description):**
1. Put a Google Doc in the master prompt folder (`promptsFolderId` in `src/_data/site.json`).
   The folder is shared "Anyone with the link → Viewer"; Docs inside inherit that.
2. Name the Doc the same as the YouTube title. Small differences are fine (capitals, emojis,
   "(1 Master Prompt)", a missing word). Write it before uploading, so the page is ready when the video goes public.
3. The first time a video matches a Doc, the pairing is saved in the post (`promptDocId`), so renaming
   the video or the Doc later doesn't break it.

If no folder Doc matches, the first Google Doc linked in the video description is used instead (the
"All my free master prompts" Doc, `allPromptsDocId` in site.json, is skipped). A post with no Doc found is never changed (older posts keep their current prompt until you add a Doc for them).
Shorts and videos with no Doc are skipped, and Docs with no matching video yet are listed as "waiting for a video".
Once the site is on GitHub, `.github/workflows/sync-youtube.yml` runs this every 15 minutes, or press
"Run workflow" on GitHub to run it now.

## Auto-written articles (Gemini, free)
New posts get an article written by Gemini from the video description and master prompt.
1. Create a free API key at https://aistudio.google.com (Get API key).
2. Local: copy `.env.example` to `.env` and paste the key after `GEMINI_API_KEY=`.
   GitHub: Settings → Secrets and variables → Actions → New secret named `GEMINI_API_KEY`.
3. `npm run articles -- --all` upgrades existing posts to AI articles.

Without a key (or if Gemini fails) the post uses your formatted YouTube description instead, and is
upgraded automatically on a later run. Articles you edit yourself are never replaced, and the
"Lock this article" switch in the dashboard blocks rewrites completely. Model: `articleWriter` in site.json.

## Settings
`src/_data/site.json`: site name, domain, YouTube link, email, and `adsenseClient` (paste your `ca-pub-…` ID once AdSense approves you).

## Hosting (Cloudflare Pages) — not set up yet
To go live, using AI IftiStudios' own accounts (not NumenAI's):
1. Create a GitHub repo `aiiftistudios-site` and push this folder. Then set `repo:` in `src/admin/config.yml`.
2. Cloudflare → Workers & Pages → connect the repo: build `npm run build`, output `_site`, variable `NODE_VERSION=22`.
3. Web3Forms: create a key for AI IftiStudios' email, put it in `web3formsKey` and the email in `email` (site.json).
4. Optional: GEMINI_API_KEY secret on GitHub for AI-written articles; Drive folder ID in `promptsFolderId`.
5. Optional: GitHub OAuth app for the `/admin` dashboard (callback `https://aiiftistudios.pages.dev/api/callback`),
   with `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` in Cloudflare.
