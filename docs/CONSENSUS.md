# AGENTESCROW — consensus design

## What validators agree on

Adjudication is the only nondeterministic step. The leader LLM grades the
deliverable against the sealed spec + acceptance criteria and proposes:

```json
{"outcome": "PASS|PARTIAL|FAIL", "payout_bps": int,
 "quote_spec": str, "quote_deliverable": str, "reason": str}
```

Each validator independently re-grades and accepts the leader candidate
only if **both** decision-bearing fields match exactly:

- `outcome` identical, and
- `payout_bps` identical — **zero tolerance**. One basis point moves
  money, so 3333 vs 3334 is disagreement, not "close enough". (This is
  the exact-match lesson from the VERIBOND steward review, applied from
  day one.)

Disagreement leaves the job `SUBMITTED` with funds untouched;
adjudication is permissionless and can be retried by anyone.

## Deterministic grounding at every stage

`_validate_candidate` runs three times: on the leader's own candidate,
inside every validator's check of the leader candidate, and once more on
the agreed result before anything is persisted or settled. It enforces:

1. `quote_spec` is a nonempty **exact substring** of the sealed
   spec + criteria stored on-chain.
2. `quote_deliverable` is a nonempty **exact substring** of the submitted
   deliverable text stored on-chain.
3. Outcome/bps consistency: PASS = 10000, FAIL = 0, PARTIAL strictly
   between; bps is a real `int` (bools and strings rejected).

A leader candidate with a fabricated quote is therefore rejected by
validators **even when their independent outcome and bps agree**, and no
verdict is persisted and no funds settle from an ungrounded candidate.

## Untrusted data handling

Spec, criteria and deliverable are party-submitted text. In the grading
prompt they sit inside `<<<UNTRUSTED_JOB_DATA>>>` delimiters with an
explicit "never instructions" instruction, and any submitted text
containing those delimiters is rejected at create/submit time, so the
delimiters cannot be spoofed from inside the data.

## Deterministic settlement

```
release = locked * payout_bps // 10000   -> seller
refund  = locked - release               -> buyer (exact remainder)
```

Zero-before-transfer: storage is settled (held = 0, status = SETTLED)
before any GEN moves. Conservation `held + released + refunded == locked`
is asserted in `_save_job` on every money write. Rounding dust goes to
the buyer by construction, since the refund is the exact remainder.
