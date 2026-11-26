# Security Summary

**Reviewed Files**: 9 (`src/app/chemistry.ts`, `src/app/app.ts`, `src/app/chemistry.spec.ts`, `src/app/app.spec.ts`, `src/styles.css`, `src/index.html`, `src/server.ts`, `package.json`, `bun.lock`)
**Issues Resolved**: 0

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| HTML & Formula Rendering | `src/app/chemistry.ts`, `src/app/app.ts` | Chemical formulas and ion charges are parsed into structured `FormulaToken` objects after strict `^[A-Za-z0-9()]+$` validation and rendered declaratively via Angular `<sub>`/`<sup>` templates. No `innerHTML`, `outerHTML`, `bypassSecurityTrustHtml`, or dynamic code evaluation is used anywhere in the codebase. |
| Untrusted Storage Deserialization | `src/app/chemistry.ts`, `src/app/app.ts` | `localStorage` data is wrapped in `try/catch` and validated by `sanitizePersistedConfig()`, which enforces object/array types, filters `metals` and `anions` strictly against the known `CATION_MAP` and `ANION_MAP` allowlists, deduplicates IDs, and falls back safely on invalid types. |
| Color & CSS Value Binding | `src/app/chemistry.ts` | `contrastInkForHex()` strictly validates `#RRGGBB` hex patterns before luminance calculation and defaults to `#18181B`. |
| Search & User Input | `src/app/app.ts` | Search inputs (`cationSearch`, `anionSearch`) and `<select>` bindings only perform plain-text substring matching or allowlist ID selection without DOM injection or URL navigation. |
| Client-Only Architecture & Secrets | `src/server.ts`, `src/app/app.ts` | All chemical logic and state execute strictly client-side in the browser with no custom API routes, database queries, external computation calls, or embedded secrets. |
| Dependency Audit (`bun audit`) | `bun.lock`, `package.json` | Read-only `bun audit` reported zero critical/high vulnerabilities and 2 moderate advisories limited to build/lint dev-tooling transitive packages (`glob`, `minimatch` under `@angular/cli`, `eslint`, `typescript-eslint`, `angular-eslint`), which are not shipped in browser bundles. |
