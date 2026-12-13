
# Kerbwise Order Desk

A responsive order management dashboard built with React and Vite for independent shops.

## Features

- Displays orders from the supplied API.
- Search by customer name or order number.
- Filter orders by status.
- Sort by date, total, customer and status.
- Pagination with 50 orders per page.
- View individual order details.
- Mark paid orders as fulfilled.
- Export all matching orders to CSV for Excel.
- Automatic order refresh every 15 seconds.
- Dark mode.
- Responsive layout for mobile and desktop.
- Loading, empty and error states.

## Requirements

- Node.js 18 or newer.
- npm.

## Setup

1. Open a terminal in the main challenge folder.
2. Start the API:

   ```bash
   node orders-server.js
   ```

3. Open another terminal in the `order-desk` folder:

   ```bash
   cd order-desk
   npm install
   npm run dev
   ```

4. Open the local URL displayed by Vite.

## API

The frontend connects to:

`http://localhost:4000`

Authentication uses the supplied demo bearer token.

## Real-mode testing

To run the API in real mode, stop the normal server and run:

```bash
node orders-server.js --real
```

Follow the supplied API notes and challenge instructions to test incoming orders and fulfilment behaviour.

## Implementation decisions

- The API is the source of truth for order data.
- Fulfilment requests include the order version to support conflict detection.
- Only paid orders are offered for fulfilment.
- Phone numbers are not displayed in the main dashboard.
- CSV export follows the active search and status filters.

## AI assistance disclosure

AI tools were used to assist with code drafting, debugging and documentation. The implementation was reviewed and tested by the candidate.

## Known limitations

- The dashboard refreshes periodically rather than using a push-based live connection.
- Further accessibility and real-mode testing is required.

