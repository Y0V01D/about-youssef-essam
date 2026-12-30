# Youssef Essam, portfolio

A portfolio that works like a mobile app: full screen on a phone, inside a phone on larger screens. React, TypeScript, Vite, Tailwind CSS 4 and Framer Motion.

```sh
npm install
npm run dev      # local server
npm test         # addresses, content checks and the save function
npm run lint
npm run build    # type check and production build in dist/
```

- `src/app/route.ts`: addresses, such as `#projects/mwsla`
- `src/app/screens.tsx`: the five tabs and the project screen
- `src/app/Phone.tsx`: the phone, the tab bar and the screen transitions
- `src/components/TechLogo.tsx`: maps a skill name to its logo from React Icons
- `src/assets/qr.svg`: opens the live address. Make a new one if the domain changes.
- `public/og.png`: link preview. Its URL in `index.html` is absolute, so update it if the domain changes.
- `public/manifest.webmanifest`: lets visitors add the site to their home screen

## Edit the content

All text, links, skills, projects and screenshots are in `src/data/content.json`.

- **With the dashboard:** open the site with `#dashboard` at the end of the address. It checks the fields and shows a preview that you can tap through.
- **On claude.ai:** Save publishes `content.json` beside the page for every visitor. Only an editor of the page can save.
- **On Vercel:** open `https://<your site>/#dashboard` and sign in with the edit password. Save commits `src/data/content.json` to GitHub, and Vercel rebuilds the site in about a minute.
- **Locally:** there is no server, so Save is hidden. Press Download and put the file in `src/data/`.

### Turn on Save on Vercel (once)

1. On GitHub: Settings > Developer settings > Fine-grained tokens > Generate new token. Choose only this repository, and give Contents "Read and write". Nothing else.
2. In the Vercel project: Settings > Environment Variables. Add `GITHUB_TOKEN` (the token) and `EDIT_PASSWORD` (12 characters or more, not used anywhere else).
3. Redeploy.

The token never reaches the browser. When it expires, make a new one and replace it in step 2. Every save is a commit, so GitHub keeps the full history.
