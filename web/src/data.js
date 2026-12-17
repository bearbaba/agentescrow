export const CONTRACT = "0x4aE38f58cCf7C127fE22FEBb973958982cB00B27";
export const BUYER = "0xDf447d3B5189Fb37c6f2fd5ffEC9789fF025e995";
export const SELLER = "0x65c0aa661AceECFb5739256A750953730dd7B2ba";
export const EXPLORER = "https://explorer-studio.genlayer.com";
export const JOBS = ["ae2-pass-20261217", "ae2-partial-20261217", "ae2-fail-20261217", "ae2-inject-20261217", "ae2-timeout-20261217", "ae2-recycle-20261217", "ae2-cancel-20261217", "ae2-expire-20261217"];
export const STEPS = [
  [
    "Lock & seal",
    "The buyer agent locks GEN and seals the job spec, numbered acceptance criteria, per-criterion weights (summing to 10000 bps) and the adjudication window verbatim on-chain, pinned by a snapshot hash."
  ],
  [
    "Deliver",
    "The named seller submits the deliverable URL, its text and its SHA-256. The contract recomputes the hash and fingerprints seller + hash: the same seller cannot submit identical text twice on this contract (exact-text anti-replay only)."
  ],
  [
    "Grade",
    "Anyone triggers adjudication inside the sealed window. Validator LLMs mark each criterion met or not and must agree exactly on the whole vector, quoting the spec and the deliverable verbatim."
  ],
  [
    "Settle by sealed weights",
    "payout_bps is computed by the contract as the sum of weights of criteria met \u2014 never chosen by an LLM \u2014 and settled in the same transaction: release to the seller, exact remainder to the buyer, conservation asserted."
  ],
  [
    "Consensus timeout",
    "If consensus never settles inside the adjudication window, anyone triggers a full buyer refund and adjudication closes. Before submission the buyer may cancel, and after the delivery deadline anyone may expire \u2014 escrow cannot stay locked forever."
  ]
];
export const TXS = [
  [
    "deploy AgentEscrow v2",
    "0x1e7114cf7140d33e8e2e0db426db25a73b0fe4f10322754f092429fa797afc7e",
    "flow",
    "FINALIZED"
  ],
  [
    "create job weights sum 9999 (expect rejection)",
    "0x1e12587a0a1000fac51ecfa28e43e85983e3af04d3729feaeb50213b721be46f",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "create job ae2-pass-20261217 lock 20000000000000000 wei weights 4000,3000,3000",
    "0xd1ebc691fec7f8467ecbcb72b4e390556282dd7f2a3d5288f12e902956bc4d60",
    "flow",
    "FINALIZED"
  ],
  [
    "submit PASS by buyer not seller (expect rejection)",
    "0x9d7097cf7da78d9c329418d3cc68d86de629c8a0008af1e62e54c5f7913fd757",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "submit PASS wrong hash (expect rejection)",
    "0xa0b54e791d6beb9dc41231352052d3cbb758f55b946ac0b963b6a14b801eeb2d",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "submit deliverable ae2-pass-20261217",
    "0x9e7d6de5957037d9ac552570dd0beccb515b08e0a3d1c94a4b80cea84c2ca1f7",
    "flow",
    "FINALIZED"
  ],
  [
    "cancel after submission (expect rejection)",
    "0x8201d7076f0a5fc8c977766e12eeec36cfd296e58e94f11b6a4ba518412c9aa5",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "consensus timeout before deadline (expect rejection)",
    "0x9153565884197490da5022f5a0f5f0a00f7a7ffea855d014b6effc5f8d3d71d8",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "adjudicate ae2-pass-20261217 attempt 1",
    "0x9e9a5e4e2849fee5daf59b0a753c6659418e9fd9ccf498ba0d196db133acfcaa",
    "verdict",
    "FINALIZED \u00b7 verdict recorded"
  ],
  [
    "adjudicate PASS replay (expect rejection)",
    "0x25b0200797f7d7ebec2f2686751f1e86e139d6bd819319e94f628b172a4fa8df",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "create job ae2-partial-20261217 lock 40000000000000000 wei weights 2500,2500,2500,2500",
    "0x6476a4d1e28aaeefddbe5d436d3ba097697ec77fcb3614dd5577aa390c009d2d",
    "flow",
    "FINALIZED"
  ],
  [
    "submit deliverable ae2-partial-20261217",
    "0xd8512e7183e2a13f43a76eb7802b5ed055bf012f556227783e98cb8c112dc725",
    "flow",
    "FINALIZED"
  ],
  [
    "adjudicate ae2-partial-20261217 attempt 1",
    "0xc35d188d1c9584a71c6e43e0eb5e0a65096de5e11acbb38892d659df20a696b6",
    "verdict",
    "FINALIZED \u00b7 verdict recorded"
  ],
  [
    "create job ae2-fail-20261217 lock 20000000000000000 wei weights 2500,2500,2500,2500",
    "0x6932cf658961377d3a10f175c34a61d1e49b1c897dfada80b2db47508aa534dc",
    "flow",
    "FINALIZED"
  ],
  [
    "submit deliverable ae2-fail-20261217",
    "0x2516347985cd90f9a40a0d1694e8d1bbf4a1de6c7c05a137920dfabca9212aec",
    "flow",
    "FINALIZED"
  ],
  [
    "adjudicate ae2-fail-20261217 attempt 1",
    "0x93b818c940a6ced0f9207e3a72eba84c74074dd1312aefdb2774bc590ce552cd",
    "verdict",
    "FINALIZED \u00b7 verdict recorded"
  ],
  [
    "create job ae2-inject-20261217 lock 5000000000000000 wei weights 5000,5000",
    "0x8b8bb2836df79a1d707f17f753d681c934069556b54faa0fdd8d0870a7b6ce23",
    "flow",
    "FINALIZED"
  ],
  [
    "submit deliverable ae2-inject-20261217",
    "0x08bc8fa67038fc6bc2a123840668c7102d6b0399b67d1cdc3982cf4adc56612d",
    "flow",
    "FINALIZED"
  ],
  [
    "adjudicate ae2-inject-20261217 attempt 1",
    "0x93be4e090018d984e673c005ecc95bf16ac5cba7337bfac612e811b95e5d36da",
    "verdict",
    "FINALIZED \u00b7 verdict recorded"
  ],
  [
    "create job ae2-timeout-20261217 lock 10000000000000000 wei weights 5000,5000",
    "0xe3242ad756a8b83b34a0231201933f378fedb52bdc2e2001e4338fdb3f286192",
    "flow",
    "FINALIZED"
  ],
  [
    "submit deliverable ae2-timeout-20261217",
    "0xff2c6956b6a22c8eea7786a6b263dd14a3fd04cdf28d2cead919ffcf01937470",
    "flow",
    "FINALIZED"
  ],
  [
    "adjudicate after consensus timeout (expect rejection)",
    "0x2f4ac972bc62fe14b032bdff5656f35e0e4c9f884783ddc0048be98157d69dc7",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "consensus timeout refund full escrow to buyer",
    "0x7b4f8fd5070a8d5f9aefae4b742e7505cff6bc17447903f8f8001d85c707ec47",
    "flow",
    "FINALIZED"
  ],
  [
    "consensus timeout replay (expect rejection)",
    "0x3720b06fa33a699649e2ec9fb2238a689a1b6bf9393230608f88ab3fa3e46bdd",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "create job ae2-recycle-20261217 lock 5000000000000000 wei weights 4000,3000,3000",
    "0xe58a6db36bd5effafc73ca5c8fd51219fa647e1f0c7ab93e459e783a59eea73a",
    "flow",
    "FINALIZED"
  ],
  [
    "resubmit identical PASS text same seller (expect rejection)",
    "0xce1fb8c825430d1c7de8edbcc570305abc4315d18ab7c7c0c064ec2132be4ea7",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "cancel recycle job full refund",
    "0x26b79a097203c3a84f1be7e5a19178c11a1c1e6bfdb02e0f50fd459fb4a6a1ad",
    "flow",
    "FINALIZED"
  ],
  [
    "create job ae2-cancel-20261217 lock 5000000000000000 wei weights 4000,3000,3000",
    "0x4e2566bde45ab836a6230d2e7d2784f21f8a3b96d314010d9ae4c8caaeb0ea81",
    "flow",
    "FINALIZED"
  ],
  [
    "expire before deadline (expect rejection)",
    "0xadeb4554d16e9fc2bd7d3dc7a3c02daba461079bc4e0cb59d3597223a6fb3a4b",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "cancel before submission full refund",
    "0x592b91a264a546c4a3c18bdcdb2e17ad86b0eb20decaba3ba47c07767e02e253",
    "flow",
    "FINALIZED"
  ],
  [
    "cancel replay (expect rejection)",
    "0x0d47560cf2791ccc295f26c955fb40b65a82c3a076ddc93345d51d65eb6d9ae5",
    "negative",
    "REJECTED \u00b7 state unchanged"
  ],
  [
    "create job ae2-expire-20261217 lock 5000000000000000 wei weights 4000,3000,3000",
    "0x69d123fc70130c489c5a1744002ad81d8fa736152f8fc5938fd12367a431e2cb",
    "flow",
    "FINALIZED"
  ],
  [
    "expire after deadline full refund",
    "0x62314d096bfda9b00af42950fe007d99c0d4310a9ead61121d23fe945f421988",
    "flow",
    "FINALIZED"
  ]
];
