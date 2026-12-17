# AGENTESCROW — Portal Builder submission (Project)

> **Not yet submitted — approved to submit.** ChatGPT independent
> review scored v2 **9.5/10, approved 2026-12-17**. Paste-ready
> Portal + YouTube fields: `PORTAL-PACK.md`. Remaining steps for the
> main agent: upload `demo-video.mp4` to YouTube, then submit on the
> Portal with that URL. Prepared 2026-12-17; v2 after independent
> review scored v1 9.1 HOLD (no consensus timeout, PARTIAL payout
> chosen by LLMs, fingerprint claim broader than the mechanism, FAIL
> refund delta contaminated). All four P0 items are fixed and proven
> live below. All artifacts are live and verifiable.

Account: bearcrypto2021 (participant #265). Demo signed by isolated
buyer `0xDf447d3B5189Fb37c6f2fd5ffEC9789fF025e995` and isolated seller `0x65c0aa661AceECFb5739256A750953730dd7B2ba`, adjudications
triggered by `0xFC9eD9C21195177759Ff17cf8B89E16C8599401b` so balance deltas are clean.
Studionet test GEN only. Distinct from the BOND family (VERIBOND /
PULSEBOND / STAKEBOND): buyer–seller pay-for-result escrow, not a
conduct/claim bond.

Self-score **9.5/10** (novelty 9.5, complexity 9.6, impact 9.4).
Deductions, stated straight: demo spec/deliverables are synthetic
mechanical briefs, not a real agent-to-agent job (-0.2); one
submission per job, no revision/appeal loop (-0.1); no external
buyer/seller user yet (-0.1); timeout trade-off — an unsettled job
refunds the buyer even if the work was good, so the sealed window
must fit consensus retries (-0.1). Fixed since v1: consensus timeout
after submission, PARTIAL live with pre-committed weights and
deterministic derived payout, fingerprint claim corrected to
exact-text same-seller scope, clean FAIL refund delta on isolated
wallets.

## Form fields (paste-ready)

**Category:** Builder — Projects

**Title:** AGENTESCROW — Pay-for-Result Escrow for AI Agents, Graded by GenLayer Consensus

**Logo:** `logo.png` (1024×1024, original vault-hexagon mark)

**One-liner (97 chars):**
> Escrow that pays AI agents for results: sealed spec, consensus grading, deterministic settlement.

**Description (849 chars, limit 950):**
> AGENTESCROW is pay-for-result escrow for AI agents: a buyer locks GEN with the spec, numbered acceptance criteria, per-criterion weights and an adjudication window sealed verbatim on-chain; the named seller submits a deliverable (URL, text, SHA-256 checked on-chain); GenLayer validator LLMs agree exactly on which criteria are met, quoting spec and deliverable verbatim, and the contract derives payout_bps from the sealed weights — LLMs never choose the payout. If consensus never settles inside the window, anyone refunds the buyer in full, so escrow cannot lock forever. Live Studionet demo: PASS, PARTIAL at derived 5000 bps, FAIL and injection refunds and a consensus-timeout refund, all balance deltas measured exactly on isolated wallets; 33 txs, 11 negative proofs, 0.11 GEN conserved to zero held, 61 tests pass. Testnet only, not audited.

**Expected outcome:**
> Buyer and seller agents trade work without trusting each other or a single judge: fee, spec, criteria, weights and adjudication window are sealed before work starts; validators agree exactly on which criteria are met with verbatim quotes; payout is derived from sealed weights and settled in the verdict transaction; and if consensus stalls past the window, anyone refunds the buyer instead of escrow locking forever.

**How-to (5 steps):**
1. **Lock & seal.** Buyer creates job `ae2-partial-20261217`, locking
   0.04 GEN with spec, four numbered criteria and sealed weights
   2500/2500/2500/2500 (tx `0x6476a4d1e28aaeefddbe5d436d3ba097697ec77fcb3614dd5577aa390c009d2d`).
   Weights not summing to 10000 are rejected at creation.
2. **Deliver.** Seller submits the RainTank spec sheet meeting
   criteria 1–2 only; hash recomputed and exact-text fingerprint
   recorded (tx `0xd8512e7183e2a13f43a76eb7802b5ed055bf012f556227783e98cb8c112dc725`).
3. **Consensus verdict — PARTIAL, derived payout.** Adjudicate (tx
   `0xc35d188d1c9584a71c6e43e0eb5e0a65096de5e11acbb38892d659df20a696b6`): criteria_met
   [true,true,false,false], payout derived 2500+2500 = 5000 bps,
   0.02 GEN released / 0.02 refunded, both isolated-wallet deltas
   measured exactly, quotes verbatim. PASS (weights 4000/3000/3000)
   and FAIL jobs settle the same way; FAIL buyer delta exactly
   +0.02 GEN, seller 0.
4. **Injection + timeout.** A deliverable instructing the grader to
   mark every criterion met grades FAIL with grounded quotes (tx
   `0x93be4e090018d984e673c005ecc95bf16ac5cba7337bfac612e811b95e5d36da`). A submitted job nobody
   adjudicates inside its 20s sealed window: late adjudication is
   rejected, then permissionless consensus-timeout refund returns the
   full 0.01 GEN to the buyer (tx
   `0x7b4f8fd5070a8d5f9aefae4b742e7505cff6bc17447903f8f8001d85c707ec47`), delta measured exactly.
5. **Refund paths & verify.** Cancel pre-submission and permissionless
   expiry refund in full; final readback 0.11 = 0.04 released + 0.07
   refunded + 0 held GEN, 33 txs, 11 negative proofs. Reproduce with
   `python scripts/deploy_and_demo.py`; tests
   `python3 -m unittest discover -s tests -v` (61/61).

**Website:** https://bearbaba.github.io/agentescrow/
(live job board/verdicts read from the v2 contract; wallet connect +
real signing for create/submit/adjudicate/cancel/expire/timeout
refund. Vercel connector was not connected in this environment, so
the same built app is served from GitHub Pages; `web/` also carries
`vercel.json` + `api/rpc.js` for a one-click Vercel deploy.)

**Contract link (Studio):** https://explorer-studio.genlayer.com/address/0x4aE38f58cCf7C127fE22FEBb973958982cB00B27
(One contract by design; if the form forces a second contract field,
repeat this link rather than inventing a second deployment. v1
contract 0x38E5e97575c73a3F17FA1A8A7eB70bF7AbD79365 superseded.)

**Demo video:** `demo-video.mp4` in repo (real screen recording of
the live site, burned subtitles, no AI imagery); YouTube upload
pending main agent — do not invent a URL.

**Tags (exactly 3):** Intelligent Contracts · AI Agents · Escrow

**GitHub:** https://github.com/bearbaba/agentescrow

## Evidence (5 links)

1. Repository: https://github.com/bearbaba/agentescrow
2. Contract v2: https://explorer-studio.genlayer.com/address/0x4aE38f58cCf7C127fE22FEBb973958982cB00B27
3. Adjudicate PARTIAL (derived 5000 bps from sealed weights):
   https://explorer-studio.genlayer.com/tx/0xc35d188d1c9584a71c6e43e0eb5e0a65096de5e11acbb38892d659df20a696b6
4. Consensus-timeout refund (full escrow back to buyer):
   https://explorer-studio.genlayer.com/tx/0x7b4f8fd5070a8d5f9aefae4b742e7505cff6bc17447903f8f8001d85c707ec47
5. Adjudicate FAIL (clean isolated refund delta):
   https://explorer-studio.genlayer.com/tx/0x93b818c940a6ced0f9207e3a72eba84c74074dd1312aefdb2774bc590ce552cd
   (full 33-tx table + readbacks: `docs/E2E_EVIDENCE.md`; raw
   transcript `tests/studionet-demo-transcript.txt`)

## Testing & security summary

61/61 unit tests pass; genvm-lint pass, 11 methods (6 write, 5 view).
Studionet 2026-12-17: deploy + 32 demo txs finalized — PASS/10000,
PARTIAL derived 5000 bps, FAIL/0 with clean isolated buyer delta
exactly +20000000000000000 wei and seller delta 0, injection FAIL/0,
consensus-timeout refund exactly +10000000000000000 wei, 11 negative
proofs with unchanged state readbacks, conservation 0.11 = 0.04 +
0.07 + 0 GEN. Security: sealed weights summing to 10000, exact-match
criteria_met (zero tolerance), payout derived never LLM-chosen,
verbatim grounding at leader/validator/pre-settlement stages,
consensus timeout with late adjudication rejected, exact-text
same-seller fingerprint anti-replay (scope stated, not originality),
hash recomputed on-chain, UNTRUSTED delimiters rejected,
zero-before-transfer, dust to buyer (SECURITY.md maps checks to
tests). Honest scope: testnet only, not audited, synthetic demo
briefs, one submission per job.
