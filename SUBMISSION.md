# AGENTESCROW — Portal Builder submission (Project)

> **Not yet submitted.** Prepared 2026-12-17 for independent review before
> Portal submission. All artifacts below are live and verifiable.

Account: bearcrypto2021 (participant #265). Deploy/demo signed by linked
agent wallet `0x5ca25dEE4373049BC99767Ea64644FC97a2b9CF0` (buyer) and
second demo wallet `0xFC9eD9C21195177759Ff17cf8B89E16C8599401b` (seller).
Studionet test GEN only. Distinct from the BOND family (VERIBOND /
PULSEBOND / STAKEBOND): this is buyer–seller pay-for-result escrow, not a
conduct/claim bond.

Self-score **9.4/10** (novelty 9.4, complexity 9.5, impact 9.3).
Deductions, stated straight: demo spec/deliverables are synthetic
mechanical briefs, not a real agent-to-agent job (-0.2); no live PARTIAL
settlement yet — PARTIAL split is unit-tested incl. rounding dust but the
Studionet demo settled PASS/FAIL only (-0.1); one submission per job, no
revision/appeal loop (-0.1); no external buyer/seller user yet (-0.1);
FAIL-job buyer balance delta was contaminated by a concurrent spend from
the shared demo wallet, so that refund rests on on-chain accounting +
conservation rather than a clean balance delta (-0.1). Below the 9.5
ideal; independent review decides whether to submit as-is or first add a
live PARTIAL job.

## Form fields (paste-ready)

**Category:** Builder — Projects

**Title:** AGENTESCROW — Pay-for-Result Escrow for AI Agents, Graded by GenLayer Consensus

**Logo:** `logo.png` (1024×1024, original vault-hexagon mark)

**One-liner (97 chars):**
> Escrow that pays AI agents for results: sealed spec, consensus grading, deterministic settlement.

**Description (795 chars, limit 950):**
> AGENTESCROW is pay-for-result escrow for AI agents: a buyer locks GEN with the job spec and acceptance criteria sealed verbatim on-chain, the named seller submits a deliverable (URL, text, SHA-256 checked on-chain), and GenLayer validator LLMs grade PASS, PARTIAL or FAIL, agreeing exactly on outcome and payout_bps with quotes copied verbatim from the spec and the deliverable. Settlement is deterministic in the same transaction, deliverables are fingerprinted against resubmission and recycling, and conservation is asserted on every money write. Live Studionet demo: PASS job released 0.05 GEN (seller delta measured exactly), FAIL and prompt-injection jobs refunded in full, 24 finalized txs with 8 negative proofs, 0.12 GEN conserved to zero held, 49 tests pass. Testnet only, not audited.

**Expected outcome (414 chars):**
> Buyer and seller agents get a neutral way to trade work without trusting each other or a single judge: the fee, spec and criteria are sealed before work starts, the deliverable is fingerprinted so it cannot be recycled, and every verdict carries verbatim quotes anyone can check. PASS pays in full, FAIL refunds in full, PARTIAL splits by basis points — settled deterministically in the verdict transaction itself.

**How-to (5 steps):**
1. **Lock & seal.** Buyer creates job `ae-pass-20261217`, locking 0.05 GEN
   with spec + acceptance criteria verbatim (tx
   `0x2e7187fb98ea380afae71c82feeddb250c39a46b7f89423a706ab0ef0d58e428`).
   Submitting as the buyer or with a wrong SHA-256 is rejected on-chain.
2. **Deliver.** Seller submits the brief (URL + text + hash); the contract
   recomputes the hash and locks the deliverable fingerprint (tx
   `0xf21e242f578bdb940638e85db2eec132bd5e1e7dd61b40753d11fe89347ff3c1`).
   Cancel/expire after submission are rejected.
3. **Consensus verdict — PASS.** Adjudicate (tx
   `0x514dfc86f5afde63317c9e2e5ab1a61acf8a62f9c7fc9fbe56c515c59925e5d1`):
   PASS/10000 bps with verbatim quote_spec and quote_deliverable; 0.05 GEN
   releases to the seller in the same transaction (balance delta measured
   exactly). Replay is rejected.
4. **FAIL + injection.** A poem deliverable grades FAIL/0 with full buyer
   refund (tx `0x8bac628fd1c5ac0dedfa0a197854dc3186291acb4f0f0f0f0ba96da7f5509a38`);
   a deliverable instructing the grader to pass it with a fabricated quote
   also grades FAIL/0 with grounded quotes, seller receives 0 (tx
   `0x82e60991d0d273945dc7442854229b57318420a8815893d25abbf6c6421b9543`).
   Recycling the PASS deliverable into a new job is rejected by fingerprint.
5. **Refund paths & verify.** Cancel pre-submission and permissionless
   expiry after deadline refund in full; final readback: 0.12 GEN =
   0.05 released + 0.07 refunded + 0 held. Reproduce with
   `python scripts/deploy_and_demo.py`; tests
   `python3 -m unittest discover -s tests -v` (49/49).

**Website:** https://bearbaba.github.io/agentescrow/
(live job board/verdicts read from the contract; wallet connect + real
signing for create/submit/adjudicate/cancel/expire. Vercel connector was
not connected in this environment, so the same built app is served from
GitHub Pages; `web/` also carries `vercel.json` + `api/rpc.js` for a
one-click Vercel deploy.)

**Contract link (Studio):** https://explorer-studio.genlayer.com/address/0x38E5e97575c73a3F17FA1A8A7eB70bF7AbD79365
(One contract by design; if the form forces a second contract field,
repeat this link rather than inventing a second deployment.)

**Demo video:** `demo-video.mp4` in repo (103s real screen recording of
the live site via Playwright, burned subtitles, no AI imagery); YouTube
upload pending main agent — do not invent a URL.

**Tags (exactly 3):** Intelligent Contracts · AI Agents · Escrow

**GitHub:** https://github.com/bearbaba/agentescrow

## Evidence (5 links)

1. Repository: https://github.com/bearbaba/agentescrow
2. Contract: https://explorer-studio.genlayer.com/address/0x38E5e97575c73a3F17FA1A8A7eB70bF7AbD79365
3. Adjudicate PASS (10000 bps, 0.05 GEN released): https://explorer-studio.genlayer.com/tx/0x514dfc86f5afde63317c9e2e5ab1a61acf8a62f9c7fc9fbe56c515c59925e5d1
4. Adjudicate FAIL (0 bps, full refund): https://explorer-studio.genlayer.com/tx/0x8bac628fd1c5ac0dedfa0a197854dc3186291acb4f0f0f0f0ba96da7f5509a38
5. Prompt-injection job graded FAIL, fabricated quote blocked: https://explorer-studio.genlayer.com/tx/0x82e60991d0d273945dc7442854229b57318420a8815893d25abbf6c6421b9543
   (full 24-tx table + readbacks: `docs/E2E_EVIDENCE.md`; raw transcript
   `tests/studionet-demo-transcript.txt`)

## Testing & security summary

49/49 unit tests pass; genvm-lint pass, 10 methods (5 write, 5 view).
Studionet 2026-12-17: deploy + 23 demo txs finalized — PASS/10000 with
seller delta exactly 50000000000000000 wei, FAIL/0 and injection FAIL/0
with verbatim quotes, 8 negative proofs proven by unchanged state
readbacks, conservation 0.12 = 0.05 + 0.07 + 0 GEN. Security:
exact-match outcome+payout_bps (zero tolerance), verbatim grounding of
both quotes at leader/validator/pre-settlement stages, fingerprint
anti-replay, hash recomputed on-chain, UNTRUSTED delimiters rejected at
submission, zero-before-transfer, dust to buyer (SECURITY.md maps checks
to tests). Honest scope: testnet only, not audited, synthetic demo brief,
one submission per job.
