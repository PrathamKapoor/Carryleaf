# StudyPilot Desktop v1.0.0

This branch adds a local-first desktop application. Carryleaf main remains available unchanged.

## Web chat

[Ask Pip browser edition](webchat/README.md) provides animated Pip, course material linking and inactivity-based session clearing without installing the desktop app.

## Desktop quick start
Install Node.js 24 and Python 3.10+ (configure STUDYPILOT_PYTHON if needed), then run:

~~~sh
npm ci
python -m pip install pypdf==6.21.4
npm run build:renderer
npm start
~~~

The desktop uses a native course folder picker, local file search and source inspection, guarded note editing, original animated 3D Pip, locally saved wardrobe/language, optional progress-based dialogue and hosted PocketAI inference. Use Learning tools to open the existing local learning console. The hosted catalog and anonymized numerical allocation endpoint are at https://studypilot-engine.vercel.app.

See [Desktop research and PRD](docs/DESKTOP-RESEARCH.md), [model evaluation](docs/MODEL-EVALUATION.md) and [architecture](docs/STUDYPILOT-ARCHITECTURE.md). The Windows portable package uses a bundled Python runtime, and the source build expects a local Python installation.

Release instructions: [StudyPilot v1.0.0](docs/RELEASE-1.0.0.md). See the GitHub Windows release workflow for the build and release checks.

Test with `npm test`, `python -m unittest -q`, and `python desktop/smoke_native.py` on a Linux headless Electron environment with Playwright (after building renderer). The last test launches actual Electron, not a browser mock.

The desktop has no bundled model weights, no general shell tool, and no unrestricted app automation. Raw documents stay within the locally selected folder. Explicitly reviewed model text and search queries leave the device; the hosted scheduling endpoint receives only numeric ratings and budget. Ordinary files and the learning SQLite database rely on OS filesystem and disk protection. Explicitly saved desktop sessions use OS-backed encryption.

Plan revision around the time you have, catch up on missed lectures and change tutors without repeating your study history.

Student-controlled portable memory for AI learning tools. Independent LearningPanda PS08 research product by Pratham Kapoor, developed with AI assistance. Traceback is a separate project.

## Quick start
Python 3.10+ standard library. From the repository root:

~~~sh
python server.py
~~~

Open the printed owner URL in your browser. This example is loopback-only; use fictional data. Start on **Today**. Enter any course and your topic list, deadline and available minutes. Try an example to see a dated checklist. Use **Catch up on class** for a draft asking a classmate for notes, or **Switch tutors** to prepare a message using tutor-approved preferences. Messages are editable and never sent automatically. Plans stay in the open page by default. Saving both plans uses browser storage on this device, separate from the memory database. Clear a plan or stop saving to remove browser copies. Rebuilding keeps completed topics and redistributes time across unfinished topics.

For the memory demonstration, open **Memory**, load the example note, review three facts, grant the tutor language + topic, grant the planner topic + goal. Compare packets in Sharing. Edit, revoke and forget from Memory. A newly created fact starts private; changes to an existing field preserve its grants until revoked.

The local owner token is included in the printed URL fragment and retained in browser session storage. Don't share it. The server also generates separate tutor and planner tokens per run. To exercise a fresh client (Bash):

~~~sh
read -rs CARRYLEAF_TOKEN
export CARRYLEAF_TOKEN
python client.py --task 'Practice AVL rotations'
unset CARRYLEAF_TOKEN
~~~

Use the recipient token printed by server.py when prompted. The client sends a bearer token to the local service and receives only authorized compact data. The owner console provides a deterministic preview and a fresh projection. Select **Practice** to complete questions, optionally record evidence, and explicitly approve a proposed update to a topic memory. Switch to **Sharing** and run both agents to see actual generated-from-policy exercises and revision plans. No model is required for the deterministic agents.

```sh
python client.py --task 'Practice AVL rotations' --agent
```

The tutor and revision planner have distinct credentials and only receive the authorized packet. A temporary authorization can be issued for one field, recipient and topic for ten minutes. Set `CARRYLEAF_GRANT` privately to spend it in a client request; it is consumed transactionally only when the field is included. Correction, revocation, forgetting or a new grant for that field/role invalidates the old grant. Preview never consumes it.

The owner may export current facts as reviewed JSON and import another snapshot as candidates; no grants or evidence travel. Seven study topics and 28 original multiple-choice questions are included. Evidence remains private; the learner approves progress before shared memory changes. Private practice never records results or reads profile data for grading. Attempt receipts are signed and bound to a current topic revision; replay/stale receipts are rejected. Supported review intervals (1, 3, 7 days) are transparent heuristics. Hints and the assisted/unaided label are self-reported in this prototype, not proof of academic mastery.

## Pip – the study guide

Open the animated bookmark in the bottom-right corner. Pip offers context-sensitive shortcuts, guidance for missed classes, revision and practice, and optional study nudges when a plan item is completed or an answer is checked. These are local rules, with no background model calls or monitoring outside the workspace.

For questions that need an AI explanation, select a model location, type a question (or insert the current task), review the text and send it. The existing web-hosted PocketAI demo is preselected until its scheduled expiry, and each send is explicit. You can switch to inference on your own computer at any time. Run the FastAPI backend from [PocketAI V3](https://github.com/PrathamKapoor/PocketAI_v3) on loopback port 8080, using its backend setup instructions. For example, after installing its dependencies and downloading its supported 1.7B model, launch the API from its backend directory:

~~~sh
.venv/bin/python -m uvicorn api:app --host 127.0.0.1 --port 8080 --workers 1 --no-access-log
~~~

The shared **Fly demo** endpoint, which is scheduled to expire December 31, 2026 at 10:30 AM IST. This reuses the existing PocketAI V3 Sprites instance and its LFM3 1.7B quantized model. Its limits (6 starts per minute, 36 in a rolling day, one active generation) are shared with PocketAI itself. The demo may be unavailable sooner. No new cloud resources are created. Ongoing free hosting depends on the Fly account's actual plan and credits.

For a longer-lived hosted PocketAI-compatible model, set `STUDYPILOT_MODEL_URL` to its HTTPS origin (no path, query or credentials) on the StudyPilot server. If that worker requires authorization, set `STUDYPILOT_MODEL_TOKEN` as an environment secret. The configured backend appears as **Hosted model** and becomes the default selection. The browser cannot specify an arbitrary endpoint or read the secret.

Only the submitted question, a short instruction and a matching built-in course note are sent to the selected backend. No profile, history or grants are attached. The UI disables model requests in private practice. Course notes are shown separately from generated answers; the small model can still be wrong or incomplete. Pip cannot update records, grade answers or grant permissions. If the model is down, the rest of StudyPilot continues working.

## Focus and learning sources

Use **Focus** to start a topic-specific timer, pause, resume or finish a session. It stops at the target duration and pauses while the tab is hidden or private practice is active. The learner rates the difficulty. If they practice the same topic during a session, the guide counts distinct responses and assisted attempts without recording private practice. Completed sessions remain in memory in the tab by default. Students can opt into local browser persistence, clear history, and explicitly insert a summary in a Pip question. The progress guidance is a transparent heuristic, not an estimate of mastery or attention. Select **Adjust my plan** and rebuild to allocate more time to harder unfinished topics while preserving the daily time budget and completed topics. This uses the latest local ratings, and never asks the model to decide the schedule.

Use **My files** to select up to 12 text, source code, PDF or DOCX files (1 MB per file). Text is parsed in the browser. PDF/DOCX extraction is sent to the loopback StudyPilot server by an explicit file selection; install `pypdf` for PDF support (`python -m pip install pypdf`). PDF text extraction is limited to 40 pages and 60,000 characters; scanned documents need OCR outside the app. DOCX extraction reads the main document text. Files are never accessed by filesystem path or stored by the server. Search ranks local passages by matched query words and shows the source file and page/line range. An excerpt becomes an editable model question only when the user chooses it. No file contents are sent to PocketAI automatically.

In Pip, expand **Find learning sources** to search Wikipedia via its public MediaWiki API or the general web via Brave Search. To configure the latter, set `BRAVE_SEARCH_API_KEY` in the local server environment before starting it. Brave may charge for queries. A browser search link provides a no-key full-web option outside the app. Results are links and snippets from the provider, not model-invented citations. The learner chooses which material to include in the AI question. Neither search provider receives the profile, timer history or files automatically.

References: [MediaWiki search API](https://www.mediawiki.org/wiki/API:Search), [Brave web search API](https://api-dashboard.search.brave.com/documentation/services/web-search).

## Tests
~~~sh
python -m unittest -v
python evaluate.py
~~~

For Chromium UI tests, install Playwright in a virtual environment and its Chromium browser, then run `python smoke.py` and `python smoke_learning.py`, followed by `python smoke_today.py` and `python smoke_pip.py` and `python smoke_workspace.py`. The last script uses no remote calls by default. Set `PIP_LIVE=1` only for an intentional one-question live smoke test (it consumes the shared demo quota). Set CHROMIUM to an installed Chromium executable if needed.

### Local model experiment (optional)
Install llama-cpp-python in a virtual environment. Download GGUF models from their original repositories. Qwen 2.5 0.5B Instruct Q4_K_M from [Qwen](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF) and SmolLM2 360M Instruct Q4_K_M from [bartowski](https://huggingface.co/bartowski/SmolLM2-360M-Instruct-GGUF). Weights are not bundled. Run:

~~~sh
python evaluate.py /path/to/qwen2.5-0.5b-instruct-q4_k_m.gguf /path/to/SmolLM2-360M-Instruct-Q4_K_M.gguf
~~~

The benchmark measures model choice of an activity, not teaching quality, and uses exact output matching. The authorized repeated-note baseline is synthetic, so the token comparison is illustrative; it does not establish savings on real conversations. Actual model answers are recorded separately from deterministic packet results. Review docs/results.json. For a shorter actual inference probe, run `python model_probe.py` followed by the same model paths. For context-only token comparison using both model vocabularies without generation, run `python tokenize_eval.py` followed by model paths. The initial probe and token counts are recorded in the implementation report.

## Research and engineering
- [Build 02 — learning workspace and agent execution](docs/BUILD-02.md)
- [Implementation and test report](docs/IMPLEMENTATION-REPORT.md)
- [Research and gaps](docs/RESEARCH.md)
- [Source index](docs/SOURCES.md)
- [Product requirements](docs/PRD.md)
- [Feature inventory](docs/FEATURES.md)
- [Original feasibility experiment](DESIGN.md) — memory.py and demo.py are retained to reproduce the earlier experiment.

## Limitations
No hosted production app, cloud sync, real student accounts, encryption at rest, verified mastery inference, automatic multilingual extraction, or direct integrations with commercial AI apps. The exercise text is English; localized action headings and explicit language preferences are supported. The parser supports explicitly stated vocabulary and rejects or ignores other language. Revisions retain a field name and monotonically increasing counter after forgetting; old values and grants are removed from active storage. SQLite file pages, backups, logs outside this program, and already delivered data may retain information. There is no guarantee of erasing those copies. This is a local research prototype only; do not expose it to the internet or use sensitive data. Use a new temporary database for demos.

## Compatibility
The original Carryleaf repository URL, SQLite path, export schema, plan storage key and CLI environment variables remain compatible. StudyRelay was the interim working name. Earlier research and build reports use the original working name. Planning accepts arbitrary courses. Tutor briefs and interactive exercises cover the seven built-in topics. Time allocation is an equal split by default, with optional difficulty weighting from focus history.
