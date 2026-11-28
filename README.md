# Karan Jha — Developer Portfolio

Interactive single-screen developer portfolio built with **React**, **TypeScript**, **Vite**, and **Vercel Serverless Functions**, featuring live GitHub project/activity integration, automated tech-stack detection, in-browser project previews (WebContainers / HTML preview), and a hardened email contact & visit notification API.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, modular CSS (`src/styles/base.css`)
- **Backend (Vercel Serverless):** Node.js ES Modules (`api/`), Nodemailer, GitHub REST & GraphQL proxies

## Project Structure

```text
├── api/                  # Vercel serverless endpoints & shared helpers (_lib/)
├── public/               # Static assets served at / (resume.pdf)
├── src/
│   ├── components/       # Layout shell & panel views (components/panels/)
│   ├── data/             # Dynamic portfolio config, profile, skills, experience, education
│   ├── hooks/            # React state & data-loading hooks
│   ├── services/         # GitHub API, tech detection, project builder, preview & URL safety
│   ├── styles/           # Top-level base.css tokens & modular stylesheets
│   └── types/            # TypeScript domain interfaces
├── index.html
├── tsconfig.json
└── vite.config.ts
```

## Local Commands

```powershell
npm install       # Install dependencies
npm run dev       # Start Vite frontend dev server
vercel dev        # Run frontend + /api/* serverless endpoints locally
npm run typecheck # Run TypeScript compiler check
npm run build     # Build production output into dist/
npm run preview   # Preview production build locally
```
