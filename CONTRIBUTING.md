# Contributing to LexIntel Agents

Thanks for helping improve LexIntel. Small, focused contributions are welcome.

## Before you start
- Search existing issues first; open an issue for larger changes so we can agree scope.
- Never commit API keys, `.env` files, personal data, or private documents.
- Legal-research features are educational only and must not present output as individualized legal advice.

## Development
```bash
npm install
cp .env.example .env
npm run dev
npm run lint
npm run build
```

## Pull requests
- Keep each PR to one change and explain what/why.
- Include screenshots for UI changes.
- Make sure `npm run lint` and `npm run build` pass.
- Add or update docs when behaviour changes.

## Reporting security issues
See `SECURITY.md`. Do not open a public issue for secrets or vulnerabilities.

## Your first pull request, step by step

1. Fork the repository on GitHub, then clone your fork:

   ```bash
   git clone https://github.com/<your-username>/LexIntel-AI-Studio.git
   cd LexIntel-AI-Studio
   ```

2. Create a branch for your change:

   ```bash
   git checkout -b docs/my-change
   ```

3. Install dependencies (Node.js 20 or newer) and set up your environment:

   ```bash
   npm install
   cp .env.example .env
   ```

4. Make your change, then run the app locally to check it:

   ```bash
   npm run dev
   ```

5. Run the checks before committing:

   ```bash
   npm run lint
   npm test
   npm run build
   ```

6. Commit with a clear message and push your branch:

   ```bash
   git add .
   git commit -m "docs: describe my change"
   git push -u origin docs/my-change
   ```

7. Open a pull request from your branch against `main`, explain what changed and why, and link the related issue (for example `Closes #10`).
