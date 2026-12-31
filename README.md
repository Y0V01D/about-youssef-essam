# Youssef Essam, portfolio

An interactive pixel art apartment. React, TypeScript, Vite, Tailwind CSS 4 and Framer Motion.

```sh
npm install
npm run dev      # local server
npm test         # room layout and terminal commands
npm run lint
npm run build    # type check and production build in dist/
```

- `src/data/portfolio.ts`: all text, links, projects and skills. The page, the panels and the terminal read from it.
- `src/world`: the room, the walking character, floors, panels and terminal
- `src/content`: the five sections, shown both on the page and in the panels
- `src/assets/pixel`: the sprites, 1:1 PNGs that open in Aseprite
- `tools/make_art.py`: draws every sprite from one palette (`python3 tools/make_art.py`, needs Pillow). Running it replaces hand edits.
- `tools/logo-source.png`: the original logo, which the script traces for the wall sign and the menu
- `src/world/stations.ts`: what the objects on the floors say when clicked
- `src/components/TechLogo.tsx`: maps a skill name to its logo from React Icons
- `public/youssef-essam-resume.pdf`: the resume behind the Resume buttons, until one is uploaded in the dashboard under Profile
- `public/og.png`: link preview. Its URL in `index.html` is absolute, so update it if the domain changes.

## Edit the content

All text, links, skills, projects and screenshots are in `src/data/content.json`.

- **With the dashboard:** open the site with `#dashboard` at the end of the address. It checks the fields and shows a preview.
- **On claude.ai:** Save publishes `content.json` beside the page for every visitor. Only an editor of the page can save.
- **On Vercel:** open `https://<your site>/#dashboard` and sign in with the edit password. Save commits `src/data/content.json` to GitHub, and Vercel rebuilds the site in about a minute.
- **Locally:** there is no server, so Save is hidden. Press Download and put the file in `src/data/`.

### Turn on Save on Vercel (once)

1. On GitHub: Settings > Developer settings > Fine-grained tokens > Generate new token. Choose only this repository, and give Contents "Read and write". Nothing else.
2. In the Vercel project: Settings > Environment Variables. Add `GITHUB_TOKEN` (the token) and `EDIT_PASSWORD` (12 characters or more, not used anywhere else).
3. Redeploy.

The token never reaches the browser. When it expires, make a new one and replace it in step 2. Every save is a commit, so GitHub keeps the full history.
