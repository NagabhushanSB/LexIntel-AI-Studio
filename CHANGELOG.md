# Changelog

## 0.1.0 — 2026-12-20
- Eight specialised AI agents with educational legal-research safeguards.
- Validation and untrusted-document isolation, now covered by automated tests.
- MIT licence, contributing/security/code-of-conduct docs, issue and PR templates.
- Deployment troubleshooting guide.
- Workspace accessibility: larger touch targets and clearer current-agent state.

## Unreleased
- README: added an example prompt and expected output shape for each of the eight agents.
- Hardened SSRF checks on the configured AI endpoint: loopback/private/CGNAT/link-local/ULA and IPv4-mapped IPv6 hosts, `*.localhost`, and URLs with embedded credentials are now rejected.
- Tests expanded from 6 to 10, covering endpoint safety plus contact and custom-request payload validation.
- Community feedback and contributor improvements welcome via GitHub Issues.
