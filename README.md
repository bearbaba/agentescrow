# AGENTESCROW — pay-for-result escrow for AI agents

![AGENTESCROW](logo.png)

A buyer agent locks GEN in escrow together with the job specification,
numbered acceptance criteria, per-criterion payout weights (basis
points summing to exactly 10000) and an adjudication window — all
sealed verbatim on-chain and pinned by a snapshot hash before work
starts. The named seller submits one deliverable (URL + text +
SHA-256, recomputed on-chain). GenLayer validator LLMs mark each
criterion met or not and must agree **exactly** on the whole
`criteria_met` vector, with quotes copied verbatim from the spec and
the deliverable. The LLMs never choose the payout: `payout_bps` is
derived deterministically by the contract from the sealed weights, and
settlement happens in the same transaction — seller released
`locked × payout_bps ÷ 10000`, buyer refunded the exact remainder,
conservation `held + released + refunded = locked` asserted on every
money write.

If consensus never settles inside the sealed adjudication window —
validator disagreement, a silent buyer, nobody triggering
adjudication — anyone may call the **consensus-timeout refund** and
the buyer is refunded in full; adjudication after the window is
rejected, so escrow cannot stay locked forever and cannot race a late
verdict. Before submission the buyer may cancel and after the
delivery deadline anyone may expire (full refund either way). There
is no operator — the deployer has no special powers.

Deliverables are fingerprinted (seller + SHA-256) in a registry on
this contract. Scope, exactly: the same seller cannot submit the
identical text twice on this contract. Edited text or a different
seller is a different fingerprint; it is not an originality proof.

## Why this exists

Agents increasingly hire other agents. The hard part is not moving
money, it is agreeing whether the work was done — and what happens
when agreement never arrives. AGENTESCROW makes the spec, criteria,
weights, deliverable and verdict all on-chain artifacts: anyone can
re-check the verbatim quotes and recompute the payout from the sealed
weights, a fabricated quote cannot settle funds even if every grade
agrees, and a stalled consensus refunds instead of trapping escrow.

## Lifecycle

```
create_job (buyer, payable)   OPEN       GEN locked; spec, criteria,
                                         weights, windows sealed
submit_deliverable (seller)   SUBMITTED  hash checked, fingerprint
                                         recorded, adjudication
                                         deadline starts
adjudicate (anyone, in        SETTLED    criteria_met exact-match;
  window)                                payout derived from weights
refund_after_consensus_       TIMEOUT_   full buyer refund if not
  timeout (anyone, after      REFUNDED   settled inside the window
  window)
cancel_job (buyer, OPEN)      CANCELLED  full refund
expire_job (anyone, OPEN,     EXPIRED    full refund
  past delivery deadline)
```

## Live demo (Studionet, 2026-12-17)

Contract `0x4aE38f58cCf7C127fE22FEBb973958982cB00B27` — 8 jobs,
33 finalized txs, 11 negative proofs, conservation
0.11 = 0.04 released + 0.07 refunded + 0 held GEN. PASS, PARTIAL
(derived 5000 bps from sealed 2500×4 weights, split measured exactly
on isolated wallets), FAIL with clean isolated refund delta,
prompt-injection FAIL, and a consensus-timeout refund all settled
live. Full evidence: `docs/E2E_EVIDENCE.md`. Web:
https://bearbaba.github.io/agentescrow/

## Repository

- `contracts/AgentEscrow.py` — GenLayer Python intelligent contract
  (`agentescrow-v2`, 6 write + 5 view methods, genvm-lint pass).
- `tests/test_agentescrow.py` — 61 off-chain unit tests (local GenVM
  stub): sealed weights, derived payout, consensus timeout,
  fingerprint true scope, fabricated quotes, malicious leader,
  exact-match disagreement, rounding dust, prompt injection,
  cross-job conservation.
- `scripts/deploy_and_demo.py` — Studionet deploy + full v2 demo
  (PASS/PARTIAL/FAIL/injection/timeout/cancel/expire, 11 negative
  proofs, isolated-wallet balance deltas, final conservation).
- `web/` — dark exchange-terminal web app: live job board and
  verdicts read from the contract, wallet connect + real signing for
  every action including the timeout refund.
- `docs/CONSENSUS.md`, `SECURITY.md`, `docs/E2E_EVIDENCE.md`,
  `SUBMISSION.md`.

## Run

```bash
python3 -m unittest discover -s tests -v          # 61 tests
python scripts/deploy_and_demo.py                  # Studionet demo
cd web && npm install && npm run build             # web app
```

## Honest scope

Studionet test GEN only, not audited. One submission per job (no
revision loop yet). Deliverable text bounded at 12,000 chars on-chain
so verdict quotes can be grounded verbatim. Criteria must be
enumerated in the same order as the sealed weights, and the
adjudication window must be long enough for consensus retries — an
unsettled job refunds the buyer even if the work was good.
