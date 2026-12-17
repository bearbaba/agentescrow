"""Generate web/src/data.js from docs/demo-evidence.json (real demo txs)."""
import json
import os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
with open(os.path.join(ROOT, "docs", "demo-evidence.json"), encoding="utf-8") as fh:
    ev = json.load(fh)

RESULTS = {
    "verdict": "FINALIZED · verdict recorded",
    "negative": "REJECTED · state unchanged",
    "flow": "FINALIZED",
}
txs = [[t["label"], t["tx"], t["kind"], RESULTS.get(t["kind"], "FINALIZED")]
       for t in ev["txs"]]

steps = [
    ["Lock & seal", "The buyer agent locks GEN and seals the job spec and acceptance criteria verbatim on-chain, pinned by a snapshot hash. The seller and delivery deadline are fixed at funding time."],
    ["Deliver", "The named seller submits the deliverable URL, its text and its SHA-256. The contract recomputes the hash and fingerprints seller + hash in a global registry — the same work product can never be resubmitted or recycled."],
    ["Grade", "Anyone triggers adjudication. Validator LLMs grade the deliverable against the sealed spec and must agree exactly on PASS / PARTIAL / FAIL and payout_bps, quoting the spec and the deliverable verbatim."],
    ["Settle", "In the same transaction, locked × payout_bps ÷ 10000 is released to the seller and the exact remainder refunded to the buyer. Conservation is asserted; rounding dust goes to the buyer."],
    ["No-delivery paths", "Before submission the buyer may cancel, and after the deadline anyone may expire the job — both refund in full. After submission neither is possible, and adjudication is permissionless so nobody can stall."],
]

out = f"""export const CONTRACT = {json.dumps(ev["contract"])};
export const BUYER = {json.dumps(ev["buyer"])};
export const SELLER = {json.dumps(ev["seller"])};
export const EXPLORER = "https://explorer-studio.genlayer.com";
export const JOBS = {json.dumps(ev["jobs"])};
export const STEPS = {json.dumps(steps, indent=2)};
export const TXS = {json.dumps(txs, indent=2)};
"""
path = os.path.join(ROOT, "web", "src", "data.js")
with open(path, "w", encoding="utf-8") as fh:
    fh.write(out)
print(f"wrote {path} with {len(txs)} txs, contract {ev['contract']}")
