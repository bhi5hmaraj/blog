---
title: Egre
description: Coordination infrastructure for communities, starting with shared money kept as real double-entry books.
date: 2026-12-07
tags: [coordination, accounting, open-source]
draft: false
---

<p class="project-links"><strong>Try it:</strong> <a href="https://egre-production.up.railway.app/">the Egre app</a> · <strong>Code:</strong> <a href="https://github.com/bhi5hmaraj/egre">bhi5hmaraj/egre</a></p>

## What it is

Egre is infrastructure for community coordination. Friends on a trip, a retreat, a festival and a community that runs many events all need the same few things: a record of who is in, who may do what, and what everyone did. Egre gives each group that shared base, and puts coordination tools on top of it as modules.

**Money is the first module**, because money is where groups lose trust first. Schedules, shifts and votes can come later, on the same base, when a real group needs them.

The name comes from *egregore*: the shared being that a group makes when it acts together.

## Money, kept as real books

Splitting apps keep a running total per person. Egre keeps **double-entry books**, the way an accountant would, and computes everything else from them.

Every action, such as an expense, a ticket, a payment or a refund, writes one **entry**. An entry moves money between accounts, and its amounts always sum to zero: what leaves one account arrives in another. Say Dev pays ₹3,000 for a boat, split three ways:

| Account | Amount (₹) |
|---|---:|
| Spent on activities | +3,000 |
| Dev's balance: he paid | −3,000 |
| Dev's balance: his share | +1,000 |
| Ravi's balance: his share | +1,000 |
| Meera's balance: her share | +1,000 |
| Shared costs recovered | −3,000 |
| **Sum** | **0** |

Dev's balance is now −2,000: the group owes him ₹2,000. Ravi and Meera each owe ₹1,000.

Three rules keep the books honest:

- **Nothing balances by accident.** The database refuses any entry that does not sum to zero.
- **Nothing is edited away.** A mistake is fixed by a new entry that reverses it, and both stay in the record.
- **Nothing counts until it is approved.** A submitted expense waits as a draft and changes no balance until someone approves it.

## Views on top of the books

Because every number is a sum of entries, every screen is a view of the same ledger, and every view agrees with the others.

<figure class="pipeline egre-views"><div class="pipeline-scroll"><svg viewBox="0 0 760 380" role="img" aria-labelledby="egre-title"><title id="egre-title">Forms write entries into one double-entry ledger. Every view is computed from that ledger: balances, statements, insights, history and exports.</title><defs><marker id="ea" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="pm" d="M0,0 L10,5 L0,10 z"/></marker></defs><text class="ph" x="20" y="24">PEOPLE ACT</text><text class="ph" x="270" y="24">ONE LEDGER</text><text class="ph" x="560" y="24">VIEWS</text><rect class="pbox" x="20" y="70" width="170" height="52" rx="8"/><text class="pt" x="105.0" y="93.0">Add an expense</text><text class="ps" x="105.0" y="110.0">and split it</text><path class="pa" d="M190,96 L266,190" marker-end="url(#ea)"/><rect class="pbox" x="20" y="160" width="170" height="52" rx="8"/><text class="pt" x="105.0" y="183.0">Pay a ticket</text><text class="ps" x="105.0" y="200.0">or settle up</text><path class="pa" d="M190,186 L266,190" marker-end="url(#ea)"/><rect class="pbox" x="20" y="250" width="170" height="52" rx="8"/><text class="pt" x="105.0" y="273.0">Import a PDF</text><text class="ps" x="105.0" y="290.0">reviewed as drafts</text><path class="pa" d="M190,276 L266,190" marker-end="url(#ea)"/><rect class="pfocus" x="270" y="60" width="230" height="260" rx="10"/><text class="pt" x="385" y="88">Entries</text><text class="ps" x="385" y="106">numbered, never edited</text><rect class="pinner" x="286" y="128" width="198" height="28" rx="5"/><text class="pl" x="296" y="146" text-anchor="start">#41 boat</text><text class="ps" x="474" y="146" style="text-anchor:end">+3,000 −3,000</text><rect class="pinner" x="286" y="164" width="198" height="28" rx="5"/><text class="pl" x="296" y="182" text-anchor="start">#42 split</text><text class="ps" x="474" y="182" style="text-anchor:end">+3,000 −3,000</text><rect class="pinner" x="286" y="200" width="198" height="28" rx="5"/><text class="pl" x="296" y="218" text-anchor="start">#43 Ravi pays</text><text class="ps" x="474" y="218" style="text-anchor:end">+1,000 −1,000</text><rect class="pinner" x="286" y="236" width="198" height="28" rx="5"/><text class="pl" x="296" y="254" text-anchor="start">#44 reverses #41</text><text class="ps" x="474" y="254" style="text-anchor:end">−3,000 +3,000</text><text class="pl" x="385" y="300" text-anchor="middle">each entry sums to zero</text><rect class="pbox" x="560" y="44" width="180" height="50" rx="8"/><text class="pt" x="650.0" y="66.0">Balances</text><text class="ps" x="650.0" y="83.0">who owes whom</text><path class="pa" d="M500,190 L556,69" marker-end="url(#ea)"/><rect class="pbox" x="560" y="108" width="180" height="50" rx="8"/><text class="pt" x="650.0" y="130.0">Statements</text><text class="ps" x="650.0" y="147.0">why do I owe ₹430?</text><path class="pa" d="M500,190 L556,133" marker-end="url(#ea)"/><rect class="pbox" x="560" y="172" width="180" height="50" rx="8"/><text class="pt" x="650.0" y="194.0">Insights</text><text class="ps" x="650.0" y="211.0">where the money went</text><path class="pa" d="M500,190 L556,197" marker-end="url(#ea)"/><rect class="pbox" x="560" y="236" width="180" height="50" rx="8"/><text class="pt" x="650.0" y="258.0">History</text><text class="ps" x="650.0" y="275.0">who did what, when</text><path class="pa" d="M500,190 L556,261" marker-end="url(#ea)"/><rect class="pbox" x="560" y="300" width="180" height="50" rx="8"/><text class="pt" x="650.0" y="322.0">Exports</text><text class="ps" x="650.0" y="339.0">Ledger and hledger files</text><path class="pa" d="M500,190 L556,325" marker-end="url(#ea)"/></svg></div><figcaption>Every action writes an entry to one ledger, and every screen is a view computed from it. A mistake is never edited away: entry #44 reverses #41, and both stay in the books.</figcaption></figure>

- **Balances**: who owes whom, and the payments that settle it.
- **Statements**: any balance opens into the entries behind it, so "why do I owe ₹430?" has an answer.
- **Insights**: an event's money in by source, spending by category and by day, what is left and what members still owe. Money in always equals spent plus left plus owed.
- **History**: every change, who made it and when. An edit shows as a reversal and its replacement.
- **Exports**: the books as plain-text journals for [Ledger](https://ledger-cli.org) and [hledger](https://hledger.org). Each person's export holds only what they may see, but its totals still match the real books.

## Who it is for

- **Groups**: friends, flatmates and trips that split costs and settle up.
- **Events**: retreats and festivals where organisers hold and spend a shared fund, and everyone sees where it went.
- **Communities**: groups that run many events, with the same people and roles across them.

## How it behaves

- **Open by default.** People in a group can see what was done and by whom. Hiding something is a choice the group makes on purpose.
- **Trust comes from the record**, not from whoever holds the spreadsheet.
- **Agents help, people decide.** An AI helper can draft entries, for example from a PDF of receipts, but only people move money or change roles.

## Status

Egre is live for groups and events: recording and splitting expenses, balances, insights, history, invites and PDF import. Its first real job is reconciling the books of one past retreat.

Next:

- **Sliding-scale events**: after an event, everyone sees the real cost per head and a meter of how much is covered, then gives what they decide.
- **Closing an event**: refunding a surplus or covering a shortfall, as entries like any other.
- **The next modules**, such as schedules, shifts or votes, once a real group needs one.
