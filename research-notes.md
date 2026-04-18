# AdmitGuard — Research Notes

## Problem Understanding
- Admission pipelines rely on unvalidated Google Sheets
- Ineligible candidates only caught at Doc Verification stage
- 40+ hrs/cohort wasted, 15% rejection rate at final stage
- No audit trail for exceptions or overrides

## Key Decisions
- Chose localStorage over a backend — matches "no heavy 
  infrastructure" requirement, client-side only
- Two rule types: Strict (zero tolerance) vs Soft (overridable)
- Exception override requires keyword-based rationale to prevent 
  casual bypassing
- rulesConfig object makes thresholds editable without code changes
- Added "Demo Mode" with pre-filled scenarios to ensure consistent 
  presentations without manual data entry errors.

## Tools Used
- Google AI Studio (Build Mode) for vibe coding
- React + Tailwind CSS — for rapid, component-based UI development
- Lucide React — for consistent, high-quality iconography
- GitHub for version control and prompt documentation

## What I Learned
- Prompt specificity directly affects output quality
- One feature per prompt prevents AI from breaking previous work
- Edge cases (toggle bugs, event listener duplication) need 
  explicit targeted fix prompts
- State synchronization in complex forms requires careful 
  handling of derived values vs. explicit state.
