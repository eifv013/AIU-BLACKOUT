# AGENT ART concurrency regression (TEST only)

Requires two independent PostgreSQL sessions, not sequential connector requests.
Use a dedicated synthetic TEST account, activated for server combat, with no open run,
at least 10 cores, and two locked agent illustrations. Never use a real player.
Confirm the TEST project before executing. Record starting wallet, save version V and receipts.
Use distinct UUIDs for each scenario except the explicit retry.

## Scenario A — identical request
Session A: BEGIN; set transaction-local JWT subject/claims for the fixture; invoke
aiu_purchase_agent_art(requestA, agentA, V, 5); keep transaction open.
Session B: BEGIN; set same fixture JWT; invoke the identical RPC with the same arguments.
Confirm B is blocked while A is open (inspect pg_stat_activity/pg_blocking_pids).
Commit A, then B must return duplicate=true, with no additional debit. Commit B.
Assert exactly one receipt, one entitlement, cores decreased by 5 and version increased by 1.

## Scenario B — different requests, same version
Use a fresh locked agent and current version V. Repeat A/B with distinct request UUIDs,
same agent and same expected version. Commit A. B must fail with Save version conflict.
Rollback B. Retry using current version and a new request UUID; changed=false, spent=0.
Assert exactly one new receipt, one new entitlement and a single 5-core debit.

## Scenario C — different agents, same version
Use two locked agents and sufficient cores (fresh fixture if needed).
Distinct request UUIDs, same initial version. Commit A; B must fail with Save version conflict.
Rollback B. Retry B with refreshed version; expect success and exactly one debit for each agent.

## Scenario D — rollback
Fresh locked agent; A invokes purchase and holds transaction; B invokes same request.
Rollback A. B must succeed as the first committed purchase, not a duplicate.
Assert one receipt, one entitlement and one 5-core debit.

## Evidence and cleanup
Record backend PIDs, overlapping timestamps, blocking relationship, RPC outcomes,
wallet/version deltas and receipt counts. Delete only the synthetic fixture via approved
TEST cleanup and verify no fixture records remain. Do not alter release gate or LIVE.
No scenario counts as passed without observed overlapping sessions and post-commit assertions.
