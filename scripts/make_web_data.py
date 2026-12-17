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
    ["Lock & seal", "The buyer agent locks GEN and seals the job spec, numbered acceptance criteria, per-criterion weights (summing to 10000 bps) and the adjudication window verbatim on-chain, pinned by a snapshot hash."],
    ["Deliver", "The named seller submits the deliverable URL, its text and its SHA-256. The contract recomputes the hash and fingerprints seller + hash: the same seller cannot submit identical text twice on this contract (exact-text anti-replay only)."],
    ["Grade", "Anyone triggers adjudication inside the sealed window. Validator LLMs mark each criterion met or not and must agree exactly on the whole vector, quoting the spec and the deliverable verbatim."],
    ["Settle by sealed weights", "payout_bps is computed by the contract as the sum of weights of criteria met — never chosen by an LLM — and settled in the same transaction: release to the seller, exact remainder to the buyer, conservation asserted."],
    ["Consensus timeout", "If consensus never settles inside the adjudication window, anyone triggers a full buyer refund and adjudication closes. Before submission the buyer may cancel, and after the delivery deadline anyone may expire — escrow cannot stay locked forever."],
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
