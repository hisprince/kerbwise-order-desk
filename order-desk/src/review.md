# Code Review — Order Panel Pull Request

## Overall decision: Request changes

The pull request introduces important functionality, but it is not safe to merge in its current state. The implementation has correctness, security, accessibility, data-persistence and testing problems.

## Top 5 issues (ranked)

### 1. Incorrect order totals — Critical
**File:** `app/orders/OrderPanel.tsx`

The code calculates each line as `l.lineTotal * l.qty`. The API already provides order totals, and the packing-room log shows that the rendered totals do not match the API:

- Order 2265: API £160.90, panel £241.35.
- Order 2270: API £185.90, panel £309.84.
- Order 2273: API £88.00, panel £132.00.
- Order 2274: API £149.50, panel £249.16.

**Required change:** Verify the API's line-total semantics and use the authoritative order total. Add tests proving the panel and packing slip show the correct amount.

**Merge blocker:** Yes. Incorrect totals can cause shops to pack or charge orders incorrectly.

### 2. Enter triggers printing globally and repeatedly — Critical
**File:** `app/orders/OrderPanel.tsx`

The keydown listener calls `window.print()` whenever Enter is pressed. It does not check the focused element or whether the scanner has just submitted an order. It also has no cleanup function.

The console log confirms repeated print calls, increasing to four for an order.

**Required change:** Remove global Enter-to-print behaviour. Scanning should open the order, while printing should require a deliberate print action. Ensure one action cannot trigger duplicate printing.

**Merge blocker:** Yes. Duplicate slips can confuse the packing process.

### 3. Notes are stored in localStorage instead of shared storage — High
**File:** `app/orders/OrderPanel.tsx`

`localStorage` only saves the note in the current browser on the current device. It does not make the note available to other packers.

The console log confirms that a note saved on the laptop was missing when the same order was opened on a phone.

**Required change:** Save and retrieve notes through shared server-side storage, with suitable loading and error handling. Confirm that notes persist across devices.

**Merge blocker:** Yes. Packers can miss important customer or colleague instructions.

### 4. Unsafe HTML rendering and exposed customer information — High
**File:** `app/orders/OrderPanel.tsx`

The code uses `dangerouslySetInnerHTML` to render `order.notes`. If note content contains malicious HTML, it may execute in the browser.

The slip also displays the customer's phone number. Customer phone numbers are personal data and should not be exposed unnecessarily to every packer.

**Required change:** Render notes as ordinary React text unless trusted, sanitised HTML is genuinely required. Remove phone numbers from the packing slip unless an authorised operational requirement justifies displaying them.

**Merge blocker:** Yes, until the unsafe HTML issue is addressed.

### 5. Missing effect cleanup, weak accessibility and inadequate tests — High
**Files:** `app/orders/OrderPanel.tsx`, `app/orders/OrderPanel.test.tsx`

The `useEffect` adds a keydown listener but never removes it. Reopening or changing orders can leave old listeners active. The initial `localStorage` access also happens during render, which can fail in server-rendered environments.

The close control is a clickable span rather than an accessible button. The table also lacks a table body.

The only test checks a snapshot. It does not test printing, notes, totals, keyboard behaviour, loading or failures.

**Required change:**
- Add and clean up event listeners correctly.
- Handle browser-only storage safely.
- Use accessible buttons and appropriate table markup.
- Add behavioural tests for totals, printing, notes, Escape, loading and API errors.

**Merge blocker:** Yes, because the current implementation has untested behaviour and can leave active event listeners behind.

## Additional observations

- `getOrder(id).then(setOrder)` has no error handling.
- The request should handle an order ID changing while a previous request is still pending.
- `useState<any>` weakens type safety; define an Order type.
- The fixed 420px panel needs responsive styling for smaller screens.
- The packing slip should be isolated from the rest of the panel during printing.
- The close control needs keyboard support and an accessible label.

## Final recommendation

Request changes. Do not merge this PR until the incorrect totals, repeated printing, note synchronisation and unsafe HTML issues are resolved. The test suite should also cover the actual packing workflow, not just component rendering.

