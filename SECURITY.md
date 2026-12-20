# Security Policy

## Reporting a vulnerability
Please do not open a public issue containing secrets, personal data, or exploit details.

Contact the maintainer privately through GitHub (@NagabhushanSB) with:
- affected file/endpoint, impact, and steps to reproduce;
- whether any secret or personal data was exposed (do not paste the secret itself).

## Supported version
Only the latest `main` branch is supported.

## Secrets
API keys belong only in server-side environment variables. Never commit `.env` or client-side keys.
