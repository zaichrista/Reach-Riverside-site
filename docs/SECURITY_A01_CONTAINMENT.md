# A01 / T01 — tracked credential exposure: containment record

Written **14 October 2026**. This document is deliberately **redacted**: it contains no token, cookie or secret value, and none should ever be added to it. Do not paste values from `.wix/debug.log` into chat, tickets, commits or this file.

## What was found

`.wix/debug.log` is a Wix CLI crash/operational log that was committed to Git. It is in **two** commits: `cbf3f35` (first Wix connection) and `0358c66` (the baseline checkpoint). It is the only tracked file with credential material (see "How this was checked").

A redacted read of the current file found **three** credential-class values — one more kind than the audit's single "authorization value" noted:

| Log line (current file) | Kind | Notes |
|---|---|---|
| 41 | OAuth **refresh token** (206 characters) in a token-renewal request body | Followed by `FailedToRenewAuthToken` in the same log |
| 99 | A second **refresh token** (same length) in a second renewal request | Same failure pattern |
| 217 | `authorization` request header, Wix `OauthNG` JWS access token | On the 14 Oct 19:52 UTC `release` request |

The log also contains session cookies/XSRF cookies, the Wix client ID used by the CLI, the site/app IDs, and the CLI's local file paths. The IDs in `wix.config.json` and the OAuth client ID in `site/js/wix/config.js` are public identifiers and are **not** what needs rotating.

**Validity and scope are unknown.** The log shows that the renewal calls with the refresh tokens failed, which is a hint that they may not have been accepted at that time, but it does not prove they are revoked, and the access token's scope/expiry was not decoded or tested. **None of the values were ever sent to any API** and must not be, to "see if they still work". Treat all three as exposed until the owner decides otherwise.

## How this was checked (counts only, no values)

- Pattern scan of every tracked file (632 after this change; 633 before) and of full Git history for JWT-like, `OauthNG`/`IST`, private-key, secret-assignment and refresh-token shapes: the **only** matches are `.wix/debug.log` in commits `cbf3f35` and `0358c66`. Matches in `.agents/` were checked and are documentation placeholders / variable names, not values.
- `.env.local` is git-ignored and has never been tracked or committed (`git log --all -- .env.local` is empty). Its variable names are `WIX_CLOUD_PROVIDER`, `WIX_CLIENT_ID`, `WIX_CLIENT_INSTANCE_ID`, `WIX_CLIENT_PUBLIC_KEY`, `WIX_CLIENT_SECRET`; values were not read into this document. (`WIX_CLIENT_PUBLIC_KEY` is a public key. `WIX_CLIENT_SECRET` is a real secret and stays local.)
- A scan limited to what regexes can recognise cannot prove absence. The owner should still consider anything pasted into chats/tickets outside the repository.

## What was changed in the working tree (not committed)

1. `.gitignore` now ignores `.wix/*.log`, `.wix/debug.log*`, `*.log`, `.env`, `.env.*` (keeping `.env.example`), in addition to the existing `.env.local` and `.DS_Store`. `.wix/topology.json` is intentionally **not** ignored: it is non-secret topology.
2. `.wix/debug.log` is **removed from the Git index** (`git rm --cached`; staged, not committed). The file on disk is untouched, so the owner can still inspect it while deciding on revocation. Delete the local copy once revocation is confirmed.
3. `scripts/check-site.mjs` fails if any tracked `.wix/*.log` or `.env*` file, or any token/secret shape, appears in tracked files. It was proven against synthetic fake tokens and against a scratch copy of the real log (all three kinds detected, values not printed; scratch copy deleted).

**This does not remove the credentials from Git history.** The two commits still contain them in every clone/fork/cache of this repository. Removing them from history (e.g. `git filter-repo`, or recreating the repository) rewrites commit hashes, needs a force-push, and would break clones and the recorded audit baseline `0358c66`; per the project rules that is **not** done here and needs an explicit owner decision after revocation.

## Observed change since the audit (context, not a fix)

The audit (earlier on 14 Oct) saw a public repository and Pages site. At ~21:50 BST the repository and Pages site returned 404 to anonymous requests while authenticated `git ls-remote` still worked. This suggests the repository was made private or restricted — a positive containment step if deliberate — but it does not revoke anything already copied, and the setting itself could not be seen. Confirm it in GitHub settings.

## Actions only the account owner/security administrator can take

1. **Decide the credential's scope and revoke/expire.** In the Wix account, review the CLI/OAuth session that produced these tokens (`wix logout` locally, then `wix login` again, ends the local session; also review active sessions/connected apps and API keys in the Wix account settings). Prefer the Wix account's own session/credential management over experimentation. If any automation depends on that login, schedule a re-login rather than leaving it exposed.
2. **Do not test the exposed tokens** against any endpoint.
3. **Review Wix site and account activity** around 2 October (first commit) to date for anything unexpected: new sessions, new collaborators, API keys, published changes, form/CMS edits.
4. **Confirm the repository's visibility** is intended (private) and review collaborators, deploy keys, forks and the Pages setting. Check whether any fork or clone exists outside the account.
5. **Decide on history cleanup** (below) — separately, after revocation.
6. After the next authorized commit, confirm `git ls-files | grep -E '\.wix/.*\.log|\.env'` prints nothing, and that a new `wix` CLI run leaves `.wix/debug.log` untracked (`git status` shows it clean).
7. Confirm intended CLI access still works after revocation (`npx wix whoami` after `wix login`).

## History cleanup — options for the owner (none executed)

| Option | Effect | Cost |
|---|---|---|
| Revoke only; leave history | Secrets in history become inert tokens | Simplest; log keeps topology/path noise in history |
| `git filter-repo` to drop `.wix/debug.log` from all commits, force-push | Removes file from every commit | Rewrites hashes (including audit baseline `0358c66`); every clone must re-clone; cached forks/PRs may keep it; requires force-push |
| New repository from a clean snapshot | Clean history | Loses history; Pages/remote settings recreated |

Recommendation: revoke first. Revocation is what actually neutralises the exposure; history rewriting is optional hygiene and is not needed for safety once tokens are invalid. **No force-push has been or will be performed without explicit instruction.**
