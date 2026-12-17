# AGENTESCROW — security notes

Testnet (Studionet) only, not audited. Each check below maps to unit
tests in `tests/test_agentescrow.py` (49 tests) and, where marked, to a
live Studionet negative proof in `docs/E2E_EVIDENCE.md`.

## Money safety

- **Conservation asserted on every write** — `_save_job` raises unless
  `held + released + refunded == locked`. (`test_conservation_across_mixed_jobs`)
- **Zero-before-transfer** — settlement, cancel and expire update storage
  before `emit_transfer`; replays hit the status gate, never a second
  payout. (`test_adjudicate_replay_after_settlement_rejected`,
  `test_cancel_replay_rejected_no_double_refund`; live: adjudicate replay,
  cancel replay)
- **Dust to the buyer** — refund is the exact remainder
  `locked - release`, so integer-division rounding cannot leak or trap
  wei. (`test_partial_split_exact_and_dust_to_buyer`, 1 bp / 9999 bp
  boundaries)
- **Amount bounds** — escrow must be `0 < locked <= 10^24` wei; delivery
  window `0 < window <= 90 days`. (creation bound tests)

## Role gates

- Buyer ≠ seller, enforced at creation. Only the named seller may submit
  (live negative: buyer submits); only the buyer may cancel; expiry and
  adjudication are permissionless so neither party can stall.
- After submission, cancel and expire are both impossible (live
  negatives), so a buyer cannot claw back funds once work is delivered,
  and a seller cannot be starved by a silent buyer.

## Deliverable integrity / anti-replay

- Declared SHA-256 is recomputed on-chain over the submitted text;
  mismatch rejects (live negative).
- **Global fingerprint registry**: `sha256(seller, deliverable_sha256)`
  is recorded at submission. The same work product cannot be resubmitted
  to the same job, recycled into a different job (live negative), or
  re-filed after a FAIL. A different seller submitting identical text is
  a distinct fingerprint by design.
- One submission per job; second submission rejects even with new text.

## Grading integrity

- **Exact-match consensus**: outcome and payout_bps must agree with zero
  tolerance. (`test_validator_disagreement_on_bps_exact_match_zero_tolerance`)
- **Verbatim grounding ×3**: leader, validator check, and pre-settlement
  re-validation all require `quote_spec` ⊆ sealed spec/criteria and
  `quote_deliverable` ⊆ deliverable, exact and case-sensitive.
  Malicious-leader tests prove a fabricated quote cannot settle even when
  independent grading agrees on outcome/bps. Live: prompt-injection job
  graded FAIL with grounded quotes, seller received 0.
- **Outcome/bps consistency**: PASS = 10000, FAIL = 0, PARTIAL between;
  bool/string bps rejected.
- **Prompt injection**: party text is wrapped in UNTRUSTED delimiters;
  texts containing the delimiters are rejected at submission.

## Known limitations (stated straight)

- One submission per job — no revision/appeal loop in v1. A PARTIAL/FAIL
  verdict is final for that job; parties open a new job for rework.
- Deliverable text is stored on-chain (≤ 12,000 chars) so quotes can be
  grounded verbatim; large artifacts are represented by URL + hash + the
  graded text excerpt the seller commits to.
- Grading quality is bounded by validator LLMs; mechanical criteria
  (named items, numbers, formats) grade most reliably.
- No operator and no admin keys: a job whose consensus never agrees
  stays SUBMITTED until a retry succeeds; funds cannot be moved by the
  deployer.
