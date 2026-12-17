"""Assemble recorded frames + burned subtitles into the demo MP4."""
import json

sc = {s["name"]: s["t"] for s in json.load(open("raw/scenes.json"))}
fr = json.load(open("raw/frames.json"))
TRIM = max(0.0, sc["overview"] - 2.5)
END = sc["end"]
lines = []
for i, f in enumerate(fr):
    t = f["t"]
    nxt = fr[i + 1]["t"] if i + 1 < len(fr) else END
    if nxt <= TRIM:
        continue
    dur = nxt - max(t, TRIM)
    if dur <= 0:
        continue
    lines.append(f"file 'frames/{f['idx']:06d}.jpg'\nduration {dur:.3f}")
lines.append(lines[-2])
open("raw/concat.txt", "w").write("\n".join(lines))


def ts(x):
    x = max(0, x - TRIM)
    return f"{int(x // 3600)}:{int(x % 3600 // 60):02d}:{x % 60:05.2f}"


subs = [
    ("overview", "overview_features",
     "AGENTESCROW live — pay-for-result escrow for AI agents, read on-chain in real time."),
    ("overview_features", "calculator",
     "Sealed spec, exact-match grading, fingerprint lock against recycled work."),
    ("calculator", "jobs",
     "Settlement calculator: payout basis points split the escrow deterministically."),
    ("jobs", "jobs_scroll",
     "Job board: every escrow read live from the Studionet contract."),
    ("jobs_scroll", "verdicts",
     "PASS released 0.05 GEN to the seller. FAIL refunded the buyer in full."),
    ("verdicts", "verdicts_scroll",
     "Verdicts carry verbatim quotes from the sealed spec and the deliverable."),
    ("verdicts_scroll", "act",
     "A prompt-injection deliverable was graded FAIL — fabricated quotes cannot settle."),
    ("act", "act_forms",
     "Escrow actions: connect a wallet to sign on GenLayer Studionet."),
    ("act_forms", "txs",
     "Create a job, submit a deliverable, adjudicate — permissionless settlement."),
    ("txs", "txs_scroll",
     "Every demo transaction finalized on Studionet, linked to the explorer."),
    ("txs_scroll", "how",
     "Negative proofs included: rejected actions change nothing on-chain."),
    ("how", "final_overview",
     "How it works: lock and seal, deliver, grade by consensus, settle exactly."),
    ("final_overview", "end",
     "AGENTESCROW — lock the fee, seal the spec, consensus grades the work."),
]
head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: 804
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,DejaVu Sans,30,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,0,0,2,40,40,22,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ev = "\n".join(f"Dialogue: 0,{ts(sc[a])},{ts(sc[b])},Default,,0,0,0,,{t}" for a, b, t in subs)
open("subs.ass", "w").write(head + ev + "\n")
print("duration", round(END - TRIM, 1))
