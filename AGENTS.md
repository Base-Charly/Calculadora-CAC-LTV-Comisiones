# Agent Instructions for Meza Foods Expense Automation Project

This document contains critical information for any AI agent working on this codebase.

## 1. CRITICAL: Dependency Installation Failure

**Do not attempt to install dependencies using `npm install` or `yarn install`.**

As of the last check, both `npm` and `yarn` report success but **do not** create a `node_modules` directory. This is a fundamental limitation of the current sandbox environment.

**Implications:**
- You cannot add any new external (npm) dependencies to this project.
- All code must be written using only the built-in Node.js APIs (e.g., `http`, `fs`, `path`).
- The use of frameworks like `Express` or database clients like `pg` is impossible.

If the task requires external dependencies, you must inform the user that the task is not possible in the current environment and request a change to the environment's capabilities.

## 2. Core Business Rules (from project brief)

- **Vehicles:**
    - `AEF641`: Official company vehicle, in books.
    - `CMR`: Personal vehicle of the Manager, expenses are reimbursed.
- **IGV (VAT):**
    - No IGV credit can be claimed for Category M1 vehicles (this applies to `AEF641`). The IGV must be registered as a higher cost/expense.
- **Spending Caps:**
    - Fuel: ≤ S/ 1,200 per month.
    - Minor Maintenance: ≤ S/ 800 per event.
    - Expenses exceeding these caps require a special approval workflow (`SOL-01`).
- **Documentation:**
    - A travel log (`Bitácora`) must be cross-referenced with expenses (date/km tolerance of ±2 days).
    - Evidence for expenses is mandatory (work orders, insurance policies, photos, quotes).
    - For maintenance > S/ 800, two quotes are required.
- **Deadlines:**
    - Document submission cut-off is the 5th of the month.
    - Payments are processed on the 15th of the month.

## 3. Current Architecture

The project is structured with a native `http` server in `src/index.js`. API logic is separated into files in `src/api/`. Business logic should go in `src/services/`.

Due to the dependency issue, the database connection logic in `src/services/database.js` is non-functional. All database-related tasks are blocked.

Before attempting any implementation, verify if the dependency issue has been resolved. A quick way to check is to try to `require` a dependency and see if it fails.
