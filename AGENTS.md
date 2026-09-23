# Development Rules & Workflow for Customer Transaction Journal

## 1. Core Workflow: Spec-Driven Development (SDD) & Test-Driven Development (TDD)

### The Cardinal Rule: Spec First → Test Second → Code Third
Whenever you touch, modify, fix, or add any code in this repository, you **MUST** follow this strict sequential order:
1. **Spec First:** Always update or create the relevant specification (`*.spec.md`) and its Acceptance Criteria before touching tests or implementation.
2. **Test Second:** Update or add the test cases (`*.test.ts`, `*.test.tsx`) corresponding to the updated Acceptance Criteria, verifying that they fail as expected.
3. **Code Third:** Implement the actual code changes to make the tests pass, then refactor.

**NEVER jump directly to changing code or tests without updating the spec first.**

---

### Rule 1: Colocated Feature Specs (Specs Live in Feature Folders)
- Every feature or page MUST have its specification file colocated directly inside its feature folder:
  - `src/features/core/overview.spec.md`: Main system spec covering domain entities, universal terminology, mathematical invariants, and global architecture.
  - `src/features/<feature-name>/<feature-name>.spec.md`: Independent feature/page spec covering UI layout, state/props, user actions, and numbered Acceptance Criteria (ACs).
- **Colocation Structure:**
  ```text
  src/features/<feature-name>/
    ├── <feature-name>.spec.md    # Specification & Acceptance Criteria
    ├── <Component>.tsx           # UI Implementation
    └── <Component>.test.tsx      # TDD Guardrail Test Suite
  ```
- Specs must be reviewed and approved before implementation begins. Any requirement change or code modification must update the spec first.

### Rule 2: Plain-English Terminology
- Avoid accounting, banking, or regional slang.
- Always use universal, everyday terms:
  - **Purchase** (goods/services taken by customer; increases balance due; `- $XX.XX`)
  - **Payment** (money paid by customer; decreases balance due; `+ $XX.XX`)
  - **Balance** (`Total Purchases - Total Payments`; status: `due`, `settled`, or `overpaid`)
- Summary metrics must read intuitively: "Total Outstanding Balance", "Total Payments Received", "Total Purchases".

### Rule 3: 1-to-1 Spec-to-Test Traceability (Guardrails)
- Every Acceptance Criterion (`AC-X.Y`) in a feature spec must map directly to an explicit, named test case (`G-X.Y`) in its colocated test file.
- Tests serve as the executable contract and guardrails of the specification.
- Test suites must enforce:
  - **Mathematical Invariants:** Balance formula accuracy.
  - **Floating-Point Precision:** Rounding to 2 decimal places (cents) to prevent IEEE 754 errors (`0.10 + 0.20 === 0.30`).
  - **Data Isolation:** Customer A's view or calculations must never contain Customer B's data.
  - **Boundary Conditions:** Exact transitions between `due` ($> 0$), `settled` ($= 0$), and `overpaid` ($< 0$).
  - **Input Validation:** Reject non-positive amounts ($<= 0$) and empty titles.
  - **Navigation Contracts:** Clicking links/buttons triggers expected navigation callbacks with correct parameters.

### Rule 4: Strict Test-Driven Development (TDD) Cycle
1. **Spec First:** Define or update the specification and Acceptance Criteria (`*.spec.md`).
2. **Red (Test Second):** Write or update the test suite based on the spec's Acceptance Criteria. Run `npm test` to verify tests fail for the right reasons.
3. **Green (Code Third):** Write the minimal implementation code to make all tests pass.
4. **Refactor:** Clean up code, optimize performance, and ensure clean types while keeping all tests passing.
5. **Verification:** Never mark a page or feature complete without:
   - Full test suite passing (`npm test`)
   - Linter passing (`npm run lint`)
   - TypeScript build passing (`npm run build`)

### Rule 5: Commit With Each Iteration
- Every completed iteration, feature, or refactor must be committed to Git.
- Commit messages must be clear and conventional:
  - `feat(<feature>): implement <feature-name> according to spec with TDD guardrails`
  - `test(<feature>): add guardrail test suite for <feature-name>`
  - `docs(<feature>): add specification for <feature-name>`
- Verify `git status` to ensure no accidental build artifacts or temporary files are committed.
