# AGENTESCROW — security notes (v2)

Testnet (Studionet) only, not audited. Checks map to unit tests in
`tests/test_agentescrow.py` (61 tests) and, where marked, live
Studionet negative proofs in `docs/E2E_EVIDENCE.md`.

## Money safety
- **Conservation asserted on every write** — `held + released +
  refunded == locked` or the write raises.
- **Zero-before-transfer** — settlement/cancel/expire/timeout update
  storage before `emit_transfer`; replays hit the status gate, never a
  second payout (live: adjudicate, cancel and timeout replays).
- **Dust to the buyer** — refund is the exact remainder
  `locked - release`.
- **Bounds** — escrow `0 < locked <= 10^24` wei; delivery and
  adjudication windows `0 < window <= 90 days`; 1–16 criteria.

## Sealed weights, derived payout
- Per-criterion weights are sealed at creation and must sum to exactly
  10000 bps, else creation rejects (live negative: sum 9999).
- LLMs return only `criteria_met` booleans plus verbatim quotes.
  `payout_bps` = sum of sealed weights of met criteria, computed by
  the contract; outcome derived from it. A leader claiming PASS/10000
  beside a partial vector settles at the derived partial amount.
  (`test_malicious_leader_inflated_payout_claim_derived_down`)

## Consensus timeout (no forever-locked escrow)
- Adjudication window sealed at creation, starts at submission; seller
  sees it before submitting. Adjudication is permissionless inside the
  window and **rejected after it**; after it anyone may call
  `refund_after_consensus_timeout` for a full buyer refund. Validator
  disagreement or a silent buyer cannot lock funds forever, and there
  is no race between a late verdict and the timeout refund.
  (`test_consensus_timeout_*`,
  `test_disagreement_then_timeout_never_locks_forever`; live timeout
  job + adjudicate-after-timeout and replay negatives)
- Trade-off explicit: an unsettled job refunds the buyer even if the
  work was good — seal a window long enough for consensus retries.

## Role gates
- Buyer ≠ seller. Only named seller submits (live negative); only
  buyer cancels pre-submission; expire/adjudicate/timeout-refund are
  permissionless. After submission cancel/expire are impossible; the
  only exits are consensus settlement or the sealed timeout.

## Fingerprint — true scope
- SHA-256 recomputed on-chain; mismatch rejects (live negative).
- Registry `digest(seller, deliverable_sha256)`: the **same seller
  cannot submit the identical text twice on this contract** (live
  negative). That is all it proves — edited text is a different hash
  (`test_fingerprint_scope_edited_text_is_distinct`), a different
  seller is a distinct fingerprint, and it is not an originality,
  authorship or plagiarism check.
- One submission per job, even with new text.

## Grading integrity
- **Exact-match consensus** on the whole `criteria_met` vector, zero
  tolerance; one differing criterion changes derived payout and does
  not settle.
- **Verbatim grounding ×3** (leader, validator, pre-settlement):
  `quote_spec` ⊆ sealed spec/criteria, `quote_deliverable` ⊆
  deliverable, exact/case-sensitive. Fabricated quotes cannot settle
  even if grading agrees. Live injection job: FAIL, seller received 0.
- **Prompt injection**: party text inside UNTRUSTED delimiters;
  delimiter-bearing texts rejected at create/submit.

## Known limitations
- One submission per job, no revision/appeal loop in v2.
- Deliverable text on-chain ≤ 12,000 chars for verbatim grounding;
  larger artifacts by URL + hash + committed graded text.
- Grading bounded by validator LLMs; mechanical criteria grade most
  reliably; criteria must be enumerated in weight order.
- No operator/admin keys; the timeout path is the escape hatch.
