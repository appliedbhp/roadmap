# Roadmap versioned assessment integration

**Production backend deployed.** Legacy endpoints remain available; legacy writes and history apply assessor/license and PIN authorization. No old records are migrated or reinterpreted.

The widget expects these additional authenticated POST endpoints, with the existing license, client, assessor and PIN authorization applied on every call. Do not log credentials or submitted clinical responses. Server-side authorization, schema validation, rate limiting and tenant/client isolation are mandatory. Do not permit a synthetic flag to enter production clinical records, and do not send clinical data to an analytics provider. The item bank belongs in authorized private storage, not a public repository.

## Retained previous instrument registry (read only; never overwrite)
- Elementary / elementary-v3.0 / school-v3-0-3
- Middle School / middle-v3.0 / school-v3-0-3
- High School / high-v3.0 / school-v3-0-3
- Preschool / preschool-review-2026-09 / preschool-draft-0-2
- Adult / adult-review-2026-09 / adult-draft-0-2

Each version and item ID is immutable. For new wording, create a new version and preserve old item text. Never reinterpret score 0 from legacy-frequency-1-5 (N/A) as zero on a newer scale. The owner approved the proposed item wording and publication. Approval does not represent empirical validation or waive the integration acceptance gate.

## Approved active release registry
- Elementary / elementary-v3.1 / school-v3-0-3
- Middle School / middle-v3.1 / school-v3-0-3
- High School / high-v3.1 / school-v3-0-3
- Preschool / preschool-review-next / preschool-draft-0-2
- Adult / adult-review-next / adult-draft-0-2

Use the private approved bank for new assessments. Serve current and historical versions from immutable version-specific storage; never substitute the old wording under the new version ID.

## POST /roadmap-versioned
Request: licenseKey, clientId, assessorName, pin, level, instrumentVersion.
Response: { level, instrumentVersion, scaleId, items: [{id, item, domain, subdomain, description}, ...] }.
Require exactly 80 authorized items, unique stable IDs and sequence 1–80. Reject any mismatched version. No unversioned list fallback.

## POST /submit-versioned
Request: licenseKey, clientId, assessorName, pin, assessmentRecord (UUID idempotency key), today, level, instrumentVersion, scaleId, respondentRole, setting, items[80].
Item: itemId, itemNumber, responseStatus (observed/not_observed/unanswered), score (valid integer for observed, null otherwise), physicalSafety and socialSafety booleans independent of score, nullable evidenceSource, assistance, importance, clarity, clinicianRelevance (optional 1–4 feedback; relevance only if clinician role). These are feedback template responses, not clinical diagnoses or independent reliability observations.
Validate role, setting, item ID/number, fixed item bank, every status/score pair, and allowable values for optional fields against allowlists. Reject duplicates and unexpected instrument versions. Store exactly the authorized 80 responses, assessment metadata, timestamp, and recomputed summary in one durable idempotent write. Same key + payload returns original receipt; same key with different payload rejects without changing data. Server must calculate observed sums/means, counts of observed, N/O, unanswered; coverage observedCount/itemCount. All unobserved => null mean and total. Do not trust client totals or use score 0 as missing. Return {saved:true, assessmentRecord, instrumentVersion, persistedItemCount:80} only after durable transaction. If using Airtable without transactions, stage the entire record and use a durable commit marker/read-back with idempotent recovery; do not claim successful persistence of only some items.
Treat N/O and unanswered as distinct. Do not compare totals with different coverage. No empirical coverage threshold is assumed. Preserve physical/social flags even when score is null.

## POST /history-versioned
Request: licenseKey, clientId, assessorName, pin. Enforce same scope as submission and existing history.
Response {snapshots:[{key,date,level,instrumentVersion,scaleId,summary:[{domain,subdomain,total,mean,observedCount,itemCount,notObservedCount,unansweredCount,coverage,scaleId}]}]}. Legacy records remain accessible through legacy /history, unchanged; they are labelled legacy-unverified and their coverage is unknown. No cross-version trend shown. Future version registry must be extended, not replace prior version entries.

## Test checklist and release follow-up
1. Integrate on a separate staging Worker and test storage using fictional IDs and credentials only.
2. Test authorization, license expiration and tenant isolation for all endpoints. No user clinical data should enter staging.
3. Test response range and missingness, including all N/O, all zero, all blank, mixed, duplicate item IDs, incorrect scale, unknown bank version and partial/failed writes.
4. Test idempotent retry after a network interruption, concurrent retries, history round-trip, flags preserved with N/O, and legacy record display.
5. Verify exact 400-item authorized source bank (five versions), no published private contents. Verify labels, accessibility and display at mobile size.
6. Owner approves deployment only after passing all tests. Do not merge until endpoints are ready.

## Deployment and test record
The Cloudflare Worker was deployed with a D1 guard for hashed client and write claims, retry handling, and rate windows. Airtable keeps distinct retained and approved version records, and a separate versioned-assessment table. A separate integration test table contains 8 fictional assessments (640 responses), not production clinical data. The staging preview passed all five bank loads, complete saves, identical retry and conflict rejection, invalid license, wrong PIN and assessor, malformed scores/IDs/scale/version, mixed and all-zero/all-N/O/all-unanswered cases, history and safety-flag round trips. Synthetic credentials were deactivated. The published production worker rejected synthetic client identifiers and invalid licenses in preview. Simultaneous concurrency, simulated network outage and real-client records were not tested; empirical reliability, agreement and social validity remain to be measured. The root widget and public/index.html must be kept synchronized; the latter includes standalone HTML metadata.
