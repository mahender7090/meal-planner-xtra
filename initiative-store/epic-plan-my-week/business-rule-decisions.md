# Business rule decisions — Plan my week

Agreed by Sofia (Product Owner) on 2026-12-29. They answer the questions in `initiative-store/exercise/04-business-rules.md`.

| Q | Decision | Why |
| --- | --- | --- |
| 1 | A day can hold more than one planned meal. | Agreed by the PO. |
| 2 | The same recipe cannot be planned twice on the same day. | Agreed by the PO. |
| 3 | Save is disabled after the first press. | Agreed by the PO. |
| 4 | No conflict between 2 and 3. A double press submits once, so the same-day check never sees a duplicate from it. The check stays as a backstop for any other duplicate input. | The PO decides. |
| 5 | Story 1 needs Q1, Q2 and Q3 together. | Agreed by the PO. |

## Worked examples

Week 2027-W01 runs Monday 4 January to Sunday 10 January 2027. Ids start `urn:xtra:mealplanner:fixture:libelle-lekker-`.

| Input (week 2027-W01 open) | Result | Rule |
| --- | --- | --- |
| Pompoenrisotto met pecorino (`1991`) on Mon 4 Jan, the first day | Saved | BR1 |
| Lamsschenkel met kruidenrisotto (`82250`) on Sun 10 Jan, the last day | Saved | BR1 |
| Any recipe on Sun 3 Jan, the day before (week 2026-W53) | Not saved, message | BR1 |
| Any recipe on Mon 11 Jan, the day after (week 2027-W02) | Not saved, message | BR1 |
| Pompoenrisotto on Tue 5 Jan, then Rudolfjes (`75380`) on Tue 5 Jan | Both saved | Q1 |
| Pompoenrisotto on Tue 5 Jan again | Not saved, message | Q2 |
| Pompoenrisotto on Thu 7 Jan, after Tue 5 Jan | Saved as a second planned meal | BR4 |
| Save pressed twice on Pompoenrisotto, Wed 6 Jan | One planned meal | Q3 |
| An id not in `recipes/` (such as the `pending/` buche) | Not saved, message | BR2 |
