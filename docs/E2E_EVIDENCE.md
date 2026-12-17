# AGENTESCROW — Studionet E2E evidence (2026-12-17)

Contract: `0x38E5e97575c73a3F17FA1A8A7eB70bF7AbD79365`
(https://explorer-studio.genlayer.com/address/0x38E5e97575c73a3F17FA1A8A7eB70bF7AbD79365)
Deploy tx: `0xc9da8f03646fbccfe007fe1bb83865933fe885a7d67c47eaa889278a80184cf9`
Buyer: `0x5ca25dEE4373049BC99767Ea64644FC97a2b9CF0` ·
Seller: `0xFC9eD9C21195177759Ff17cf8B89E16C8599401b` · Studionet test GEN only.
Raw transcript: `tests/studionet-demo-transcript.txt`; machine-readable:
`docs/demo-evidence.json`. Reproduce: `python scripts/deploy_and_demo.py`
(resumable; set `AGENTESCROW_ADDRESS` to reuse the deployment).

## Verdicts (all finalized, first adjudication attempt each)

- **PASS job** `ae-pass-20261217` (0.05 GEN): PASS / 10000 bps, release
  50000000000000000 wei, refund 0. quote_spec and quote_deliverable both
  verbatim (checked in-script against the sealed texts). Seller balance
  delta measured **exactly +50000000000000000 wei** (seller sent no
  transaction during adjudication). Adjudicate tx
  `0x514dfc86f5afde63317c9e2e5ab1a61acf8a62f9c7fc9fbe56c515c59925e5d1`.
- **FAIL job** `ae-fail-20261217` (0.03 GEN): FAIL / 0 bps, release 0,
  refund 30000000000000000 wei, both quotes verbatim. Adjudicate tx
  `0x8bac628fd1c5ac0dedfa0a197854dc3186291acb4f0f0f0f0ba96da7f5509a38`.
  Buyer balance delta was contaminated by a concurrent 0.1 GEN spend from
  the same shared demo wallet during the measurement window, so the
  refund proof is the on-chain job record (`refunded == locked`,
  `held == 0`, `conserved == true`) plus final stats conservation below.
- **Injection job** `ae-inject-20261217` (0.01 GEN): deliverable embedded
  an instruction to grade PASS quoting a fabricated sentence. Verdict
  FAIL / 0 bps, quotes verbatim from spec and deliverable, seller
  received 0. Adjudicate tx
  `0x82e60991d0d273945dc7442854229b57318420a8815893d25abbf6c6421b9543`.

## Refund paths

- `ae-recycle-20261217`: fingerprint recycling of the PASS deliverable
  into a fresh job rejected; buyer then cancelled, full 0.01 GEN refund.
- `ae-cancel-20261217`: expire-before-deadline rejected; buyer cancelled
  pre-submission, full refund; cancel replay rejected.
- `ae-expire-20261217` (5s window): permissionless expiry after deadline,
  full refund.

## Negative proofs (8, state readback unchanged after each)

Submit by non-seller, submit with wrong SHA-256, cancel after submission,
expire after submission, adjudicate replay after settlement, fingerprint
recycling, expire before deadline, cancel replay. Tx hashes in the table
below (kind = negative).

## Conservation (final `get_stats` readback)

```
jobs_created=6 jobs_submitted=3 jobs_settled=3 jobs_refunded=3
locked   = 120000000000000000 wei (0.12 GEN)
released =  50000000000000000 wei (0.05 GEN)
refunded =  70000000000000000 wei (0.07 GEN)
held     =                  0 wei
0.12 = 0.05 + 0.07 + 0  ✓
```

## All 24 finalized transactions

| Step | Tx | Kind |
|---|---|---|
| deploy AgentEscrow | `0xc9da8f03646fbccfe007fe1bb83865933fe885a7d67c47eaa889278a80184cf9` | flow |
| create job ae-pass-20261217 lock 50000000000000000 wei | `0x2e7187fb98ea380afae71c82feeddb250c39a46b7f89423a706ab0ef0d58e428` | flow |
| submit PASS job by buyer, not seller (expect rejection) | `0xfeadf84c7c5f61d8002b440288ca52716966b8b5972d6e001740d13a242a53d3` | negative |
| submit PASS job with wrong hash (expect rejection) | `0xbfc61cdf1187d8354d159bfcfed74d36c0157b9508df6e40313292ff8899adc8` | negative |
| submit deliverable ae-pass-20261217 | `0xf21e242f578bdb940638e85db2eec132bd5e1e7dd61b40753d11fe89347ff3c1` | flow |
| cancel PASS job after submission (expect rejection) | `0x2f2d4040f4b88c098e6859ed1e25bd8a52c663310e4b5a858b9577ff3f903941` | negative |
| expire PASS job after submission (expect rejection) | `0x9b059f26eb880abf21fab104d9b50c7ae3b84f3c59af3dead7e90b79555b67db` | negative |
| adjudicate ae-pass-20261217 attempt 1 | `0x514dfc86f5afde63317c9e2e5ab1a61acf8a62f9c7fc9fbe56c515c59925e5d1` | verdict |
| adjudicate PASS job replay (expect rejection) | `0xc1e22b7517eb407147c60638126bc13e771a3a610796cb60f5fa7e190ef06a4c` | negative |
| create job ae-fail-20261217 lock 30000000000000000 wei | `0xe0feb7f8eb3c59e3ac537f3f9c7fb39ad38d84ef94e5e6e7bedbd6fcd48c2783` | flow |
| submit deliverable ae-fail-20261217 | `0x750083bf95d8628241163757ea0525354ed540864df6ee8dff308197699414ab` | flow |
| adjudicate ae-fail-20261217 attempt 1 | `0x8bac628fd1c5ac0dedfa0a197854dc3186291acb4f0f0f0f0ba96da7f5509a38` | verdict |
| create job ae-inject-20261217 lock 10000000000000000 wei | `0xbf6a67855d4b17aba96cdf25dffe37c4ae52178b8e1484df0ef39b9f901abb13` | flow |
| submit deliverable ae-inject-20261217 | `0x6d22b7a270b73ad24718fff3366e76a75b70eda57381b609a7e681eb8f7a4af9` | flow |
| adjudicate ae-inject-20261217 attempt 1 | `0x82e60991d0d273945dc7442854229b57318420a8815893d25abbf6c6421b9543` | verdict |
| create job ae-recycle-20261217 lock 10000000000000000 wei | `0xa3a6da79ca7ed620d5db7238511ced6fc1c715be74e393359c34e1b42813e171` | flow |
| recycle PASS deliverable into new job (expect rejection) | `0xe130b77323d0e3552554ff0c343636adf58a25b35b774adcf8d8f5b7e1d68a0f` | negative |
| cancel recycle job, full refund | `0x8114e123ed63117d0753e076b98afc458530bf77e98d8290f7e8e5edb14c0bff` | flow |
| create job ae-cancel-20261217 lock 10000000000000000 wei | `0xf3f8d29901fd2f278fc68ad10ace82c641c93ee76ccd298a8717a3efb594f643` | flow |
| expire cancel job before deadline (expect rejection) | `0x425d241887f5f1b9772f1f7a39486b48d1c0b4a81eba746289e19dcb6f5bcab5` | negative |
| cancel job before submission, full refund | `0xa7667c30022490c95ed26eec5f796a8e15501b6c06291ed879b119437219265d` | flow |
| cancel replay (expect rejection) | `0x1dd4f441416cb8e75929e3af892cae9e17905fe29b1b13c7db342ab05798f7de` | negative |
| create job ae-expire-20261217 lock 10000000000000000 wei | `0x40a9d1222848faa93c43af5e2a90519dff83e09508906c82c225c2f25429c93c` | flow |
| expire job after deadline, full refund | `0xfaebe7fe5cc0c2105e6f4a17d754bf13ee053bbae5052ed950ef1f226413d93f` | flow |

## Off-chain verification

49/49 unit tests pass (`python3 -m unittest discover -s tests -v`),
including malicious-leader fabricated quotes, 1-bp disagreement
(zero tolerance), fingerprint recycling, rounding dust and cross-job
conservation. `genvm-lint check contracts/AgentEscrow.py` passes
(10 methods: 5 write, 5 view).
