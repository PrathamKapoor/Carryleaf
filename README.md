# Carryleaf
Student-controlled portable memory for AI learning tools. Independent LearningPanda PS08 prototype by Pratham Kapoor, developed with AI assistance. Traceback is a separate project.

## Quick start
Python 3.10+ standard library. From the repository root:

~~~sh
python server.py
~~~

Open the printed owner URL in your browser. This example is loopback-only; use fictional data. Load the example note, review three facts, grant the tutor language + topic, grant the planner topic + goal. Compare packets in Handoffs. Edit, revoke and forget from Memory. A newly created fact starts private; changes to an existing field preserve its grants until revoked.

The local owner token is included in the printed URL fragment and retained in browser session storage. Don't share it. The server also generates separate tutor and planner tokens per run. To exercise a fresh client (Bash):

~~~sh
read -rs CARRYLEAF_TOKEN
export CARRYLEAF_TOKEN
python client.py --task 'Practice AVL rotations'
unset CARRYLEAF_TOKEN
~~~

Use the recipient token printed by server.py when prompted. The client sends a bearer token to the local service and receives only authorized compact data. The owner console provides a deterministic preview and a fresh projection. It does not pretend to be a live model chat.

## Tests
~~~sh
python -m unittest -v
python evaluate.py
~~~

For Chromium UI tests, install Playwright in a virtual environment and its Chromium browser, then run `python smoke.py`. Set CHROMIUM to an installed Chromium executable if needed.

### Local model experiment (optional)
Install llama-cpp-python in a virtual environment. Download GGUF models from their original repositories. Qwen 2.5 0.5B Instruct Q4_K_M from [Qwen](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF) and SmolLM2 360M Instruct Q4_K_M from [bartowski](https://huggingface.co/bartowski/SmolLM2-360M-Instruct-GGUF). Weights are not bundled. Run:

~~~sh
python evaluate.py /path/to/qwen2.5-0.5b-instruct-q4_k_m.gguf /path/to/SmolLM2-360M-Instruct-Q4_K_M.gguf
~~~

The benchmark measures model choice of an activity, not teaching quality, and uses exact output matching. The authorized repeated-note baseline is synthetic, so the token comparison is illustrative; it does not establish savings on real conversations. Actual model answers are recorded separately from deterministic packet results. Review docs/results.json. For a shorter actual inference probe, run `python model_probe.py` followed by the same model paths. For context-only token comparison using both model vocabularies without generation, run `python tokenize_eval.py` followed by model paths. The initial probe and token counts are recorded in the implementation report.

## Research and engineering
- [Implementation and test report](docs/IMPLEMENTATION-REPORT.md)
- [Research and gaps](docs/RESEARCH.md)
- [Source index](docs/SOURCES.md)
- [Product requirements](docs/PRD.md)
- [Feature inventory](docs/FEATURES.md)
- [Original feasibility experiment](DESIGN.md) — memory.py and demo.py are retained to reproduce the earlier experiment.

## Limitations
No hosted production app, cloud sync, real student accounts, encryption at rest, grade inference, automatic multilingual extraction, or direct integrations with commercial AI apps. The parser supports explicitly stated vocabulary and rejects or ignores other language. Revisions retain a field name and monotonically increasing counter after forgetting; old values and grants are removed from active storage. SQLite file pages, backups, logs outside this program, and already delivered data may retain information. There is no guarantee of erasing those copies. This is a local research prototype only; do not expose it to the internet or use sensitive data. Use a new temporary database for demos.
