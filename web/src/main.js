import { createClient } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import { CONTRACT, BUYER, SELLER, EXPLORER, JOBS, STEPS, TXS } from "./data.js";

const $ = (s) => document.querySelector(s);
const chain = { ...studionet, rpcUrls: { default: { http: ["https://studio.genlayer.com/api"] } } };
const readClient = createClient({ chain });
let account = null;
let writeClient = null;

const short = (a) => a ? `${a.slice(0, 8)}…${a.slice(-6)}` : "";
const gen = (wei) => `${(Number(BigInt(wei)) / 1e18).toLocaleString("en-US", { maximumFractionDigits: 6 })} GEN`;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function toast(msg, error = false) {
  const t = $("#toast");
  t.textContent = msg;
  t.className = error ? "error" : "";
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.add("hidden"), 12000);
}
async function read(fn, args = []) {
  const r = await readClient.readContract({ address: CONTRACT, functionName: fn, args });
  return typeof r === "string" && (r.startsWith("{") || r.startsWith("[")) ? JSON.parse(r) : r;
}
$("#contract-link").textContent = CONTRACT;
$("#contract-link").href = `${EXPLORER}/address/${CONTRACT}`;

// ---------- navigation ----------
const TITLES = {
  overview: ["Overview", "Escrow that pays for results, graded by consensus."],
  jobs: ["Job board", "Live jobs read straight from the contract."],
  verdicts: ["Verdicts", "PASS / PARTIAL / FAIL with verbatim-grounded quotes."],
  act: ["Escrow actions", "Create, deliver, adjudicate — real wallet signing."],
  txs: ["Transactions", "The full Studionet demo ledger, negatives included."],
  how: ["How it works", "Sealed spec in, deterministic settlement out."],
};
function goto(view) {
  document.querySelectorAll(".view").forEach((v) => v.classList.add("hidden"));
  $(`#view-${view}`).classList.remove("hidden");
  document.querySelectorAll("#nav button").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  $("#page-title").textContent = TITLES[view][0];
  $("#page-sub").textContent = TITLES[view][1];
  location.hash = view;
  window.scrollTo(0, 0);
}
document.querySelectorAll("#nav button").forEach((b) => b.onclick = () => goto(b.dataset.view));
document.querySelectorAll("[data-goto]").forEach((b) => b.onclick = () => goto(b.dataset.goto));
if (TITLES[location.hash.slice(1)]) goto(location.hash.slice(1));

// ---------- wallet ----------
async function connect() {
  if (!window.ethereum) { toast("No injected wallet found. Install MetaMask, then connect again.", true); return; }
  try {
    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
    account = accounts[0];
    writeClient = createClient({ chain, account, provider: window.ethereum });
    await writeClient.connect("studionet");
    $("#connect-btn").textContent = short(account);
    const badge = $("#role-badge");
    badge.classList.remove("hidden");
    const me = account.toLowerCase();
    badge.textContent = me === BUYER.toLowerCase() ? "Demo buyer wallet"
      : me === SELLER.toLowerCase() ? "Demo seller wallet" : "Connected wallet";
    toast(`Connected ${account} on GenLayer Studionet.`);
    window.ethereum.on?.("accountsChanged", () => location.reload());
    window.ethereum.on?.("chainChanged", () => location.reload());
  } catch (e) { toast(`Connect failed: ${e.message || e}`, true); }
}
$("#connect-btn").onclick = connect;

async function sign(label, fn, args, value = 0n) {
  if (!writeClient) { await connect(); if (!writeClient) return; }
  const log = $("#tx-log");
  if (log.querySelector(".muted")) log.innerHTML = "";
  const line = document.createElement("p");
  line.textContent = `${label}: waiting for wallet signature…`;
  log.prepend(line);
  try {
    const hash = await writeClient.writeContract({ address: CONTRACT, functionName: fn, args, value });
    line.innerHTML = `${esc(label)}: submitted <a target="_blank" rel="noreferrer" href="${EXPLORER}/tx/${hash}">${short(hash)}</a> — waiting for acceptance…`;
    const receipt = await readClient.waitForTransactionReceipt({ hash, status: "ACCEPTED", retries: 120, interval: 5000 }).catch(() => null);
    line.innerHTML = `${esc(label)}: <a target="_blank" rel="noreferrer" href="${EXPLORER}/tx/${hash}">${short(hash)}</a> ${receipt ? "accepted by consensus" : "submitted (check explorer for final status)"}.`;
    toast(`${label} submitted: ${hash}`);
    refresh();
  } catch (e) {
    line.textContent = `${label}: failed — ${e.message || e}`;
    toast(`${label} failed: ${e.message || e}`, true);
  }
}
const fd = (form) => Object.fromEntries(new FormData(form).entries());
const toWei = (g) => BigInt(Math.round(Number(g) * 1e6)) * 10n ** 12n;
async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

$("#form-create").onsubmit = (e) => { e.preventDefault(); const f = fd(e.target);
  sign("create_job", "create_job", [f.job_id.trim(), f.seller.trim(), f.spec.trim(), f.criteria.trim(), f.weights.trim(), BigInt(f.window), BigInt(f.adj_window)], toWei(f.amount)); };
$("#form-submit").onsubmit = async (e) => { e.preventDefault(); const f = fd(e.target);
  const text = f.text.trim();
  sign("submit_deliverable", "submit_deliverable", [f.job_id.trim(), f.url.trim(), text, await sha256Hex(text)]); };
$("#form-adjudicate").onsubmit = (e) => { e.preventDefault(); const f = fd(e.target);
  sign("adjudicate", "adjudicate", [f.job_id.trim()]); };
$("#form-close").onsubmit = (e) => { e.preventDefault(); const f = fd(e.target);
  const which = e.submitter?.value || "cancel";
  if (which === "cancel") sign("cancel_job", "cancel_job", [f.job_id.trim()]);
  else if (which === "timeout") sign("refund_after_consensus_timeout", "refund_after_consensus_timeout", [f.job_id.trim()]);
  else sign("expire_job", "expire_job", [f.job_id.trim()]); };

// ---------- calculator ----------
function calc() {
  const amount = Number($("#calc-amount").value) || 0;
  const bps = Number($("#calc-bps").value);
  const release = amount * bps / 10000;
  $("#calc-release").textContent = `${release.toFixed(6)} GEN`;
  $("#calc-refund").textContent = `${(amount - release).toFixed(6)} GEN`;
  $("#calc-bps-label").textContent = `${bps} bps · ${bps === 10000 ? "PASS" : bps === 0 ? "FAIL" : "PARTIAL"}`;
}
$("#calc-amount").oninput = calc;
$("#calc-bps").oninput = calc;
calc();

// ---------- live reads ----------
function pillFor(job) {
  if (job.status === "SETTLED") return `<span class="pill ${job.outcome.toLowerCase()}">${esc(job.outcome)} · ${esc(job.payout_bps)} bps</span>`;
  return `<span class="pill ${job.status.toLowerCase().replaceAll("_", "-")}">${esc(job.status)}</span>`;
}
function splitBar(job) {
  const locked = Number(BigInt(job.locked_wei)) || 1;
  const pct = (w) => Math.max(0, Number(BigInt(w)) / locked * 100);
  return `<div class="split-bar"><i class="rel" style="width:${pct(job.released)}%"></i><i class="ref" style="width:${pct(job.refunded)}%"></i><i class="held" style="width:${pct(job.held)}%"></i></div>`;
}
function jobCard(job) {
  return `<article class="card job-card"><h3>${esc(job.job_id)} ${pillFor(job)}</h3>
    <dl class="kv">
      <dt>Escrow locked</dt><dd>${gen(job.locked_wei)}</dd>
      <dt>Released / refunded / held</dt><dd>${gen(job.released)} / ${gen(job.refunded)} / ${gen(job.held)}</dd>
      <dt>Buyer</dt><dd>${esc(job.buyer)}</dd>
      <dt>Seller</dt><dd>${esc(job.seller)}</dd>
      <dt>Criterion weights (bps)</dt><dd>${esc((job.criteria_weights_bps || []).join(" + "))}${job.criteria_met ? ` · met: ${esc(job.criteria_met.map((m) => m ? "yes" : "no").join(" / "))}` : ""}</dd>
      ${job.adjudication_deadline_at ? `<dt>Adjudication deadline</dt><dd>${esc(new Date(Number(job.adjudication_deadline_at) * 1000).toISOString())}</dd>` : ""}
      <dt>Conserved</dt><dd>${job.conserved ? "yes — held + released + refunded = locked" : "check on-chain record"}</dd>
      <dt>Snapshot hash</dt><dd>${esc(job.snapshot_sha256)}</dd>
      ${job.fingerprint ? `<dt>Deliverable fingerprint</dt><dd>${esc(job.fingerprint)}</dd>` : ""}
    </dl>
    ${splitBar(job)}
    <details><summary>Sealed spec &amp; acceptance criteria</summary>
      <blockquote class="spec">${esc(job.spec_text)}\n\n${esc(job.criteria_text)}</blockquote></details>
    ${job.deliverable_text ? `<details><summary>Submitted deliverable</summary>
      <blockquote>${esc(job.deliverable_text)}</blockquote>
      <p class="muted small" style="margin-top:8px">URL: ${esc(job.deliverable_url)} · SHA-256 ${esc(job.deliverable_sha256)}</p></details>` : ""}
  </article>`;
}
function verdictCard(v, job) {
  if (!v) return `<article class="card job-card"><h3>${esc(job.job_id)} ${pillFor(job)}</h3>
    <p>No consensus verdict — this job ${job.status === "CANCELLED" ? "was cancelled before delivery and refunded in full"
      : job.status === "EXPIRED" ? "expired with no submission and refunded in full"
      : job.status === "TIMEOUT_REFUNDED" ? "was submitted but consensus did not settle inside the sealed adjudication window, so the consensus-timeout refund returned the full escrow to the buyer"
      : "has not been adjudicated"}.</p></article>`;
  return `<article class="card job-card"><h3>${esc(v.job_id)} <span class="pill ${v.outcome.toLowerCase()}">${esc(v.outcome)} · ${esc(v.payout_bps)} bps</span></h3>
    <dl class="kv">
      <dt>Locked</dt><dd>${gen(v.locked_wei)}</dd>
      <dt>Released to seller</dt><dd>${gen(v.release_wei)}</dd>
      <dt>Refunded to buyer</dt><dd>${gen(v.refund_wei)}</dd>
      <dt>Criteria met / weights</dt><dd>${esc((v.criteria_met || []).map((m, i) => `${m ? "met" : "not met"} (${(v.criteria_weights_bps || [])[i]} bps)`).join(" · "))} → derived ${esc(v.payout_bps)} bps</dd>
      <dt>Verdict digest</dt><dd>${esc(v.verdict_digest)}</dd>
    </dl>
    ${splitBar(job)}
    <p class="quote-label">Verbatim from sealed spec / criteria</p>
    <blockquote class="spec">“${esc(v.quote_spec)}”</blockquote>
    <p class="quote-label">Verbatim from deliverable</p>
    <blockquote>“${esc(v.quote_deliverable)}”</blockquote>
    <p class="quote-label">Validator reasoning</p>
    <p style="margin-top:8px">${esc(v.reason)}</p>
  </article>`;
}
async function refresh() {
  try {
    const [version, stats, ...rest] = await Promise.all([
      read("get_protocol_version"), read("get_stats"),
      ...JOBS.map((id) => read("get_job", [id])),
      ...JOBS.map((id) => read("get_verdict", [id])),
    ]);
    const jobs = rest.slice(0, JOBS.length).filter(Boolean);
    const verdicts = rest.slice(JOBS.length);
    const locked = Number(BigInt(stats.total_locked_wei)) || 1;
    const pct = (w) => Math.max(0, Number(BigInt(w)) / locked * 100);
    $("#live-stats").innerHTML = `
      <div class="kpi"><b>${gen(stats.total_locked_wei)}</b><span>Total locked</span></div>
      <div class="kpi"><b>${gen(stats.total_released_wei)}</b><span>Released to sellers</span></div>
      <div class="kpi"><b>${gen(stats.total_refunded_wei)}</b><span>Refunded to buyers</span></div>
      <div class="kpi"><b>${stats.jobs_settled} settled / ${stats.jobs_refunded} refunded</b><span>${stats.jobs_created} jobs · ${esc(version)}</span></div>`;
    $("#cons-released").style.width = `${pct(stats.total_released_wei)}%`;
    $("#cons-refunded").style.width = `${pct(stats.total_refunded_wei)}%`;
    $("#cons-held").style.width = `${pct(stats.total_held_wei)}%`;
    $("#cons-line").textContent =
      `${gen(stats.total_held_wei)} held + ${gen(stats.total_released_wei)} released + ${gen(stats.total_refunded_wei)} refunded = ${gen(stats.total_locked_wei)} locked`;
    $("#job-board").innerHTML = jobs.map(jobCard).join("") || `<p class="muted">No jobs read yet.</p>`;
    $("#verdict-board").innerHTML = jobs.map((job, i) => verdictCard(verdicts[JOBS.indexOf(job.job_id)], job)).join("");
  } catch (e) {
    $("#live-stats").innerHTML = `<p class="muted">Live read failed: ${esc(e.message || e)}. The demo ledger below is still verifiable on the explorer.</p>`;
  }
}
refresh();

// ---------- static boards ----------
$("#tx-table tbody").innerHTML = TXS.map(([label, tx, kind, result]) =>
  `<tr><td>${esc(label)}</td><td><a class="mono" target="_blank" rel="noreferrer" href="${EXPLORER}/tx/${tx}">${short(tx)}</a></td>
   <td><span class="kind ${esc(kind)}">${esc(kind)}</span></td><td>${esc(result)}</td></tr>`).join("");
$("#steps").innerHTML = STEPS.map(([title, body], i) =>
  `<article class="card"><p class="step-num">STEP ${i + 1}</p><h3>${esc(title)}</h3><p>${esc(body)}</p></article>`).join("");
