# Meza Foods S.A.C. - Vehicle Expense Automation Backend

This project is the backend service for automating the vehicle expense deduction process for Meza Foods S.A.C., as detailed in the project brief.

## Current Status

**CRITICAL BLOCKER:** The development environment is currently unable to install external Node.js dependencies using either `npm` or `yarn`. Both package managers report successful installation but fail to create a `node_modules` directory, preventing the use of any third-party packages.

As a result:
- The server has been implemented using the native Node.js `http` module instead of `Express`.
- **No database connection is possible**, as the `pg` client library cannot be installed.
- All functionality requiring database interaction is currently blocked.

The project structure has been scaffolded, but the implementation of the core business logic cannot proceed until the dependency installation issue is resolved.

### How to Run (in its current limited state)

1.  The server can be started with:
    ```bash
    npm start
    ```
2.  This will start a basic HTTP server on port 3000.

## Project Overview (Original Plan)

The goal is to automate the process of vehicle expense deduction, including:
- Ingesting and parsing electronic invoices.
- Validating expenses against business rules (deductibility, caps, etc.).
- Managing an approval workflow.
- Contabilizing and processing payments/reimbursements.
- Archiving all related documents for traceability.

### Tech Stack (Proposed)
- **Backend:** Node.js (Originally with Express)
- **Database:** PostgreSQL
- **APIs:** Google APIs, WhatsApp Cloud API

This implementation is based on "Opción B: Backend propio" from the project specification.
