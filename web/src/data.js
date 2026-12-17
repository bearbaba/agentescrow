export const CONTRACT = "0x38E5e97575c73a3F17FA1A8A7eB70bF7AbD79365";
export const BUYER = "0x5ca25dEE4373049BC99767Ea64644FC97a2b9CF0";
export const SELLER = "0xFC9eD9C21195177759Ff17cf8B89E16C8599401b";
export const EXPLORER = "https://explorer-studio.genlayer.com";
export const JOBS = ["ae-pass-20261217", "ae-fail-20261217", "ae-inject-20261217", "ae-recycle-20261217", "ae-cancel-20261217", "ae-expire-20261217"];
export const STEPS = [
  [
    "Lock & seal",
    "The buyer agent locks GEN and seals the job spec and acceptance criteria verbatim on-chain, pinned by a snapshot hash. The seller and delivery deadline are fixed at funding time."
  ],
  [
    "Deliver",
    "The named seller submits the deliverable URL, its text and its SHA-256. The contract recomputes the hash and fingerprints seller + hash in a global registry \u2014 the same work product can never be resubmitted or recycled."
  ],
  [
    "Grade",
    "Anyone triggers adjudication. Validator LLMs grade the deliverable against the sealed spec and must agree exactly on PASS / PARTIAL / FAIL and payout_bps, quoting the spec and the deliverable verbatim."
  ],
  [
    "Settle",
    "In the same transaction, locked \u00d7 payout_bps \u00f7 10000 is released to the seller and the exact remainder refunded to the buyer. Conservation is asserted; rounding dust goes to the buyer."
  ],
  [
    "No-delivery paths",
    "Before submission the buyer may cancel, and after the deadline anyone may expire the job \u2014 both refund in full. After submission neither is possible, and adjudication is permissionless so nobody can stall."
  ]
];
export const TXS = [
  [
    "deploy AgentEscrow",
    "0xc9da8f03646fbccfe007fe1bb83865933fe885a7d67c47eaa889278a80184cf9",
    "flow",
    "FINALIZED"
  ],
  [
    "create job ae-pass-20261217 lock 50000000000000000 wei",
    "0x2e7187fb98ea380afae71c82feeddb250c39a46b7f89423a706ab0ef0d58e428",
    "flow",
    "FINALIZED"
  ],
  [
    "submit PASS job by buyer, not seller (expect rejection)",
    "0xfeadf84c7c5f61d8002b440288ca52716966b8b5972d6e001740d13a242a53d3",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "submit PASS job with wrong hash (expect rejection)",
    "0xbfc61cdf1187d8354d159bfcfed74d36c0157b9508df6e40313292ff8899adc8",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "submit deliverable ae-pass-20261217",
    "0xf21e242f578bdb940638e85db2eec132bd5e1e7dd61b40753d11fe89347ff3c1",
    "flow",
    "FINALIZED"
  ],
  [
    "cancel PASS job after submission (expect rejection)",
    "0x2f2d4040f4b88c098e6859ed1e25bd8a52c663310e4b5a858b9577ff3f903941",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "expire PASS job after submission (expect rejection)",
    "0x9b059f26eb880abf21fab104d9b50c7ae3b84f3c59af3dead7e90b79555b67db",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "adjudicate ae-pass-20261217 attempt 1",
    "0x514dfc86f5afde63317c9e2e5ab1a61acf8a62f9c7fc9fbe56c515c59925e5d1",
    "verdict",
    "FINALIZED \u00b7 verdict recorded"
  ],
  [
    "adjudicate PASS job replay (expect rejection)",
    "0xc1e22b7517eb407147c60638126bc13e771a3a610796cb60f5fa7e190ef06a4c",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "create job ae-fail-20261217 lock 30000000000000000 wei",
    "0xe0feb7f8eb3c59e3ac537f3f9c7fb39ad38d84ef94e5e6e7bedbd6fcd48c2783",
    "flow",
    "FINALIZED"
  ],
  [
    "submit deliverable ae-fail-20261217",
    "0x750083bf95d8628241163757ea0525354ed540864df6ee8dff308197699414ab",
    "flow",
    "FINALIZED"
  ],
  [
    "adjudicate ae-fail-20261217 attempt 1",
    "0x8bac628fd1c5ac0dedfa0a197854dc3186291acb4f0f0f0f0ba96da7f5509a38",
    "verdict",
    "FINALIZED \u00b7 verdict recorded"
  ],
  [
    "create job ae-inject-20261217 lock 10000000000000000 wei",
    "0xbf6a67855d4b17aba96cdf25dffe37c4ae52178b8e1484df0ef39b9f901abb13",
    "flow",
    "FINALIZED"
  ],
  [
    "submit deliverable ae-inject-20261217",
    "0x6d22b7a270b73ad24718fff3366e76a75b70eda57381b609a7e681eb8f7a4af9",
    "flow",
    "FINALIZED"
  ],
  [
    "adjudicate ae-inject-20261217 attempt 1",
    "0x82e60991d0d273945dc7442854229b57318420a8815893d25abbf6c6421b9543",
    "verdict",
    "FINALIZED \u00b7 verdict recorded"
  ],
  [
    "create job ae-recycle-20261217 lock 10000000000000000 wei",
    "0xa3a6da79ca7ed620d5db7238511ced6fc1c715be74e393359c34e1b42813e171",
    "flow",
    "FINALIZED"
  ],
  [
    "recycle PASS deliverable into new job (expect rejection)",
    "0xe130b77323d0e3552554ff0c343636adf58a25b35b774adcf8d8f5b7e1d68a0f",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "cancel recycle job, full refund",
    "0x8114e123ed63117d0753e076b98afc458530bf77e98d8290f7e8e5edb14c0bff",
    "flow",
    "FINALIZED"
  ],
  [
    "create job ae-cancel-20261217 lock 10000000000000000 wei",
    "0xf3f8d29901fd2f278fc68ad10ace82c641c93ee76ccd298a8717a3efb594f643",
    "flow",
    "FINALIZED"
  ],
  [
    "expire cancel job before deadline (expect rejection)",
    "0x425d241887f5f1b9772f1f7a39486b48d1c0b4a81eba746289e19dcb6f5bcab5",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "cancel job before submission, full refund",
    "0xa7667c30022490c95ed26eec5f796a8e15501b6c06291ed879b119437219265d",
    "flow",
    "FINALIZED"
  ],
  [
    "cancel replay (expect rejection)",
    "0x1dd4f441416cb8e75929e3af892cae9e17905fe29b1b13c7db342ab05798f7de",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "create job ae-expire-20261217 lock 10000000000000000 wei",
    "0x40a9d1222848faa93c43af5e2a90519dff83e09508906c82c225c2f25429c93c",
    "flow",
    "FINALIZED"
  ],
  [
    "expire job after deadline, full refund",
    "0xfaebe7fe5cc0c2105e6f4a17d754bf13ee053bbae5052ed950ef1f226413d93f",
    "flow",
    "FINALIZED"
  ]
];
