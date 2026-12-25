# Worked example: contract-review walkthrough

> **Disclaimer:** This walkthrough is general information for education only. It
> is **not legal advice** and does not create a lawyer–client relationship. The
> sample contract, parties, and output below are entirely fictional. Always
> have a qualified professional in the relevant jurisdiction review a real
> contract before you sign, rely on, or act on it.

This example shows one end-to-end pass: a short fictional contract excerpt, the
prompt given to the Legal Research / Document Analysis agent, the kind of output
to expect, and how to verify each point yourself. You can follow it without
running the app.

## 1. Sample input (fictional)

Invented parties: **Northwind Snacks Ltd** (the "Supplier") and **Blue Kite
Cafés** (the "Buyer"). No real contract text is used.

> **Clause 1 — Term.** This agreement starts on 1 March and continues until
> either party gives 7 days' written notice.
>
> **Clause 2 — Payment.** The Buyer shall pay each invoice within 60 days.
> Late payment incurs interest at 5% per month.
>
> **Clause 3 — Liability.** The Supplier's total liability shall not exceed
> ₹10,000 in aggregate, except that nothing limits liability for fraud.
>
> **Clause 4 — Changes.** The Supplier may change prices at any time by posting
> the new price on its website.

## 2. Prompt given to the agent

```text
I am the Buyer. Review the attached fictional excerpt for educational purposes.
List each clause, what it means in plain language, any one-sided or unusual
points, and questions I should ask before signing. Do not give legal advice.
```

Attach or paste only fictional or redacted text. Never paste real personal,
client, or confidential data into an example or a live prompt.

## 3. Illustrative output to expect

A useful response is structured, clause-by-clause, and flags questions rather
than deciding for you. For example:

| Clause | Plain-language meaning | Point to check | Question to ask |
|---|---|---|---|
| 1 — Term | Either side can end it with only 7 days' notice. | Short notice may leave the Buyer without supply. | Can notice be 30 days, with a transition period? |
| 2 — Payment | 60 days to pay; late interest is 5% per month (60% a year before compounding). | Interest rate looks very high; check enforceability and any cap. | Is there a grace period and a lower, capped rate? |
| 3 — Liability | Supplier's liability is capped at a small fixed sum, fraud excepted. | Cap may be far below the Buyer's possible loss. | Is the cap proportionate to order value? What is excluded? |
| 4 — Changes | Supplier can raise prices unilaterally via its website. | Buyer may not see changes; no right to exit is stated. | Require advance written notice and a right to terminate if prices rise. |

It should end with jurisdictional caveats and a short list of questions for
counsel — not a conclusion that the contract is "safe" or "unsafe" to sign.

## 4. How to act on and verify each point

1. **Re-read the source clause** for every row. If the summary does not match
   the words in the contract, trust the contract and re-prompt with the exact
   wording.
2. **Check numbers yourself.** Convert rates and periods (e.g. 5% per month)
   and compare caps against the actual order value.
3. **Look for what is missing.** This excerpt says nothing about delivery,
   quality, confidentiality, governing law, or dispute resolution — absence is
   itself a finding to raise.
4. **Turn flags into questions**, not demands. Ask the counterparty to explain
   or amend each one-sided point, and keep their answers in writing.
5. **Get professional review.** Take the clause list and your questions to a
   qualified professional before signing; AI output can miss context, local
   law, and defined terms elsewhere in the full document.

## Acceptance check

- Sample text is entirely fictional, with invented parties and clauses.
- The walkthrough is followable without running the app.
- Disclaimer present above; output is general information, not legal advice.
