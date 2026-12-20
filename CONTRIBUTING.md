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
