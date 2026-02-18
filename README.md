
# StoryForge

AI-powered visual storyboarding tool for filmmakers.

## What It Does
- **Idea Generator**: Swipe-based interface to discover story concepts.
- **AI Storyboards**: Generate full scenes with specific director styles (e.g., Wes Anderson, Christopher Nolan).
- **Custom Directors**: Add your own directors and have the AI learn their style.
- **Export Options**: Download storyboards as JSON or styled PDF.
- **Offline Support**: Includes fallback data for major directors if APIs are unreachable.

## Tech Stack
- **Frontend**: React, TypeScript, Vite, TailwindCSS
- **AI**: OpenAI (Text/Structure), Pollinations (Image Generation)
- **State**: LocalStorage for persistence

## Figma Integration
For designers working on this project:
- See `figma_context.md` in the root (or `brain/` folder) for design tokens, component structures, and color variables.
- The project uses a dark-mode first design system (`#0c0c14` background).

## Local Development

1. Install dependencies:
```bash
npm install
```

2. Run the app:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```
