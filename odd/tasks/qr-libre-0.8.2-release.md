# QR Libre 0.8.2 release
Publish the approved identity in full/lite prereleases and integrate the landing. Branch: `style/qr-libre-approved-logo` in both repositories; delivery: single-pr per repository, forecast under 200 authored lines.
Checks: landing `npm run verify` and `npm run lint`; Android `./gradlew --no-daemon test assembleDebug`, signed release builds, certificate continuity, APK metadata and repository release audit.

## Specs

- S1: "procede con la neuva release" — Publish the next available version, 0.8.2 (versionCode 11), as separate signed full and lite prereleases following the existing release naming and audit process. Preserve existing releases. No dependency, permission, security, or payment-behavior changes.
- S2: "me encantorecuerda mentener tipografia y color" — Preserve the approved wordmark artwork, rounded geometry, lime `#C8FF00`, and black `#000000`. Use the already approved assets without re-typesetting.
- S3: "Landing y apps" — Integrate the approved branding into both repositories through their ordinary PR policy. Update current download/version references to the new releases. Backend remote execution and forced-update policy are not authorized by this document.

## Tasks

- T1 [S1,S2] route: inline (one understood version/documentation change; no writer trigger); status: blocked (candidate review consent pending); Risk: item 5 (release metadata controls distributed APK identity); commit: `99cf49d`. Signed builds, upgrade-signing continuity and independent artifact verification passed; publication remains pending.
- T2 [S2,S3] route: inline (isolated product version references and existing approved assets); status: in_progress; Risk: none; commit: `963fe19`. Landing checks passed; integration and published-release metadata refresh remain pending.
- T3 [S1,S3] route: inline coordination (GitHub state and external CI); status: pending; Risk: item 5 (publishing release artifacts); commit: N/A. Follow repository PR checks, publish one APK per release, verify audits and public downloads, and report any unavailable deployment or update-announcement proof.

## Log

- L1: User request, verbatim: "procede con la neuva release".
- L2: Prior user constraints, verbatim: "me encantorecuerda mentener tipografia y color"; destination choice: "Landing y apps".
- L3: Baselines: app main `39e5ee1`, approved icon commit `e354a10`; landing main `35b1b3f`, approved logo commit `36bfe9f`. Last published tags: `v0.8.1-android` and `v0.8.1-lite-android`. Existing app checkout remains untouched; release work uses `/Users/erik/Desktop/qr-libre-approved-logo`.
- L4: Existing checks passed for approved assets. The new release requires fresh versioned builds and APK verification. Test-first exception: version metadata and passive documentation have no meaningful behavioral RED; verify compiled versionCode/name, package IDs, signatures, permissions and edition boundaries instead.
- L5: Initial Engram mirror saved and read back as observation #245. Remote backend policy update requires separate destination/operation/session authorization; do not use ambient SSH or change `MIN_APP_VERSION`.
- L6: Both signed candidates built successfully; 1,504 unit tests passed. Parent independently confirmed certificate continuity from the matching 0.8.1 APKs and re-ran the resource audit. Independent verifier confirmed packaged approved artwork, permissions, edition boundaries, and unchanged signatures; no candidate-caused blockers. Full SHA256 `c7e5af57815c6dd89a855a46bd2862f12e77824a9b9601c462e086fd60072352`; lite SHA256 `b741386a38c0ef245efffa7bad6484cf2e4060343661c6206e44206d4bb7eb1d`.
- L7: Landing verification and lint passed (0 errors/warnings; 3 existing hints). Current-release text now uses generated version metadata. Public release metadata refresh remains pending until both releases exist.
- L8: User resumed the interrupted operation with "The previous response was interrupted. Continue from where you left off without repeating completed content." and "continua". Resumed the same verifier session; completed checks were not repeated. Added its signing-continuity regression probe and documented the release check.
- L9: App commit `99cf49d` contains the release metadata, documentation and durable signing probe. The probe passed for both matching baseline/candidate pairs and rejected the debug-signed APK with exit 1 and `Signing certificate continuity failed`. Native assessment high (item 5 and process boundary); exact START returned candidate-scoped review consent for target `sha256:d3a56957274c2f6ac67abd5f707bd5b80b7ba25e81b6d2d3c04d6d0c78c3d1c9`, lineage `review-674b6196778ff838`. Await the native single-select answer before invoking either exact captured continuation. No issue, PR, tag or release has been created for 0.8.2.
