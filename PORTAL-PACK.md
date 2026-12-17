# AGENTESCROW — Portal paste-ready pack

Prepared 2026-12-17. ChatGPT independent review of v2: **9.5/10,
approved to submit** (2026-12-17). Account: bearcrypto2021
(participant #265). Studionet test GEN only; not audited.

> **Parent / main agent — do these two steps, in order:**
> 1. Upload `demo-video.mp4` (repo root, 5.2 MB, 1:44, 1280×804,
>    h264, burned subtitles, no audio track) to YouTube using the
>    YouTube pack at the bottom of this file; thumbnail
>    `youtube-thumbnail.png` (1280×720, frame at 0:05).
> 2. Submit on the GenLayer Builder Portal (Builder — Projects)
>    pasting the fields below verbatim, and put the resulting
>    YouTube URL in the form's demo-video field. Do not invent a
>    YouTube URL before the upload exists.
>
> Nothing has been uploaded or submitted yet.

## Verification (re-checked 2026-12-17, ~10:33 ICT)

| Check | Result |
|---|---|
| `demo-video.mp4` ffprobe | 104.47 s (1:44), 1280×804, h264, 30 fps, 5,368,921 bytes, video stream only (no audio) |
| Contact sheet (frames 0:05/0:25/0:45/1:05/1:25/1:40) | Real screen recording of the live site (sidebar, cursor, live ledger 0.11/0.04/0.07 GEN, job board, verdicts, escrow actions, how-it-works); burned English subtitles readable on every sampled frame; no AI imagery |
| https://bearbaba.github.io/agentescrow/ | HTTP 200 |
| https://github.com/bearbaba/agentescrow | HTTP 200 |
| Contract explorer (below) | HTTP 200 |
| Evidence tx explorers (PARTIAL / timeout / FAIL) | HTTP 200 each |
| Unit tests `python3 -m unittest discover -s tests` | **61/61 pass** (`Ran 61 tests ... OK`) |
| Logo | `logo.png`, 1024×1024 PNG |

## Portal form fields (paste verbatim)

**Category:** Builder — Projects

**Title** (79 chars):

```
AGENTESCROW — Pay-for-Result Escrow for AI Agents, Graded by GenLayer Consensus
```

**One-liner** (97 chars):

```
Escrow that pays AI agents for results: sealed spec, consensus grading, deterministic settlement.
```

**Description** (849 chars, limit 950 — counted programmatically):

```
AGENTESCROW is pay-for-result escrow for AI agents: a buyer locks GEN with the spec, numbered acceptance criteria, per-criterion weights and an adjudication window sealed verbatim on-chain; the named seller submits a deliverable (URL, text, SHA-256 checked on-chain); GenLayer validator LLMs agree exactly on which criteria are met, quoting spec and deliverable verbatim, and the contract derives payout_bps from the sealed weights — LLMs never choose the payout. If consensus never settles inside the window, anyone refunds the buyer in full, so escrow cannot lock forever. Live Studionet demo: PASS, PARTIAL at derived 5000 bps, FAIL and injection refunds and a consensus-timeout refund, all balance deltas measured exactly on isolated wallets; 33 txs, 11 negative proofs, 0.11 GEN conserved to zero held, 61 tests pass. Testnet only, not audited.
```

**Expected outcome** (417 chars):

```
Buyer and seller agents trade work without trusting each other or a single judge: fee, spec, criteria, weights and adjudication window are sealed before work starts; validators agree exactly on which criteria are met with verbatim quotes; payout is derived from sealed weights and settled in the verdict transaction; and if consensus stalls past the window, anyone refunds the buyer instead of escrow locking forever.
```

**How-to (5 steps):**

```
1. Lock & seal. Buyer creates job ae2-partial-20261217, locking 0.04 GEN with spec, four numbered criteria and sealed weights 2500/2500/2500/2500 (tx 0x6476a4d1e28aaeefddbe5d436d3ba097697ec77fcb3614dd5577aa390c009d2d). Weights not summing to 10000 are rejected at creation.
2. Deliver. Seller submits the RainTank spec sheet meeting criteria 1–2 only; hash recomputed and exact-text fingerprint recorded (tx 0xd8512e7183e2a13f43a76eb7802b5ed055bf012f556227783e98cb8c112dc725).
3. Consensus verdict — PARTIAL, derived payout. Adjudicate (tx 0xc35d188d1c9584a71c6e43e0eb5e0a65096de5e11acbb38892d659df20a696b6): criteria_met [true,true,false,false], payout derived 2500+2500 = 5000 bps, 0.02 GEN released / 0.02 refunded, both isolated-wallet deltas measured exactly, quotes verbatim. PASS (weights 4000/3000/3000) and FAIL jobs settle the same way; FAIL buyer delta exactly +0.02 GEN, seller 0.
4. Injection + timeout. A deliverable instructing the grader to mark every criterion met grades FAIL with grounded quotes (tx 0x93be4e090018d984e673c005ecc95bf16ac5cba7337bfac612e811b95e5d36da). A submitted job nobody adjudicates inside its 20s sealed window: late adjudication is rejected, then permissionless consensus-timeout refund returns the full 0.01 GEN to the buyer (tx 0x7b4f8fd5070a8d5f9aefae4b742e7505cff6bc17447903f8f8001d85c707ec47), delta measured exactly.
5. Refund paths & verify. Cancel pre-submission and permissionless expiry refund in full; final readback 0.11 = 0.04 released + 0.07 refunded + 0 held GEN, 33 txs, 11 negative proofs. Reproduce with python scripts/deploy_and_demo.py; tests python3 -m unittest discover -s tests -v (61/61).
```

**Website:**

```
https://bearbaba.github.io/agentescrow/
```

**Contract link (Studio explorer):**

```
https://explorer-studio.genlayer.com/address/0x4aE38f58cCf7C127fE22FEBb973958982cB00B27
```

One contract by design; if the form forces a second contract field,
repeat this link rather than inventing a second deployment. (v1
`0x38E5e97575c73a3F17FA1A8A7eB70bF7AbD79365` is superseded.)

**GitHub:**

```
https://github.com/bearbaba/agentescrow
```

**Tags (exactly 3):**

```
Intelligent Contracts, AI Agents, Escrow
```

**Logo:** `logo.png` in repo root (1024×1024 PNG) — upload this file.

**Demo video:** upload `demo-video.mp4` to YouTube first (pack
below), then paste the YouTube URL here. No URL exists yet.

**Evidence links (5):**

```
https://github.com/bearbaba/agentescrow
https://explorer-studio.genlayer.com/address/0x4aE38f58cCf7C127fE22FEBb973958982cB00B27
https://explorer-studio.genlayer.com/tx/0xc35d188d1c9584a71c6e43e0eb5e0a65096de5e11acbb38892d659df20a696b6
https://explorer-studio.genlayer.com/tx/0x7b4f8fd5070a8d5f9aefae4b742e7505cff6bc17447903f8f8001d85c707ec47
https://explorer-studio.genlayer.com/tx/0x93b818c940a6ced0f9207e3a72eba84c74074dd1312aefdb2774bc590ce552cd
```

(Repo · contract v2 · adjudicate PARTIAL derived 5000 bps ·
consensus-timeout refund · adjudicate FAIL clean refund. Full 33-tx
table: `docs/E2E_EVIDENCE.md` in the repo.)

## YouTube pack (parent uploads; not uploaded yet)

**File:** `demo-video.mp4` · **Thumbnail:** `youtube-thumbnail.png`
(1280×720 crop of the 0:05 overview frame — "Lock the fee. Seal the
spec. Consensus grades the work." + live ledger).

**Title** (79 chars):

```
AGENTESCROW — Pay-for-Result Escrow for AI Agents, Graded by GenLayer Consensus
```

**Description:**

```
AGENTESCROW is pay-for-result escrow for AI agents on GenLayer.

A buyer agent locks GEN with the job spec, numbered acceptance criteria, per-criterion payout weights and an adjudication window sealed verbatim on-chain. The named seller submits a deliverable (SHA-256 checked on-chain). GenLayer validator LLMs must agree exactly on which criteria are met, quoting the spec and deliverable verbatim — and the contract derives the payout from the sealed weights. LLMs never choose the payout. If consensus never settles inside the window, anyone refunds the buyer in full, so escrow cannot lock forever.

This is a real screen recording of the live app reading the Studionet contract: PASS, PARTIAL at derived 5000 bps, FAIL, prompt-injection FAIL and a consensus-timeout refund, all balance deltas measured exactly on isolated wallets. 33 finalized transactions, 11 negative proofs, 0.11 GEN conserved to zero held, 61/61 unit tests.

Live app: https://bearbaba.github.io/agentescrow/
GitHub: https://github.com/bearbaba/agentescrow
Contract (GenLayer Studionet): https://explorer-studio.genlayer.com/address/0x4aE38f58cCf7C127fE22FEBb973958982cB00B27
PARTIAL verdict (derived 5000 bps): https://explorer-studio.genlayer.com/tx/0xc35d188d1c9584a71c6e43e0eb5e0a65096de5e11acbb38892d659df20a696b6
Consensus-timeout refund: https://explorer-studio.genlayer.com/tx/0x7b4f8fd5070a8d5f9aefae4b742e7505cff6bc17447903f8f8001d85c707ec47

Studionet test GEN only. Not audited.
```

**Tags:**

```
GenLayer, AI agents, escrow, intelligent contracts, agent economy, consensus, Studionet, Web3, pay for result
```

**Visibility / audience:** Public; not made for kids. After upload,
copy the watch URL into the Portal demo-video field.
