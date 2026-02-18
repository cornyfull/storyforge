# Corn's World Builder (Web)

AI-powered visual storyboarding for filmmakers.

## What It Does

- Generate story ideas by genre and director style
- Turn ideas into full multi-panel storyboards
- Suggest next panels with mode-based AI guidance
- Generate image prompt packs (Midjourney / Niji / NanoBanana)
- Save storyboards and ideas locally in the browser

## Local Development

1. Install dependencies:

```bash
npm install
```

2. Run the app:

```bash
npm run dev
```

3. Build production assets:

```bash
npm run build
```

4. Preview production build:

```bash
npm run preview
```

## Web Deployment Notes

This app now uses browser routing (`createBrowserRouter`).

- Vercel rewrite fallback is configured in `vercel.json`.
- Netlify SPA fallback is already included in `public/_redirects`:

```text
/* /index.html 200
```

## AI Providers

- Text generation: Puter AI SDK (loaded in browser)
- Image generation: Pollinations URL-based generation

## Attribution

See `ATTRIBUTIONS.md`.
