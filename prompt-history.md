# Prompt History: AdmitGuard

# Prompt 01 — Foundation: Form Structure + Full Visual Identity

## Prompt Sent to AI Studio
Role: You are a senior frontend developer and UI designer building a 
premium internal compliance tool for an education company's admissions 
operations team.

Intent: Build the complete base structure and full visual identity of 
"AdmitGuard — Admission Data Validation & Compliance System" as a 
single index.html file. This is the design foundation — every visual 
decision made here will carry through the entire app.

DESIGN SYSTEM — implement exactly as specified:

Background:
- Full-page gradient: linear-gradient(135deg, #0B3D3D 0%, #1A5F5F 
  50%, #0D4A4A 100%)
- Fixed background, does not scroll

Cards / Sections:
- Glassmorphism style: background rgba(255,255,255,0.07), 
  backdrop-filter blur(16px), border 1px solid rgba(255,255,255,0.12),
  border-radius 16px, box-shadow 0 8px 32px rgba(0,0,0,0.3)

Typography:
- Font: 'Inter', system-ui, sans-serif (load from Google Fonts)
- Primary text: #FFFFFF
- Secondary / label text: #A8D5D1
- All field labels: 12px uppercase, letter-spacing 0.08em, color #A8D5D1

Colors:
- Accent / buttons: Amber #F59E0B, hover #D97706
- Success state: #22C55E
- Error state: #EF4444
- Teal highlight: #00B4A6
- Input backgrounds: rgba(255,255,255,0.06)
- Input border default: rgba(255,255,255,0.15)
- Input focus border: #00B4A6 with glow box-shadow 0 0 0 3px 
  rgba(0,180,166,0.25)

Animations:
- ALL interactive elements: transition: all 0.25s ease
- Form card entrance: fade + slide up (opacity 0 → 1, translateY 20px 
  → 0) on page load, 0.4s ease
- Input focus: border color change + glow, 0.25s
- Button hover: scale(1.02) + brightness increase
- Error messages: slide down from 0 height with opacity fade, 0.2s

HEADER BAR:
- Fixed top, full width
- Background: rgba(11,61,61,0.95) with backdrop-filter blur(20px)
- Left side: Shield emoji 🛡 + "AdmitGuard" in bold 22px white + 
  small amber badge "COMPLIANCE SYSTEM" in 10px uppercase amber
- Right side: Small grey "(Demo)" button + amber "?" help button 
  (both outlined, pill-shaped)
- Bottom border: 1px solid rgba(255,255,255,0.08)

FORM LAYOUT:
- Max width 860px, centered, padding-top 100px (below fixed header)
- A hero text block above the form card: 
  Title "Candidate Admission Entry" in 28px bold white
  Subtitle "Complete all fields. Strict rules cannot be overridden." 
  in 14px #A8D5D1
- Single glass card containing all 11 fields
- Two-column grid (desktop), single column (mobile, breakpoint 640px)
- 24px gap between fields

11 FIELDS in this exact order (field label + input):
1. Full Name — text input, placeholder "e.g. Priya Sharma"
2. Email Address — text input, placeholder "e.g. priya@example.com"
3. Phone Number — text input, placeholder "10-digit mobile number"
4. Highest Qualification — dropdown: [Select Qualification, Graduate, 
   Post Graduate, Diploma, Other]
5. Interview Status — dropdown: [Select Status, Cleared, Rejected, 
   Pending]
6. Aadhaar Number — text input, placeholder "12-digit Aadhaar"
7. Offer Letter Issued — dropdown: [Select, Yes, No]
8. Age — number input, placeholder "e.g. 24"
9. Graduation Year — number input, placeholder "e.g. 2021"
10. Percentage / CGPA — number input with a pill toggle on the right 
    side of the label row to switch between "%" and "CGPA" modes. 
    Toggle uses amber for active state.
11. Screening Test Score — number input, placeholder "Score out of 100"

SECTION DIVIDERS inside the form card:
- Subtle amber line (1px, rgba(245,158,11,0.3)) + section label in 
  11px uppercase amber separating these 3 groups:
  • "Personal Information" → fields 1,2,3,8,6
  • "Academic Profile" → fields 4,9,10,11
  • "Application Status" → fields 5,7

SUBMIT BUTTON:
- Full width, 52px tall, border-radius 12px
- Background: linear-gradient(135deg, #F59E0B, #D97706)
- Text: "Submit Candidate →" in bold white 16px
- Hover: scale(1.02), brightness(1.1)
- Disabled state: opacity 0.4, cursor not-allowed, no scale on hover

PROGRESS BAR:
- Below the section title, above the form card
- Thin 6px bar, background rgba(255,255,255,0.1), 
  fill color #00B4A6 with smooth width transition 0.4s ease
- Label: "Form Completion — 0%" in 12px #A8D5D1, updates live

Do NOT add any validation logic yet. Pure structure and design only.

Output: Single complete index.html with all CSS and JS embedded.

## Issues Found During Testing
- The `glass-card` utility class was used in the React components but was not defined in the global CSS, resulting in no background or blur effect on the main containers.
- Layout was slightly cramped on smaller desktop resolutions.

## Fix Prompts I Wrote

### Fix 1 — CSS Utility Definition
The `glass-card` class is missing from `index.css`. Please add a definition that includes a semi-transparent white background, a subtle border, a large blur effect, and a soft shadow.

## Final Result After Fixes
- Main form container now has a beautiful translucent glass effect ✅
- Background blur works correctly across the UI ✅

---

# Prompt 02 — Strict Validation (Zero Tolerance Rules)

## Prompt Sent to AI Studio
Role: You are a senior frontend developer adding hard validation rules 
to AdmitGuard. Do not change any design or layout.

Intent: Add strict validation to all relevant fields. These rules have 
zero tolerance — no overrides possible, submission is fully blocked.

Validate on blur (when user leaves a field) AND on submit attempt.

STRICT RULES:

1. Full Name:
   - Min 2 characters
   - No numbers or special characters
   - Error: "Name must be at least 2 characters with letters only."

2. Email:
   - Must match valid email format
   - Must be unique — check localStorage key "ag_submitted_emails" 
     for duplicates
   - Error: "Enter a valid email." / "This candidate is already 
     submitted."

3. Phone:
   - Exactly 10 digits
   - Must start with 6, 7, 8, or 9
   - No letters, spaces, or dashes
   - Error: "Phone must be 10 digits starting with 6–9."

4. Qualification:
   - Must not remain on "Select Qualification"
   - Error: "Please select a qualification."

5. Interview Status:
   - If "Rejected" selected → disable Submit button immediately + 
     show a full-width red banner just below the header:
     "🚫 Submission Blocked — Candidate rejected at interview stage"
     Banner: background rgba(239,68,68,0.15), border-left 4px solid 
     #EF4444, animated slide down 0.3s

6. Aadhaar Number:
   - Exactly 12 digits, numbers only
   - Error: "Aadhaar must be exactly 12 digits."

7. Offer Letter:
   - If Interview Status is NOT "Cleared", auto-reset Offer Letter 
     to "No" and show: "Offer letter only available after interview 
     is cleared."

ERROR STYLING:
- Inline error message appears directly below the failing field
- Slide-down animation: max-height 0 → 40px, opacity 0 → 1, 0.2s ease
- Error text: 12px, color #EF4444, with ⚠ icon prefix
- Failing input: border-color #EF4444, 
  box-shadow 0 0 0 3px rgba(239,68,68,0.2)
- Passing input (after interaction): border-color #22C55E, 
  box-shadow 0 0 0 3px rgba(34,197,94,0.15)

FIELD STATUS ICONS:
- Right side of each input (absolutely positioned):
  ✓ in #22C55E when valid
  ✗ in #EF4444 when invalid
  Only show after user has interacted with the field
  Fade in with 0.2s opacity transition

Submit button stays disabled (opacity 0.4) until ALL strict rules pass.

Do not add soft rule validation yet. Age, Graduation Year, Percentage, 
and Screening Test Score have no validation in this step.
Do not change any existing design, layout, or color values.

## Issues Found During Testing
- Aadhaar validation was accepting alphabetic characters.
- Age calculation was not accounting for the current month/day, leading to off-by-one errors in age determination.

## Fix Prompts I Wrote

### Fix 1 — Regex & Logic Update
Update the Aadhaar regex to strictly allow only 12 digits. Also, refine the `calculateAge` function to compare the full date (day, month, year) against the current date for precise age calculation.

## Final Result After Fixes
- Aadhaar field strictly validates 12-digit numeric input ✅
- Age calculation is 100% accurate based on the current date ✅

---

# Prompt 03 — Soft Rules + Exception Toggle System

## Prompt Sent to AI Studio
Role: You are a senior frontend developer adding a compliance exception 
system to AdmitGuard. Do not modify any strict rule logic or design.

Intent: Add soft rule validation with structured override mechanism. 
Soft rules show amber warnings and can be bypassed by authorized 
operators through a documented rationale process.

SOFT RULES (validate on blur and submit):

1. Age: Must be 18–35.
   Warning: "Candidate age is outside eligible range (18–35)."

2. Graduation Year: Must be 2015–2025.
   Warning: "Graduation year must be between 2015 and 2025."

3. Percentage / CGPA:
   - % mode: value must be ≥ 60
   - CGPA mode: value must be ≥ 6.0
   Warning: "Candidate does not meet minimum academic criteria."

4. Screening Test Score: Must be ≥ 40.
   Warning: "Candidate did not clear the screening test (min 40/100)."

SOFT RULE STYLING (do not use red — that's strict only):
- Warning message: amber #F59E0B, with ⚡ icon prefix
- Field border: #F59E0B, box-shadow 0 0 0 3px rgba(245,158,11,0.2)

EXCEPTION OVERRIDE (per failing soft rule):
When a soft rule fails, below its warning message show:
- A glass-styled checkbox row: 
  background rgba(245,158,11,0.08), border 1px solid 
  rgba(245,158,11,0.2), border-radius 8px, padding 10px
  Label: "⚡ Request Exception Override"
  
- When checkbox is checked, reveal (animate slide-down 0.3s) a textarea:
  Placeholder: "Provide authorization rationale (min. 30 characters)..."
  Same glass styling as other inputs
  Character counter below: "0 / 30 minimum" in 11px #A8D5D1, 
  updates live, turns amber when ≥30 chars

- Rationale MUST:
  a) Be ≥ 30 characters
  b) Contain at least one of: "approved by", "special case", 
     "documentation pending", "waiver granted"
  
- If rationale fails: "Rationale must be ≥30 characters and include 
  an approval keyword." in red 12px
  
- If rationale passes: Replace warning with a green badge:
  "✓ Exception Approved" — background rgba(34,197,94,0.15), 
  border 1px solid #22C55E, border-radius 6px, 12px padding, 
  12px font, green text

EXCEPTION COUNTER + FLAG BANNER:
- Track total valid exceptions across the form in a live counter badge 
  in the header right side: "Exceptions: 0" pill badge in teal by 
  default
  
- When count > 2: 
  Badge turns amber + pulsing glow animation (keyframe: 
  box-shadow oscillates between amber glow and nothing, 2s infinite)
  Show sticky amber banner below header (above rejection banner area):
  "⚠ 2+ Exceptions — This submission will be FLAGGED for manager 
  review"
  Background rgba(245,158,11,0.12), border-left 4px solid #F59E0B,
  slide down animated 0.3s

- If user unchecks an exception box → remove it from count immediately,
  banner disappears if count drops back to ≤2

Do not modify any strict rules or design values.

## Issues Found During Testing
- The "Submit" button was becoming enabled even when strict errors were present if the user toggled an exception on a different field.
- The rationale textarea was losing focus after every character typed.

## Fix Prompts I Wrote

### Fix 1 — Validation Logic Refinement
The `isFormValid` logic is flawed. Ensure that the presence of ANY strict error in the `errors` state completely disables the submit button, regardless of whether other soft rules have been overridden.

### Fix 2 — Textarea Re-render Fix
The rationale textarea is losing focus because it's being re-rendered as part of a dynamic list. Move the state management or use a stable key to prevent the component from unmounting on every keystroke.

## Final Result After Fixes
- Submit button correctly respects strict validation hierarchy ✅
- Rationale input allows for smooth, multi-sentence typing ✅

---

# Prompt 04 — Configurable Rules Engine (rulesConfig)

## Prompt Sent to AI Studio
Role: You are a senior developer extracting hardcoded validation 
thresholds into a configuration object so non-technical ops staff can 
update eligibility rules without touching logic code.

Intent: Move all soft rule thresholds into a single rulesConfig object 
at the top of the JS section. All validation logic must read from this 
object. Add a visual config panel for ops staff.

STEP 1 — Define rulesConfig at the very top of the <script> section:

const rulesConfig = {
  age:              { min: 18,   max: 35,   label: "Candidate Age" },
  graduationYear:   { min: 2015, max: 2025, label: "Graduation Year" },
  percentage:       { min: 60,              label: "Percentage" },
  cgpa:             { min: 6.0,             label: "CGPA" },
  screeningTest:    { min: 40,   max: 100,  label: "Screening Test Score" },
  maxExceptionsBeforeFlag: 2,
  minRationaleLength: 30,
  exceptionKeywords: [
    "approved by", "special case", 
    "documentation pending", "waiver granted"
  ]
};

STEP 2 — Update ALL soft validation logic:
- Replace every hardcoded number with rulesConfig values
- Example: if (age < 18 || age > 35) 
  becomes: if (age < rulesConfig.age.min || age > rulesConfig.age.max)
- All warning messages must use template literals with config values:
  "Age must be between ${rulesConfig.age.min} and 
  ${rulesConfig.age.max}."
- Exception keyword check must loop through 
  rulesConfig.exceptionKeywords array
- Flag trigger must use rulesConfig.maxExceptionsBeforeFlag
- Rationale length must use rulesConfig.minRationaleLength

STEP 3 — Info tooltips on soft rule field labels:
- Add a small teal ℹ badge after each soft rule label
- On hover: show a glassmorphism tooltip (same card style as rest of 
  app) with: "Current threshold: [value from rulesConfig]"
- Tooltip: position absolute, background rgba(11,61,61,0.95), 
  border 1px solid rgba(0,180,166,0.3), border-radius 8px, 
  12px padding, white text 12px
- Fade in 0.2s on hover

STEP 4 — Rules Configuration Panel:
- Add a collapsible section below the main form card
- Header row: teal "⚙ Active Rules Configuration" label + 
  chevron toggle button (▾/▴), glass card styling
- Collapsed by default, toggle with 0.3s slide animation
- Inside: a styled JSON code block showing rulesConfig as formatted 
  JSON
  Background rgba(0,0,0,0.4), border-radius 10px, padding 16px, 
  font-family monospace, font-size 13px
  Keys in amber #F59E0B, values in white, brackets in #A8D5D1
- Below the JSON block: amber italic note: 
  "ℹ Ops team: edit rulesConfig in source to update thresholds."

Do not change any strict rules. Do not change any design values.

## Issues Found During Testing
- `window.confirm` was used for the "Clear Logs" action, which is often blocked or invisible within the AI Studio iframe environment.
- Toasts were overlapping if multiple submissions happened quickly.

## Fix Prompts I Wrote

### Fix 1 — Custom Confirmation UI
Replace the `window.confirm` call in the `clearLogs` function with a custom React state-based confirmation (e.g., a "Confirm Delete?" button that appears inline).

### Fix 2 — Toast Queueing
Update the toast system to handle multiple notifications by assigning unique IDs and ensuring they stack or clear correctly without overlapping.

## Final Result After Fixes
- Log clearing is now handled via a safe, custom UI flow ✅
- Toasts stack and animate correctly with unique identities ✅

---

# Prompt 05 — Audit Trail with localStorage Persistence

## Prompt Sent to AI Studio
Role: You are a senior developer building a compliance audit logging 
system for an admissions tool. Do not change any validation logic or 
design values.

Intent: Every successful form submission must be permanently logged to 
localStorage. Build a styled audit log panel to display all past 
submissions.

ON EVERY SUCCESSFUL SUBMISSION log this object to localStorage 
key "ag_audit_log" (as a JSON array, push each new entry):

{
  submissionId:    "AG-{Date.now()}",
  timestamp:       new Date().toISOString(),
  candidateName:   "",
  email:           "",
  phone:           "",
  qualification:   "",
  interviewStatus: "",
  aadhaar:         "XXXX-XXXX-{last 4 digits}",
  offerLetter:     "",
  age:             0,
  graduationYear:  0,
  scoreMode:       "percentage" or "cgpa",
  scoreValue:      0,
  screeningScore:  0,
  exceptionsUsed:  [ { field: "", rationale: "" } ],
  exceptionCount:  0,
  flaggedForReview: true/false,
  status:          "submitted" or "flagged"
}

POST-SUBMISSION UX:
- Reset entire form (all fields, all error states, all exception 
  checkboxes, exception counter to 0)
- Slide-in notification toast (top-right corner):
  If not flagged: glass card, left border #22C55E, 
    "✓ Submitted — AG-{id}" in green, auto-dismiss 4s
  If flagged: glass card, left border #F59E0B,
    "⚠ Submitted & Flagged — AG-{id}" in amber, auto-dismiss 5s
  Entrance: slide in from right (translateX 120% → 0), 0.3s ease
  Exit: fade out opacity 1 → 0, 0.3s ease

AUDIT LOG PANEL:
- Collapsible glass card below the rules config panel
- Header: "📋 Audit Log" + entry count badge (teal pill) + 
  chevron toggle
- Collapsed by default

AUDIT TABLE inside panel:
Columns: ID | Date & Time | Name | Email | Exceptions | Flagged | Status
- Table: width 100%, border-collapse collapse
- Header row: background rgba(0,180,166,0.15), 
  text uppercase 11px amber, padding 10px 14px
- Body rows: alternating rgba(255,255,255,0.03) and transparent
- Flagged rows: background rgba(245,158,11,0.08), 
  left border 3px solid #F59E0B
- Status column: 
  "Submitted" → teal pill badge 
  "Flagged" → amber pill badge with pulsing dot animation
- On hover: row background rgba(255,255,255,0.06), 0.2s transition

EMPTY STATE:
- Centered inside the panel: 📋 icon (48px, opacity 0.3) + 
  "No submissions yet" in #A8D5D1 14px

CLEAR BUTTON:
- Bottom of audit panel, red outlined pill button 
  "🗑 Clear All Logs"
- Requires confirm("Delete all audit logs? This cannot be undone.")
- On confirm: clear localStorage + re-render empty state

Aadhaar must ALWAYS be masked — never log full 12 digits.

## Issues Found During Testing
- Browser autofill background (`-webkit-autofill`) was overriding the dark theme, making text unreadable.
- The `glass-card` class was still causing a build error in the production environment.

## Fix Prompts I Wrote

### Fix 1 — Autofill CSS Overrides
Add CSS to `index.css` to target `:-webkit-autofill`. Use a large inset box-shadow to force the background color to match our theme and set `-webkit-text-fill-color` to white.

### Fix 2 — Build System Compatibility
The `glass-card` utility is failing in the build. Inline the styles directly into the `.glass-card` class definition in `index.css` instead of relying on Tailwind `@apply` for custom complex shadows if they are causing issues.

## Final Result After Fixes
- Autofill background is now dark and matches the theme perfectly ✅
- Build system compiles without any warnings or errors ✅

---

# Prompt 06 — Offer Letter Auto-Reset Logic

## Prompt Sent to AI Studio
Do not change any validation logic, rules, or design.
Offer Letter not auto-resetting:
When Interview Status is set to anything other than "Cleared", 
the Offer Letter dropdown must programmatically set its value to "No"
using offerLetterField.value = "No" directly in the change event 
handler of the Interview Status dropdown.
Currently the warning shows but the dropdown value is not changing.
Fix: In the interviewStatus change event listener, after showing the 
warning, explicitly set offerLetterSelect.value = "No" and then 
trigger offerLetterSelect.dispatchEvent(new Event('change')) so 
any dependent logic also updates.

## Issues Found During Testing
- The `offerIssued` field was only resetting if it was previously set to "Yes", but it remained as "Select" if it was empty, which was inconsistent with the requirement to force it to "No".

## Fix Prompts I Wrote

### Fix 1 — Explicit Reset Logic
Update the `handleInputChange` logic to ensure that whenever `interviewStatus` is changed to anything other than "Cleared" (and is not empty), the `offerIssued` field is explicitly set to "No" in the state.

---

# Prompt 07 — Numeric Input Scroll Fix

## Prompt Sent to AI Studio
In age,Graduation Year ,Percentage / CGPA ,Screening Test Score when i type an number and then i scroll my mouse on it then it is eitheir increasing or decreasing ... this shouldnt happen fix it

## Issues Found During Testing
- Standard browser behavior for `input type="number"` allows mouse wheel scrolling to increment or decrement values, which can lead to accidental data entry errors.

## Fix Prompts I Wrote

### Fix 1 — Disable Wheel Event
Add `onWheel={(e) => e.currentTarget.blur()}` to all numeric input fields (`age`, `gradYear`, `score`, `screeningScore`) to prevent value changes when scrolling over the inputs.

## Final Result After Fixes
- Numeric inputs no longer change values when the mouse wheel is scrolled over them ✅

---

# Prompt 08 — Hardening & Demo Mode

## Prompt Sent to AI Studio
Role: You are a senior QA engineer hardening AdmitGuard before a 
live 3-scenario demo. Fix edge cases only. Do not change design or 
validation rules.

Intent: Fix 6 specific edge cases and add a demo data loader for 
the live pitch.

FIX 1 — Duplicate email:
If entered email already exists in localStorage "ag_submitted_emails",
immediately show below the email field:
"⚠ This candidate was already submitted. Check the audit log."
Block submission. This check happens on blur and on submit.

FIX 2 — Percentage/CGPA toggle mid-form:
When user switches the % ↔ CGPA toggle:
- Clear the score field value
- Remove any existing validation state (border, icon, error)
- Re-validate only after user types a new value

FIX 3 — Interview Status → Offer Letter reactive link:
This must be live and reactive in both directions:
- Status changes to anything other than "Cleared" → 
  immediately reset Offer Letter to "No" + show amber warning
- If user sets Offer Letter to "Yes" then changes Status away from 
  "Cleared", it auto-resets to "No" with a warning.
- When Status changes back to "Cleared", warning disappears.

FIX 4 — Exception Counter Accuracy:
- Unchecking an exception box immediately removes it from the count.
- If the count drops to or below threshold, hide flag banner.
- Counter badge in header updates in real-time.

FIX 5 — Full Form Reset:
Submit clears everything: field values, borders, icons, errors, 
exceptions, counter, banners, progress bar.

FIX 6 — Demo Mode Button:
Add a "(Demo)" button in the header with a dropdown for 3 scenarios:
- Clean Candidate: All valid.
- Exception Candidate: 1 soft rule violation (Age) + rationale.
- Flagged Candidate: 3 soft rule violations (Age, GradYear, Screening) 
  + rationales.
Dropdown: glassmorphism, 0.2s fade-in, closes on outside click.

## Issues Found During Testing
- The exception counter was not updating immediately when a rationale was deleted but the checkbox remained checked.
- The demo menu was not closing when a scenario was selected.

## Fix Prompts I Wrote

### Fix 1 — Counter Reactivity
Ensure `getValidExceptionsCount` correctly filters for valid rationales so that any change to the rationale text immediately reflects in the header counter and flag banner.

### Fix 2 — Menu Auto-Close
Add `setShowDemoMenu(false)` to the end of the `loadDemoScenario` function to ensure the UI remains clean after a scenario is loaded.

## Final Result After Fixes
- All 6 edge cases resolved with robust state management ✅
- Demo mode provides a seamless presentation experience ✅
