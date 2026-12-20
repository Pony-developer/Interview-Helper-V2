You've learned the building blocks and worked through a dozen designs. This module turns that knowledge into a performance: what to do before the interview, minute by minute during it, and how to recover when things go sideways.

## Before the interview

- **Know the company's domain.** A payments company will push on consistency and idempotency; a social network on fan-out and caching; a B2B SaaS on multi-tenancy. Prepare one design in their space.
- **Practise out loud with a timer.** Reading designs isn't the same as producing one under time pressure. Do at least 5–10 full mock sessions; record yourself or practise with a friend.
- **Prepare your toolkit**: the numbers cheat sheet, the seven-step framework, three or four "standard paragraphs" (caching, sharding, async processing, resilience) you can deliver fluently and adapt.
- **Know the tool**: whiteboard, Excalidraw, Miro, a shared doc. Practise drawing boxes and arrows quickly and legibly.

## Minute by minute (45-minute format)

| Minutes | What you do | What you say |
| --- | --- | --- |
| 0–5 | clarify requirements, agree scope | "Let me make sure I understand what we're building…" |
| 5–8 | estimate | "Assume 50 M DAU… that's ~6 k QPS of reads, 3 TB a year." |
| 8–12 | API and data model | "The core entities are… the main access patterns are…" |
| 12–22 | high-level design, walk through each core flow | "A request goes from the client to…" |
| 22–38 | 2–3 deep dives | "The hardest part is X. Options are A, B, C; I'd pick B because…" |
| 38–45 | bottlenecks, failures, monitoring, evolution, questions | "If traffic grows 10×, the first thing to break is…" |

## Communication techniques

- **Signpost**: "I'll first cover the write path, then the read path, then come back to consistency."
- **Think aloud, but structure it**: options → criteria → decision → consequence.
- **Check in** every few minutes: "Does this level of detail work, or would you like me to go deeper on storage?"
- **Write things down**: requirements, numbers, API, decisions. It anchors the discussion and helps the interviewer evaluate.
- **Name trade-offs explicitly**: "This gives us X at the cost of Y, which is acceptable because requirement Z."
- **Use the interviewer's hints.** A question like "what happens if this node dies?" is an invitation, not an attack.

## When you're stuck

- Go back to the requirements and numbers: they usually point the way.
- Solve a simpler version first (one server, one region), then scale it.
- Say what you know and what you'd need to find out: "I'm not sure how Cassandra handles X internally; what I need is Y, so I'd verify that."
- Don't freeze silently; narrate your reasoning.

## When the interviewer changes the requirements

They will ("now it must work across regions", "now 100× the traffic"). This tests adaptability. Restate the new requirement, identify which parts of the design it breaks, and evolve those parts rather than starting over.

## Handling disagreement

If the interviewer challenges a choice, consider it seriously: they may know a failure mode you missed, or they're testing whether you can defend a reasonable decision. Either acknowledge ("good point, that breaks under X; I'd change it to…") or defend with reasoning ("I considered that; I prefer this because…"). Both are fine; stubbornness and instant capitulation are not.

## Your questions at the end

Ask something genuine about their systems: the biggest scaling challenge they've faced, how they handle incidents, how teams own services. It shows engagement and helps you judge the role.

## After the interview

Write down what you were asked and where you struggled; turn each weak spot into a study item. Patterns repeat across companies.
