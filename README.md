# Boluwatife Ojo: Portfolio

My personal portfolio, live at [my-portfolio-josh.vercel.app](https://my-portfolio-josh.vercel.app).
It features two projects, Good Ledger and Taskflow, and a working contact form.

## Tech stack

Next.js (App Router), React, TypeScript, Tailwind CSS v4, Framer Motion, WebGL and Resend.

## Worth a look

- **3D hero** ([TopoSurface3D.tsx](src/components/TopoSurface3D.tsx)): plain WebGL with no 3D library. It pauses off screen and falls back to an SVG.
- **Contact endpoint** ([route.ts](app/api/contact/route.ts)): validates input, limits repeat messages and reports failed sends.
- **Billing date demo** ([billing.ts](src/lib/billing.ts)): the rule Good Ledger uses for bills due on the 29th, 30th or 31st.

## Run locally

Requires Node.js 22.12 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Add a [Resend](https://resend.com/api-keys) key to `.env.local` to send mail from the contact form.
Then open [localhost:3000](http://localhost:3000).

## Checks

```bash
npm run lint
npm test
npm run build
```

GitHub Actions runs all three on every push to `main` and on pull requests.

## Structure

- `app/`: page, metadata, link preview image and the contact endpoint
- `src/sections/`: Hero, Projects, About, Contact and Footer
- `src/components/`: shared interface pieces
- `src/data/`: project content
- `src/lib/`: links, site details and shared logic
