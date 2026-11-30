# Table workload partitioning

The existing available-table graph traversal already discovers connected components in O(V + E). This change exposes those components as independent workload snapshots and separates partition-local capacity aggregation from graph validation and discovery.

Pipeline: validate entire layout -> discover available connected components -> summarize each partition -> return results in existing DFS order.

Connections, not area names, define boundaries. Occupied/reserved tables interrupt connectivity. Cross-area edges remain intact. Each partition contains copied table snapshots; summarization has no shared mutable state. The API contract and candidate-group semantics are unchanged.

This MVP executes partitions sequentially: the existing linear algorithm is inexpensive and worker-thread serialization and scheduling could cost more than aggregation. No throughput improvement is claimed. Future expensive allocation search can consume the partition interface and use bounded parallel workers after benchmarking. A single connected component cannot be split without additional reconciliation logic.

Run `npm test` and `npm run build`. Existing domain and HTTP tests remain applicable; new tests cover partition isolation, cross-area edges, unavailable bridges, snapshots and global validation.
