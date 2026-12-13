# DECISIONS — Kerbwise Order Desk

## Findings from the packing-room console log

### 1. Order totals do not match the API
The API returned totals of £160.90, £185.90, £88.00 and £149.50 for orders 2265, 2270, 2273 and 2274. The rendered panel displayed £241.35, £309.84, £132.00 and £249.16 respectively.

**Decision:** Treat the API response as the source of truth. Do not use the displayed totals for payment or packing decisions until the discrepancy is investigated and corrected.

### 2. Duplicate printing
The log records repeated calls to `window.print()`, increasing from one to four.

**Decision:** Printing must be an explicit, deliberate action. Scanner Enter events must not trigger printing. Prevent repeated print requests while a print operation is active.

### 3. Notes are not shared reliably
A note saved on order 2265 on the laptop was missing when the same order was opened on a packer's phone.

**Decision:** Notes must be saved to and retrieved from the shared API, not kept only in local browser state. Verify persistence across devices.

### 4. Scanner and keyboard interaction
The USB scanner types an order number and presses Enter. The log shows Enter triggering printing.

**Decision:** Separate order lookup from printing. Scanning an order should open its details without automatically printing.

### 5. Operational readiness
The total discrepancies, duplicate print calls and missing notes create risks for fulfilment.

**Decision:** Do not approve the current order panel for live packing until these issues are fixed and tested.

## Testing still required
- Test scanning multiple orders consecutively.
- Confirm one deliberate print action produces one slip.
- Compare displayed totals against API totals.
- Save a note on one device and verify it on another.
- Test keyboard-only navigation and Escape behaviour.
- Verify the real-mode API and concurrent updates.

## Limitations
The console excerpt shows symptoms but does not establish the underlying code-level causes. Those causes require investigation before fixes are confirmed.

