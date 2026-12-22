# Carryleaf — implementation report
22 December 2026 · local synthetic-data release

## What is implemented

The independent PS08 project contains a SQLite-backed memory service, a learner-facing web console, role-scoped HTTP API, and a separate client process with optional GGUF inference. It can be started without installing packages. The feature inventory is a roadmap, not a claim that all proposed features ship.

| Requirements | Evidence |
| --- | --- |
| Extraction and lifetime | Explicit-phrase parser, candidate approval, temporary language override, manual correction |
| Durable preferences and goals | Approved data persists across restarts; synthetic topic status selects a next activity |
| Relevant retrieval | Canonical aliases, abstention on ambiguous and unrelated topics, budget-based omission |
| Conflicts | Optimistic revision checks reject stale writes; concurrent update test |
| User control | Edit, withdraw permission, forget, re-create private fact |
| Portable sharing | Separate process per context call, independently scoped bearer credentials |
| Compact context | Recipient-only JSON; no raw source text; UTF-8 byte budget |

The design is inspired by the user's MindMesh and GATE-prep workflow: portable topic context and progress should survive a switch between local tools. The prototype reimplements none of those products; it uses AVL rotations, Bayes rule and shortest paths as synthetic study topics. The learner's self-reported status is not a measured grade. Adaptive scheduling and evidence-based policy learning remain research proposals rather than implemented reinforcement learning.

## Verification

- Python unit/integration suite: 21/21 passed, including the earlier feasibility tests and 13 tests of the new service.
- Browser smoke: owner journey passed at 390 px and 1440 px in Chromium (desktop and mobile viewport emulation, not physical devices).
- Independent client handoffs: 12/12 exact packet matches across freshly spawned client processes. 21 expected and retrieved field-value pairs, so micro precision and recall were each 100% on these fixtures only.
- Checks include a temporary language override, a hidden change that should not affect the planner, changed activity after progress, unrelated and ambiguous subjects, a two-byte budget, permission withdrawal, deletion and recreation.
- Mean local lookup was 5.575 ms over 100 sequential requests in one run; a repeat during concurrent evaluation was 155.701 ms. Neither number establishes a p95 or production SLA. See `results.json` for the rerun and all case expectations.
- The owner console uses a deterministic fresh projection, not a live chatbot. The separate client accepts a local model path.

## How to reproduce

Run `python -m unittest -v` and `python evaluate.py` from the repository root. Install Playwright and Chromium to run `python smoke.py`. Optional inference dependencies and original model repositories are listed in the README. The full inference runner logs each result and checkpoints answers; the study remains experimental until it completes.

## Remaining validation

The tests were designed by the implementer, not an independent reviewer. There is no held-out corpus, accessibility audit, physical-device verification, real student pilot, measured instructional effectiveness, production security review, or external integration. Do not generalize retrieval metrics beyond the fixtures. The parser covers a narrow vocabulary, rather than general natural-language memory extraction. An authorized learner can review candidate facts, but the service does not infer mastery.

The service only supports a single synthetic owner, local processes, and session-scoped bearer credentials. It must not be publicly hosted in this form. The removal of active values and grants cannot recall any response a recipient already copied, erase storage backups, or guarantee physical erasure of old SQLite pages. In-flight reads may finish. The revision index retains the field name and counter after forgetting. The model is outside the trust boundary and may produce a wrong action even with an accurate packet.

Do not present a proposed feature, uncompleted inference run or simulated learner as a validated result. Follow the PRD's independent testing, pilot, and production security gates before broadening scope.
