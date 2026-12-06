# loanApplicationForm
Multi-step loan application form for Personal, Home and Business loans. Features conditional fields, simulated PAN/Aadhaar verification, address autocomplete, document compression, e-signature, auto-save with resume, and an EMI and eligibility engine. Built with vanilla HTML, CSS and JS.
Multi-Step Loan Application Form
An 8-step loan application form for Personal, Home and Business loans. Each loan type shows its own fields, validation runs per step and across steps, progress is saved automatically, and the last step produces a pre-approval summary with EMI and eligibility.

Built with vanilla HTML, CSS and JavaScript. No build step, no dependencies.

Features
8-step flow with a stepper, back/continue navigation and per-step validation
Conditional fields by loan type (employment and income for Personal, property value for Home, GSTIN and business profile for Business)
Simulated PAN and Aadhaar verification with a loading state and error cases
Address autocomplete by PIN code or city (local sample data)
Document upload with client-side image compression, preview and before/after file size
E-signature pad (touch and mouse) stored with the application
Auto-save and resume using localStorage, with a resume banner on return
Cross-step validation (see below)
Pre-approval summary with EMI, interest rate and maximum eligible amount
Responsive layout, light and dark mode, keyboard focus styles
Steps
#	Step	What it collects
1	Loan type	Loan type, amount, tenure
2	About you	Name, date of birth, mobile, email
3	Work & finances	Fields change with loan type, plus existing EMIs
4	Identity check	PAN and Aadhaar (simulated verification)
5	Address	PIN code or city autocomplete, street address
6	Documents	ID proof, income proof, credit score
7	Review	Pre-approval summary and eligibility result
8	Sign & submit	Signature and consent
Validation rules
Per field

PAN: AAAAA9999A format
Aadhaar: 12 digits, first digit 2 to 9
Mobile: 10 digits starting with 6 to 9
GSTIN: 15-character format
Age: 21 to 60
Across steps

Home loan amount cannot exceed 80% of the property value
PAN type must match the loan type (individual PAN for Personal and Home, company or firm PAN for Business)
Changing the loan type resets identity verification
The review step re-validates every earlier step and links back to any problem
Eligibility engine
Loan type	Rate (p.a.)	Amount range	Tenure
Personal	11.5%	₹50,000 to ₹25 lakh	12 to 84 months
Home	8.75%	₹5 lakh to ₹5 crore	60 to 360 months
Business	13%	₹1 lakh to ₹1 crore	12 to 120 months
EMI uses the standard reducing-balance formula
Total EMIs (new plus existing) are capped at 50% of monthly income
Credit score below 650 is declined; 650 to 699 reduces the limit by 25%
Home loans are also capped at 80% LTV
Business income is annual net profit divided by 12
Rates and limits are sample values for demonstration, not real lender policy.

Project structure
├── index.html   # page shell
├── styles.css   # styling and theme tokens
└── app.js       # state, validation, eligibility engine, rendering
Run locally
Open index.html in any modern browser. No install needed.

To serve it over HTTP instead:

bash
python3 -m http.server 8000
Then visit http://localhost:8000.

Notes and limitations
PAN and Aadhaar checks are simulated. No real verification service is called. A PAN ending in Z fails on purpose so you can test the error state.
Address autocomplete uses a small built-in list of cities.
Data is stored only in the browser's localStorage. Nothing is sent to a server, and submitting clears the saved draft.
Uploaded files are compressed in the browser; only file names, sizes and a small thumbnail are saved in the draft, so documents must be re-uploaded after a resume if you clear the draft.
Roadmap
Port to React and TypeScript with schema validation
Mock API for verification and submission
Playwright end-to-end tests for all three loan types
Architecture and API documentation
License
MIT

