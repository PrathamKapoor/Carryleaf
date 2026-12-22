# PS08 · Can a student take their memory to another tutor?

This independent feasibility experiment uses synthetic facts. It needs only Python 3.10+ and its standard library.

~~~sh
python demo.py
python -m unittest -v
~~~

Each read starts a fresh Python process. The tutor and planner have different grants to the same SQLite store. The demo checks eight exact results as the student shares, corrects, forgets and revokes facts. On completion the temporary directory is removed. No API keys or internet access are required.

See [the design notes](DESIGN.md) for the papers, scope, evaluation plan and decision criteria.

## Limits

These are two simulated client roles with the same reader. There are no model calls, external services or cross-device sync. Extraction recognises a small set of explicit English statements. The caller decides whether to save a candidate. Topic matching is exact after case and whitespace normalisation. The budget counts UTF-8 bytes of compact JSON. It is not a model token count.

The demo trusts local callers to identify the learner and client. Anyone who can read the database directly can bypass the grants. It is intended only for fictional test data. Deletion removes active rows and grants. It cannot retract prior responses or guarantee physical erasure of disk pages or backups.

Developed with AI assistance. This is a separate local prototype for evaluation, with no imported tutor code or learner records.
