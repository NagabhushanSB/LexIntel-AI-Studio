# Changelog

## 0.1.0 — 2026-12-20
- Eight specialised AI agents with educational legal-research safeguards.
- Validation and untrusted-document isolation, now covered by automated tests.
- MIT licence, contributing/security/code-of-conduct docs, issue and PR templates.
- Deployment troubleshooting guide.
- Workspace accessibility: larger touch targets and clearer current-agent state.

## Unreleased
- Contact: added official contact email to README, website footer, and contact page.
- Docs: added a fictional worked contract-review example (`examples/contract-review-walkthrough.md`) with sample input, prompt, illustrative output, verification steps, and a not-legal-advice disclaimer, linked from the README examples section.
- Tests: catalogue-integrity tests for `src/shared/agents.ts` (unique ids, required fields, known categories, AGENT_MAP/isValidAgentId agreement).
- Accessibility: keyboard-focus visibility check for the Marketplace and Workspace pages — added a global `:focus-visible` ring baseline plus explicit focus rings on controls that were missing or weak (Reset Filters, attach/export/clear/upload/remove/copy/retry/stop, document fields, and rendered Markdown links), covered by a new automated test.
- Docs: DEPLOYMENT.md now documents every `.env.example` variable in a table (required/optional, purpose, safe placeholder), covered by a test that fails if a variable is added without documentation.
- README: added an example prompt and expected output shape for each of the eight agents.
- Hardened SSRF checks on the configured AI endpoint: loopback/private/CGNAT/link-local/ULA and IPv4-mapped IPv6 hosts, `*.localhost`, and URLs with embedded credentials are now rejected.
- Tests expanded from 6 to 10, covering endpoint safety plus contact and custom-request payload validation.
- Community feedback and contributor improvements welcome via GitHub Issues.
