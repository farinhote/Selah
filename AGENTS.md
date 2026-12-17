# Selah

Use the simplest solution that fully solves the current problem. Prefer deleting unnecessary code over adding complexity.

- **Keep it readable.** Choose clear names and straightforward control flow.
- **Keep changes focused.** Build only what's needed today (YAGNI). Skip unrelated refactoring.
- **Stay DRY.** Look for existing logic before adding more. Give each rule one source of truth. Keep similar code separate when it serves different purposes and can change independently.
- **Separate concerns.** Define what each module owns, what it delegates, and what it exposes. For example, the UI presents data, domain logic enforces business rules, and the storage layer handles persistence.
- **Keep it modular.** Group related logic together. Use small, explicit interfaces so callers can use a module without knowing its internals.

## When the code starts getting tangled

Fix the root cause. When flags, nested conditions, or workarounds start piling up, pause. Trace the flow, identify where the logic belongs, and simplify before adding another branch.

## Before finishing

Review the change for unnecessary complexity and duplication. Remove anything the solution no longer needs, run relevant checks, and flag anything you couldn't verify.
