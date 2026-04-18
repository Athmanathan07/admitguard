# Sprint Log: AdmitGuard

## 🏃 Sprint 0: Foundation
- **Goal**: Project initialization and basic layout.
- **Built**:
    - Setup React + Vite + Tailwind environment.
    - Designed the core glassmorphism container.
    - Implemented basic form structure.
- **Bugs Fixed**: Initial Tailwind configuration issues.

## 🏃 Sprint 1: Validation Engine
- **Goal**: Implement real-time data validation.
- **Built**:
    - Added Regex for Email, Phone, and Aadhaar.
    - Implemented age calculation logic.
    - Added real-time error messages and status icons.
- **Bugs Fixed**: Fixed Aadhaar regex to strictly follow 12-digit format.

## 🏃 Sprint 2: Exception Handling
- **Goal**: Add "Soft" rules and override capabilities.
- **Built**:
    - Integrated `rulesConfig` for centralized parameters.
    - Added warning banners for borderline cases.
    - Implemented the "Override" toggle and rationale input field.
- **Bugs Fixed**: Resolved issue where overrides didn't reset on form clear.

## 🏃 Sprint 3: Audit & Feedback
- **Goal**: Persistence and user notifications.
- **Built**:
    - Implemented `localStorage` audit logging.
    - Created the Audit Log data table with filtering/masking.
    - Added custom Toast notification system.
    - Replaced native `confirm()` with custom UI.
- **Bugs Fixed**:
    - Fixed autofill background color turning white.
    - Resolved `glass-card` build error.

## 🏃 Sprint 4: UI Refinement & Bug Fixes
- **Goal**: Polish the user experience and fix logic edge cases.
- **Built**:
    - Enhanced form reset logic to clear all states (overrides, rationales, touched).
    - Implemented programmatic reset for Offer Letter based on Interview Status.
    - Disabled mouse wheel value changes for numeric input fields.
- **Bugs Fixed**:
    - Fixed Offer Letter not auto-resetting when Interview Status changed from "Cleared".
    - Prevented accidental value changes in numeric inputs during scrolling.

## 🏃 Sprint 5: Hardening & Demo Readiness
- **Goal**: Finalize the app for live presentations with robust edge-case handling.
- **Built**:
    - Implemented duplicate email check against `localStorage`.
    - Added real-time reactivity between Interview Status and Offer Letter.
    - Created a "Demo Mode" dropdown with 3 pre-defined scenarios (Clean, Exception, Flagged).
    - Refined form reset to ensure 100% state clearance on submission.
- **Bugs Fixed**:
    - Resolved Score mode toggle not clearing previous validation states.
    - Fixed exception counter and flag banner synchronization issues.
