# XploitX 2.0 — CTF Challenge & Support Portal

An independent, standalone web application for managing **720 CTF challenges across 8 domains** (`Network`, `Web`, `Pwn`, `OSINT`, `Crypto`, `Steg`, `Digital Forensics`, `Misc`) and helping tech members clarify participant doubts in real time during the CTF.

## Features
- **8-Domain Command Center**: Live progress toward 720 challenges (90 per domain) with `Verified`, `In Review`, `Draft`, and `Broken` tracking.
- **Instant `Ctrl+K` Global Search**: Search any challenge by code (`WEB-042`), title, author, port, container name, or tag in milliseconds.
- **Support Mode**: Blurred-by-default flags with one-click Reveal & Copy, internal solution walkthroughs, common participant pitfalls, and allowed hints.
- **Live Doubt & Clarification Log**: Record participant questions and official answers on each challenge so the whole team gives consistent replies.
- **Built-in File Storage (Zero External Integrations)**: Upload participant files and solution scripts (up to 4 MB per file) directly into MongoDB, or link external URLs for larger artifacts.
- **Bulk Import & Export**: Import JSON/YAML challenge batches and export full JSON backups.

## Deploying to Vercel (Free Tier) + MongoDB Atlas (Free Tier)

1. **Create a free MongoDB Atlas cluster** (M0 Free Tier) at [mongodb.com/atlas](https://www.mongodb.com/atlas).
   - Under **Network Access**, allow access from anywhere (`0.0.0.0/0`) so Vercel serverless functions can connect.
   - Copy your connection string and add a database name (e.g., `/xploitx`) before `?retryWrites=true`:
     `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/xploitx?retryWrites=true&w=majority`
2. **Push this project to GitHub** (or deploy with Vercel CLI).
3. In **Vercel Project Settings → Environment Variables**, add:
   - `DATABASE_URL` = your MongoDB Atlas connection string.
4. **Push the Prisma indexes** once from your local machine:
   ```bash
   npx prisma db push
   ```
5. **Deploy!** The 8 domains (`Network`, `Web`, `Pwn`, `OSINT`, `Crypto`, `Steg`, `Digital Forensics`, `Misc`) auto-seed on the first request, or you can run `npm run db:seed` to also insert 3 sample challenges.
