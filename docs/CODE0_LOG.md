# Code0 usage log (fill in honestly)

Use Code0 (VS Code extension) for real while you work, and note each use here.
Evaluators score **AI tool usage (15%)** and **independent understanding (5%)**,
so specific, verified entries are worth more than generic ones.

## Ideas for genuine Code0 tasks in this project
1. **Understand the code** – open `server/src/middleware/auth.js` and ask Code0 to explain how JWT verification and `req.user` work. Then trace one request yourself in Postman.
2. **Debug** – deliberately break something (e.g. remove `select('+password')` in login), ask Code0 to find the cause, then confirm the fix with a test.
3. **Add a test** – ask Code0 to suggest edge-case tests for `expenseController.list` (bad dates, huge `limit`), review them, run `npm test`.
4. **Refactor** – ask Code0 to review `ExpenseForm.jsx` for improvements (e.g. extract a hook), accept only changes you understand.
5. **New feature** – e.g. add a monthly chart using the existing `/summary` `byMonth` data, or CSV export. Review every generated line.

## Entry template
| Field | Your notes |
|-------|-----------|
| Task | |
| What I asked | |
| How Code0 helped | |
| What I verified independently | |
| Final outcome (files / commit) | |
