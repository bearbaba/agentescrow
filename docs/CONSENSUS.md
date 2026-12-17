# AGENTESCROW — consensus design (v2)

## What validators agree on
Adjudication is the only nondeterministic step. Criteria and their
weights are sealed at job creation (weights sum to exactly 10000 bps).
The leader LLM marks each numbered criterion met or not:

```json
{"criteria_met": [true, false], "quote_spec": str,
 "quote_deliverable": str, "reason": str}
```

Each validator independently re-grades and accepts the leader
candidate only if the **whole `criteria_met` vector matches exactly**
(zero tolerance — one differing criterion changes the payout).
Validators never negotiate a payout number: `payout_bps` is derived
deterministically by the contract as the sum of sealed weights of met
criteria, and outcome from it (10000 PASS, 0 FAIL, else PARTIAL). A
leader claiming PASS/10000 beside a partial vector settles at the
derived partial amount or not at all.

Disagreement leaves the job `SUBMITTED`, funds untouched, retryable by
anyone — inside the sealed adjudication window.

## Consensus timeout
The adjudication window is sealed at creation and starts at
submission. After it closes, adjudication is rejected and anyone may
call `refund_after_consensus_timeout` for a full buyer refund. So
persistent disagreement, a silent buyer, or nobody triggering
adjudication cannot lock escrow forever, and the timeout path cannot
race a late verdict. The seller sees the window before submitting and
accepts the trade-off by submitting.

## Deterministic grounding at every stage
`_validate_candidate` runs on the leader candidate, inside every
validator's check, and again on the agreed result before persistence
or settlement. It enforces: `criteria_met` is one boolean per sealed
criterion; `quote_spec` is a nonempty exact substring of sealed
spec+criteria; `quote_deliverable` is a nonempty exact substring of
the deliverable. Fabricated quotes are rejected even when independent
grading agrees on `criteria_met`.

## Untrusted data
Spec, criteria and deliverable sit inside `<<<UNTRUSTED_JOB_DATA>>>`
delimiters with a "never instructions" instruction; texts containing
the delimiters are rejected at create/submit, so they cannot be
spoofed from inside the data.

## Deterministic settlement
```
payout_bps = sum(weights[i] for i where criteria_met[i])
release = locked * payout_bps // 10000   -> seller
refund  = locked - release               -> buyer (exact remainder)
```
Zero-before-transfer storage settlement; conservation
`held + released + refunded == locked` asserted on every money write;
rounding dust to the buyer by construction.
