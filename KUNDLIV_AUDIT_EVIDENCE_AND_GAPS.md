# KUNDLIV — Audit Evidence and Gaps

**Audit date:** 23 December 2026  
**Scope:** `E:\vedamilan` and `E:\vedamilanmobileapp`  
**Mode:** Read-only audit; no application source, configuration, database or production data was changed for this audit.

## Reports reviewed

| Report | Purpose | Current assessment |
|---|---|---|
| `ASTROLOGY_MODULE_AUDIT.md` | Astrology-focused inventory, methodology, AI and roadmap | Valuable detailed astrology baseline; superseded as the complete product document and contains terminology/conclusions that need current-source context |
| `KUNDLIV_PHASE_2_IMPLEMENTATION_REPORT.md` | Phase 2 navigation, calculation reliability and evidence changes | Current implementation report for Phase 2; its completed claims are consistent with inspected source and tests |
| `KUNDLIV_COMPLETE_PRODUCT_AUDIT.md` | Prior broad product/UX/architecture audit | Broad and useful baseline; this seven-document set expands and reorganizes it for product, architecture, inventory, UX, security/quality, roadmap and evidence |
| `KUNDLIV_PRODUCT_RECOMMENDATIONS.md` | Concise recommendation summary | Still useful as a decision summary; priorities are expanded in `KUNDLIV_MASTER_ROADMAP.md` |
| Other Markdown docs | Architecture, auth, responsive/design and product notes | Several are useful context; some are directional or stale compared with current Mongo/Mongoose source |

## Contradictions and reconciliation

### Documentation versus implementation

`docs/ARCHITECTURE.md` describes PostgreSQL/Prisma as a future/target architecture, while the current implementation inspected for this audit uses Mongoose/MongoDB models and repositories. This is a documentation mismatch, not evidence that both persistence systems are active in the same path.

### Earlier build failures versus current build

Earlier audit context recorded TypeScript/build or `.next/trace` EPERM problems. The current local checks completed TypeScript and the production build successfully. The build still emits a Swiss Ephemeris filesystem tracing warning and a middleware convention deprecation warning. The old failure should not be reported as the current build status.

### Phase 2 status

Earlier context said Phase 2 was not started; `KUNDLIV_PHASE_2_IMPLEMENTATION_REPORT.md`, current source and tests show Phase 2 navigation/evidence/Jaimini/BNN work is present. It must not be described as unstarted.

### Evidence bundle coverage

`src/application/horoscope/astrology-evidence-bundle.ts` exists and is connected to the Phase 2 AI tool/evidence work. Source inspection supports meaningful adoption, but does not prove every astrology-aware AI route uses the same complete contract. Universal coverage remains an open verification item.

### Workspace naming

The third workspace is internally `wisdom` and is now visibly labeled **Wisdom**. Legacy names remain in route paths, component identifiers and guide-domain concepts (`vedic-wisdom`, `rishi-sages`, `RishiSageTile`). This is a compatibility distinction, not a fourth mode.

## Current claims verified against source

| Claim | Evidence |
|---|---|
| Web is a Next.js App Router app | `src/app`, `package.json`, Next build output |
| Current web persistence is Mongo/Mongoose | `src/infrastructure/database/models`, repositories and Mongoose dependencies |
| Web has 123 page route files and 80 API route handlers | `rg --files src/app` inventory on audit date |
| Web has three workspace mode values | `src/lib/workspace/mode.ts`, navigation and provider code |
| Visible third mode is Wisdom | `src/lib/workspace/mode.ts`, `src/locales/en/navigation.json`, navigation and cross-mode UI |
| Astrology uses Swiss Ephemeris | `src/lib/services/swiss-ephemeris.ts`, horoscope services and build trace |
| Phase 2 evidence bundle exists | `src/application/horoscope/astrology-evidence-bundle.ts` and AI tool usage |
| AI tools bind identity to the authenticated session | `src/mastra/tools/veda-tools.ts`, session helpers |
| Web has auth/ownership/rate-limit/CSRF controls | `src/lib/auth/session.ts`, `src/lib/security/*`, route usage and tests |
| Media and Pusher routes have security checks | `src/app/api/chats/media/route.ts`, `src/app/api/pusher/auth/route.ts` |
| Mobile has 80 Expo route files | `rg --files app` inventory on audit date |
| Mobile has centralized endpoint modules and session storage | `src/api/endpoints`, `src/api/client/http.ts`, `src/lib/auth/tokenStore.ts`, `SessionProvider.tsx` |
| Mobile EAS configuration exists | `app.json`, `eas.json` |

## Claims not verified or only partially verified

| Claim/gap | Why it remains unverified |
|---|---|
| Production API compatibility for every route | No complete authenticated production smoke suite was run |
| Physical-device native behavior | No Android/iOS device pass was performed |
| EAS APK/IPA build | EAS build was not run in this audit |
| Push delivery and cold-start deep links | Provider/device delivery was not exercised |
| Background job durability | No worker/queue/cron implementation was found; operational provider configuration was not inspected beyond source |
| Complete API authorization matrix | Source helpers exist, but every sensitive route was not exercised with wrong-user/wrong-role fixtures |
| Universal AI evidence-bundle coverage | Existing bundle/tool usage is real; every AI entry point was not proven to consume a complete shared contract |
| Swiss Ephemeris concurrent request isolation | The mutable native-state risk is identified; a deployed concurrency test was not run |
| Payment live lifecycle | Local tests/routes exist; signed sandbox/webhook/duplicate-event verification was not run |
| Full accessibility and visual responsiveness | No complete browser/device screenshot or assistive-technology pass was run |
| Real production latency/cost | No production trace/load/AI cost baseline was collected |
| Live Mongo integration | Web test suite reported the live Mongo test skipped because `MONGODB_URI` was not set |

## Important source paths

### Web

- `src/app` — routes and page entry points.
- `src/app/api` — API route handlers.
- `src/application/horoscope/horoscope.service.ts` — chart/application coordination.
- `src/application/horoscope/astrology-evidence-bundle.ts` — deterministic evidence contract.
- `src/lib/services/swiss-ephemeris.ts` — ephemeris integration.
- `src/lib/auth/session.ts` — session, role and ownership helpers.
- `src/lib/security/csrf.ts`, `rate-limit.ts` — mutation and rate-limit controls.
- `src/mastra/agents/veda-agents.ts`, `src/mastra/tools/veda-tools.ts` — AI agents/tools.
- `src/infrastructure/database/models` — Mongoose persistence models.
- `src/components/layout`, `src/config/navigation.ts`, `src/lib/workspace/mode.ts` — navigation/workspace UX.

### Mobile

- `app` — Expo Router routes.
- `src/api/client/http.ts` — HTTP client and retry/auth behavior.
- `src/api/endpoints` — backend endpoint modules.
- `src/lib/auth/tokenStore.ts` — credential persistence.
- `src/providers/SessionProvider.tsx` — session hydration/restoration.
- `src/lib/notifications.ts`, notification target mapping — native notification integration.
- `src/hooks/useChatRealtime.ts` — realtime chat behavior.
- `app.json`, `eas.json` — Expo/EAS configuration.

## Commands executed

| Command | Result |
|---|---|
| `E:\vedamilan> npm.cmd test` | Passed: 66 test files, 379 tests; live Mongo test skipped without `MONGODB_URI` |
| `E:\vedamilan> npm.cmd run typecheck` | Passed |
| `E:\vedamilan> npm.cmd run lint` | Passed |
| `E:\vedamilan> npm.cmd run build` | Passed; Swiss Ephemeris tracing and middleware deprecation warnings |
| `E:\vedamilanmobileapp> npm.cmd test` | Passed: 6 files, 30 tests |
| `E:\vedamilanmobileapp> npm.cmd run typecheck` | Passed |
| `E:\vedamilanmobileapp> npm.cmd run lint` | Passed with 3 warnings and 0 errors |
| `E:\vedamilanmobileapp> npm.cmd run doctor` | Blocked: `expo-doctor` not recognized |
| `rg --files src/app` / `rg --files app` | Route inventories generated |

## Known limitations and exclusions

- No production data was read or changed.
- No secrets or environment-variable values were printed or inspected for report content.
- No destructive commands, migrations, resets, cleanup scripts or automated code fixes were used.
- No source code, dependency, configuration or database change was made for this audit.
- No external competitor research was performed; differentiation statements are internal product analysis.
- No physical device, EAS build, live payment sandbox, push-provider, production-load or authenticated production journey verification was performed.
- Passing local tests does not certify astrology correctness, provider behavior, authorization completeness or mobile release readiness.

## Outstanding decisions

1. What is the officially supported Swiss Ephemeris/house/ayanamsha convention set for each report family?
2. Which AI routes must be contractually required to emit evidence IDs, confidence and contradiction metadata?
3. What is the durable scheduler/queue architecture for time-based work?
4. What is the exact web/mobile parity target for the first production release?
5. What verification and moderation policy governs Matrimony profile visibility, reports and AI-assisted relationship guidance?
6. What is the retention/export/deletion policy for birth details, chats, journal entries and generated reports?
7. Which mobile native capabilities are release-critical and which are optional for the first EAS build?

