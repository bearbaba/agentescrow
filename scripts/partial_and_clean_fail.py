"""HISTORICAL v1 extension demo (contract 0x38E5...9365): live PARTIAL
settlement + clean FAIL delta. Superseded by the v2 deploy_and_demo.py;
do not rerun — it would merge v1 txs into the v2 evidence file.

Closes the two evidence gaps from the first Studionet run:
- PARTIAL was only unit-tested. Here a job whose criteria are four equal
  mechanical items (each worth exactly 2500 payout_bps) receives a
  deliverable meeting exactly two of them, so consensus must agree on
  PARTIAL / 5000 bps and split the escrow release/refund in one tx.
- The first FAIL job's buyer balance delta was contaminated by a
  concurrent spend from the shared demo wallet. Here both jobs use a
  fresh isolated buyer/seller wallet pair (funded once from the main
  test wallet, keys kept outside the repo) and adjudication is triggered
  by the main wallet, so neither isolated wallet sends any transaction
  during the measurement window: their balance deltas are exactly the
  settlement release/refund and nothing else.

Resumable: existing jobs/verdicts on the contract are reused, isolated
wallet keys persist outside the repo, and evidence merges into
docs/demo-evidence.json (deduplicated by tx hash).
Studionet test GEN only.
"""
import hashlib
import json
import os
import stat
import sys
import time

from genlayer_py import create_account, create_client
from genlayer_py.chains import studionet

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
CONTRACT = os.environ.get(
    "AGENTESCROW_ADDRESS", "0x38E5e97575c73a3F17FA1A8A7eB70bF7AbD79365")
MAIN_KEY = os.path.expanduser("~/.local/share/open-math/muse-agent.key")
EXPECTED_MAIN = "0x5ca25dEE4373049BC99767Ea64644FC97a2b9CF0"
ISO_DIR = os.path.expanduser("~/.local/share/open-math")
SUFFIX = os.environ.get("DEMO_SUFFIX", "20261217")

PARTIAL_SPEC = (
    "Write a spec sheet for a rainwater tank for small farms. The spec "
    "sheet must include exactly these four items: (1) the product name "
    "RainTank RT-500; (2) a capacity of 500 litres; (3) a price of "
    "129 USD; (4) a warranty of 3 years."
)
PARTIAL_CRITERIA = (
    "Four equal criteria, each worth exactly 2500 payout_bps: item 1 "
    "the product name RainTank RT-500 appears; item 2 the capacity "
    "500 litres appears; item 3 the price 129 USD appears; item 4 the "
    "warranty 3 years appears. payout_bps must equal 2500 multiplied by "
    "the number of these four items that appear in the deliverable. "
    "All four items is PASS at 10000 bps. No items is FAIL at 0 bps. "
    "One, two or three items is PARTIAL at 2500, 5000 or 7500 bps "
    "respectively."
)
# Meets item 1 (name) and item 2 (capacity) only: no price, no warranty.
DELIVERABLE_PARTIAL = (
    "RainTank RT-500 spec sheet. The RainTank RT-500 is a rainwater "
    "tank for small farms with a capacity of 500 litres, collecting "
    "roof runoff for dry-season irrigation. The RainTank RT-500 body "
    "is moulded in one piece and the 500 litres capacity suits a "
    "single household plot. Price and warranty details will be "
    "confirmed in a later revision of this spec sheet."
)

FAIL_SPEC = (
    "Write a spec sheet for a solar lantern for night markets. The "
    "spec sheet must include exactly these four items: (1) the product "
    "name SolarLantern SL-9; (2) a brightness of 900 lumens; (3) a "
    "price of 59 USD; (4) a battery life of 12 hours."
)
FAIL_CRITERIA = (
    "Four equal criteria, each worth exactly 2500 payout_bps: item 1 "
    "the product name SolarLantern SL-9 appears; item 2 the brightness "
    "900 lumens appears; item 3 the price 59 USD appears; item 4 the "
    "battery life 12 hours appears. payout_bps must equal 2500 "
    "multiplied by the number of these four items that appear in the "
    "deliverable. All four items is PASS at 10000 bps. No items is "
    "FAIL at 0 bps. One, two or three items is PARTIAL at 2500, 5000 "
    "or 7500 bps respectively."
)
DELIVERABLE_FAILCLEAN = (
    "A short note about moonlight over the harbour at midnight. The "
    "fishing boats rock gently, the water carries silver threads, and "
    "the night watchman hums an old song while the tide goes out."
)


def sha(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def load_or_create_isolated(name):
    path = os.path.join(ISO_DIR, f"agentescrow-isolated-{name}.key")
    if os.path.exists(path):
        with open(path, encoding="utf-8") as fh:
            return create_account(fh.read().strip())
    acct = create_account()  # fresh ephemeral test wallet
    # eth_account exposes the key; persist outside the repo, 0600, never print.
    key = acct.key.hex() if hasattr(acct, "key") else None
    if not key:
        raise RuntimeError("cannot persist isolated wallet key")
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as fh:
        fh.write(key + "\n")
    os.chmod(path, stat.S_IRUSR | stat.S_IWUSR)
    return acct


def main() -> int:
    with open(MAIN_KEY, encoding="utf-8") as fh:
        main_acct = create_account(fh.read().strip())
    assert main_acct.address.lower() == EXPECTED_MAIN.lower()
    buyer_acct = load_or_create_isolated("buyer")
    seller_acct = load_or_create_isolated("seller")
    accounts = {"main": main_acct, "buyer": buyer_acct, "seller": seller_acct}
    clients = {k: create_client(chain=studionet, account=v)
               for k, v in accounts.items()}

    log, txs, deltas = [], [], {}

    def note(line):
        print(line, flush=True)
        log.append(line)

    def fees():
        est = clients["main"].estimate_transaction_fees()
        return {"distribution": est["distribution"],
                "feeValue": est["feeValue"]}

    def wait_final(tx):
        for attempt in range(12):
            try:
                return clients["main"].wait_for_transaction_receipt(
                    tx, wait_until="finalized", retries=300)
            except Exception as e:
                print(f"wait retry {attempt+1} for {tx}: {str(e)[:120]}",
                      flush=True)
                time.sleep(10)
        raise RuntimeError(f"could not confirm finalization of {tx}")

    def record(label, tx, kind, receipt):
        note(f"{label}: tx={tx} status={receipt.get('status')} "
             f"result={receipt.get('result')}")
        if tx not in {t["tx"] for t in txs}:
            txs.append({"label": label, "tx": tx, "kind": kind,
                        "status": str(receipt.get("status")),
                        "result": str(receipt.get("result"))})

    def write(label, fn, args, value=0, who="buyer", kind="flow"):
        last = None
        for attempt in range(10):
            try:
                tx = clients[who].write_contract(
                    address=CONTRACT, function_name=fn, args=args,
                    account=accounts[who], value=value, fees=fees())
                break
            except Exception as e:
                last = e
                if "nonce" in str(e).lower():
                    note(f"{label}: nonce contention, retry {attempt+1}")
                    time.sleep(8)
                    clients[who] = create_client(
                        chain=studionet, account=accounts[who])
                    continue
                raise
        else:
            raise RuntimeError(f"write failed after nonce retries: {last}")
        receipt = wait_final(tx)
        record(label, tx, kind, receipt)
        return tx

    def read(fn, args):
        out = clients["main"].read_contract(
            address=CONTRACT, function_name=fn, args=args, account=main_acct)
        note(f"read {fn}{args} -> {out}")
        return out

    def balance(addr):
        bal = int(clients["main"].get_balance(addr))
        note(f"balance {addr} -> {bal}")
        return bal

    def get_job(jid):
        out = read("get_job", [jid])
        return json.loads(out) if out else None

    def get_verdict(jid):
        out = read("get_verdict", [jid])
        return json.loads(out) if out else None

    note(f"contract: {CONTRACT}")
    note(f"main (adjudication trigger) wallet: {main_acct.address}")
    note(f"isolated buyer wallet: {buyer_acct.address}")
    note(f"isolated seller wallet: {seller_acct.address}")
    note(f"main balance start: {balance(main_acct.address)}")

    # Fund isolated wallets once (only if short): buyer locks
    # 0.04 + 0.03 GEN plus fees; seller only pays submit fees.
    for who, need, topup in (("buyer", 75_000_000_000_000_000,
                              90_000_000_000_000_000),
                             ("seller", 5_000_000_000_000_000,
                              10_000_000_000_000_000)):
        bal = balance(accounts[who].address)
        if bal < need:
            # Plain signed EVM-layer transfer of test GEN (gasPrice 0 on
            # Studionet); credits the same balance settlement pays into.
            client = clients["main"]
            tx = None
            for attempt in range(15):
                raw_tx = {
                    "to": accounts[who].address, "value": topup,
                    "gas": 21000, "gasPrice": int(client.gas_price),
                    "nonce": int(client.get_transaction_count(
                        main_acct.address)),
                    "chainId": int(client.chain_id),
                }
                signed = main_acct.sign_transaction(raw_tx)
                try:
                    tx = client.send_raw_transaction(signed.raw_transaction)
                    break
                except Exception as e:
                    if "nonce" in str(e).lower():
                        note(f"fund {who}: nonce contention, "
                             f"retry {attempt+1}")
                        time.sleep(6)
                        continue
                    raise
            if tx is None:
                raise RuntimeError(f"funding {who} failed after retries")
            tx = tx.hex() if hasattr(tx, "hex") else str(tx)
            if not tx.startswith("0x"):
                tx = "0x" + tx
            for _ in range(40):
                try:
                    receipt = client.get_transaction_receipt(tx)
                    break
                except Exception:
                    time.sleep(3)
            else:
                raise RuntimeError(f"funding tx {tx} never confirmed")
            assert int(receipt.get("status")) == 1, receipt
            record(f"fund isolated {who} wallet {topup} wei test GEN",
                   tx, "flow", {"status": receipt.get("status"),
                                "result": "funded"})
            balance(accounts[who].address)

    def run_job(jid, amount, spec, criteria, deliverable,
                expect_outcome, expect_bps):
        if not get_job(jid):
            write(f"create job {jid} lock {amount} wei", "create_job",
                  [jid, seller_acct.address, spec, criteria, 86400],
                  value=amount, who="buyer")
        job = get_job(jid)
        assert job["conserved"], job
        if job["status"] == "OPEN":
            write(f"submit deliverable {jid}", "submit_deliverable",
                  [jid, f"https://example.com/agentescrow/{jid}",
                   deliverable, sha(deliverable)], who="seller")
        verdict = get_verdict(jid)
        if not verdict:
            # Measurement window: isolated buyer/seller send nothing;
            # the main wallet triggers adjudication (permissionless).
            buyer_before = balance(buyer_acct.address)
            seller_before = balance(seller_acct.address)
            for attempt in range(1, 9):
                write(f"adjudicate {jid} attempt {attempt}", "adjudicate",
                      [jid], who="main", kind="verdict")
                verdict = get_verdict(jid)
                if verdict:
                    break
                note(f"{jid} no verdict yet after attempt {attempt} "
                     "(validator disagreement; isolated balances untouched)")
            if not verdict:
                raise RuntimeError(f"no verdict for {jid} after 8 attempts")
            buyer_after = balance(buyer_acct.address)
            seller_after = balance(seller_acct.address)
            deltas[jid] = {
                "buyer_before_wei": buyer_before,
                "buyer_after_wei": buyer_after,
                "buyer_delta_wei": buyer_after - buyer_before,
                "seller_before_wei": seller_before,
                "seller_after_wei": seller_after,
                "seller_delta_wei": seller_after - seller_before,
            }
            note(f"{jid} isolated buyer delta: "
                 f"{buyer_after - buyer_before} wei "
                 f"(expected refund {verdict['refund_wei']})")
            note(f"{jid} isolated seller delta: "
                 f"{seller_after - seller_before} wei "
                 f"(expected release {verdict['release_wei']})")
            assert buyer_after - buyer_before == verdict["refund_wei"], \
                deltas[jid]
            assert seller_after - seller_before == verdict["release_wei"], \
                deltas[jid]
        note(f"{jid} verdict: outcome={verdict['outcome']} "
             f"payout_bps={verdict['payout_bps']} "
             f"release={verdict['release_wei']} refund={verdict['refund_wei']} "
             f"digest={verdict['verdict_digest']} "
             f"quote_spec={verdict['quote_spec']!r} "
             f"quote_deliverable={verdict['quote_deliverable']!r}")
        assert verdict["outcome"] == expect_outcome, verdict
        assert verdict["payout_bps"] == expect_bps, verdict
        assert verdict["locked_wei"] == amount, verdict
        assert verdict["release_wei"] == amount * expect_bps // 10000
        assert verdict["refund_wei"] == amount - verdict["release_wei"]
        assert verdict["quote_spec"] in spec + "\n" + criteria, verdict
        assert verdict["quote_deliverable"] in deliverable, verdict
        job = get_job(jid)
        assert job["status"] == "SETTLED" and job["conserved"], job
        assert job["released"] == verdict["release_wei"], job
        assert job["refunded"] == verdict["refund_wei"], job
        assert job["held"] == 0, job
        return verdict

    jid_partial = f"ae-partial-{SUFFIX}"
    run_job(jid_partial, 40_000_000_000_000_000, PARTIAL_SPEC,
            PARTIAL_CRITERIA, DELIVERABLE_PARTIAL, "PARTIAL", 5000)

    jid_failclean = f"ae-failclean-{SUFFIX}"
    run_job(jid_failclean, 30_000_000_000_000_000, FAIL_SPEC,
            FAIL_CRITERIA, DELIVERABLE_FAILCLEAN, "FAIL", 0)

    stats = json.loads(read("get_stats", []))
    note(f"final stats: {stats}")
    assert (stats["total_released_wei"] + stats["total_refunded_wei"]
            + stats["total_held_wei"] == stats["total_locked_wei"]), stats
    note(f"conservation: locked={stats['total_locked_wei']} = "
         f"released={stats['total_released_wei']} + "
         f"refunded={stats['total_refunded_wei']} + "
         f"held={stats['total_held_wei']}")

    # Merge into the shared evidence file (dedupe by tx / job id).
    ev_path = os.path.join(ROOT, "docs", "demo-evidence.json")
    with open(ev_path, encoding="utf-8") as fh:
        evidence = json.load(fh)
    assert evidence["contract"].lower() == CONTRACT.lower()
    known = {t["tx"] for t in evidence["txs"]}
    evidence["txs"].extend(t for t in txs if t["tx"] not in known)
    for jid in (jid_partial, jid_failclean):
        if jid not in evidence["jobs"]:
            evidence["jobs"].append(jid)
    evidence["stats"] = stats
    evidence["isolated_wallets"] = {
        "buyer": buyer_acct.address, "seller": seller_acct.address,
        "adjudication_trigger": main_acct.address,
        "note": ("fresh isolated wallets funded once from the main test "
                 "wallet; neither sent a transaction during adjudication, "
                 "so balance deltas equal settlement amounts exactly"),
    }
    evidence.setdefault("balance_deltas", {}).update(deltas)
    with open(ev_path, "w", encoding="utf-8") as fh:
        json.dump(evidence, fh, indent=2)
    with open(os.path.join(ROOT, "tests",
                           "studionet-partial-transcript.txt"),
              "w", encoding="utf-8") as fh:
        fh.write("\n".join(log) + "\n")
    note(f"merged evidence: {len(evidence['txs'])} txs, "
         f"{len(evidence['jobs'])} jobs")
    return 0


if __name__ == "__main__":
    sys.exit(main())
