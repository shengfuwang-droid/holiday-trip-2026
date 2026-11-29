# Triage Labels

The engineering skills speak in terms of five canonical triage roles, plus execution states for local markdown tickets.

| Role in skills     | Status string in `.scratch/` | Meaning                                  |
| ------------------ | ---------------------------- | ---------------------------------------- |
| `needs-triage`     | `needs-triage`               | Maintainer needs to evaluate this issue  |
| `needs-info`       | `needs-info`                 | Waiting on user for more information     |
| `ready-for-agent`  | `ready-for-agent`            | Fully specified, ready for an agent      |
| `ready-for-human`  | `ready-for-human`            | Requires human action or sign-off        |
| `wontfix`          | `wontfix`                    | Will not be actioned                     |
| *(in progress)*    | `in-progress`                | Claimed by an active implementation run  |
| *(completed)*      | `done`                       | Implemented, tested, and verified        |
