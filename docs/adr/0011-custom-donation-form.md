# 11. A custom donation form, charged through Sola and recorded in Admire

- Status: proposed
- Date: 2026-12-17
- Related: jewishcaringnetwork/www-test#40; supersedes ADR 6

## Context

Tikva House gifts have to settle to their own bank account (ADR 6, update of
12/03). JCN's Sola account has two bank accounts, each with its own API key, and
Tikva House and JCN each have their own Admire API key. The Admire embed charges
every gift to one bank account, and Admire can't host a second form.

## Decision

`/donate` gets its own form, posting to a Netlify Function that holds the Sola
and Admire keys.

- The function charges each gift through Sola with the API key of the fund's
  bank account, then records it in Admire with the matching Admire key.
- Card details go straight to Sola; the site never handles a card number.
- A gift that Sola approved but Admire didn't accept is retried until Admire
  takes it.
- Resubmitting the form can't charge a gift twice.

## Alternatives rejected

- **Keep the Admire embed:** it charges every gift to one bank account.
- **The reference site's `donate.mts`:** it charges through Sola but doesn't
  record gifts in Admire or prevent double charges.

## Consequences

- Tikva House gifts settle to Tikva House's bank account, and every gift is in
  Admire.
- We own payment code: the function, its retries, and their tests.
- Monthly gifts, which the embed offers, aren't part of #40 and need their own
  decision.
- A fund on a new bank account needs its own Sola and Admire API keys.
