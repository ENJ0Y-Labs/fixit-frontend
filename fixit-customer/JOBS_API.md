# Customer Jobs API Contract

This document describes the customer job and review endpoints. The backend implements the job routes and completed-job review route documented below. Payment intent creation is present as a fail-closed placeholder and does not create transactions.

## Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/customer/me/jobs?limit=50&cursor=<opaque>` | List jobs owned by the authenticated customer |
| GET | `/customer/me/jobs/{jobId}` | Read one job owned by the authenticated customer |
| POST | `/customer/me/jobs` | Create a customer job request and return the canonical saved resource |
| POST | `/customer/me/jobs/{jobId}/cancel` | Request cancellation; server validates whether the current state permits it |

All paths are relative to the configured `VITE_API_BASE_URL`. The backend must enforce customer authentication and ownership. A frontend route or hidden control is not authorization.

## List response

Use the repository's standard list envelope:

```json
{
  "data": {
    "items": [
      {
        "id": "job_123",
        "title": "Repair kitchen tap",
        "description": "The kitchen tap is leaking.",
        "category": { "name": "Plumbing" },
        "status": "IN_PROGRESS",
        "scheduledAt": "2026-11-23T10:00:00+01:00",
        "serviceLocation": "Rumuola, Port Harcourt",
        "agreedPrice": "12000.00",
        "payment": {
          "id": "payment_456",
          "status": "ESCROWED"
        },
        "provider": {
          "id": "provider_12",
          "name": "Provider name",
          "profession": "Plumber",
          "avatarUrl": "https://example.invalid/avatar.jpg",
          "ratingSummary": { "average": 4.8, "count": 12 }
        },
        "bidCount": 2,
        "availableActions": ["cancel"]
      }
    ],
    "nextCursor": null
  }
}
```

The money example uses decimal-string naira for illustration. The backend and frontend teams must confirm the chosen representation before implementation; the client must be updated if the backend uses integer kobo instead.

## Create request

The customer form sends the following JSON fields to `POST /customer/me/jobs`:

- `title` and `category`
- `description` and `urgency`
- `preferredDate` and `preferredTime` (nullable)
- `serviceLocation`
- `budget` (numeric; its unit must follow the agreed money representation)

The endpoint must validate the request and return the canonical saved job using the single-job response envelope below. The client does not generate a local job ID or insert a mock record when the request fails. Photo upload is not included in this request; the UI explicitly tells customers that photo upload is not connected.

## Single-job response

Return the canonical job resource using the same fields as a list item:

```json
{
  "data": {
    "id": "job_123",
    "title": "Repair kitchen tap",
    "status": "IN_PROGRESS",
    "availableActions": ["cancel"]
  }
}
```

The UI only enables actions explicitly returned by the backend. `availableActions` is an array of action identifiers; currently the customer screen recognizes `cancel`. Do not infer permission from a status label alone. Add a new action only after its backend behavior and authorization rules are documented.

## Fields and status values

Required for useful job presentation:

- `id`, `title`, `status`
- `category` as a string or an object with `name`
- Optional `description`, `scheduledAt`, `serviceLocation`, `fullAddress`, `urgency`
- Optional `agreedPrice` or `budget`; omit when no amount has been set
- Optional `provider` summary; omit when no provider has been assigned
- Optional `payment` summary; never imply escrow or payment success without server state
- Optional `photos` and `progressTimeline`
- `availableActions` to declare actions permitted for this resource and current state

Customer-facing status values currently understood by the UI include `AWAITING_BIDS`, `IN_PROGRESS`, `COMPLETED`, and `CANCELLED`. The normalizer also accepts common aliases such as `PENDING`, `OPEN`, `ASSIGNED`, and `CANCELED`. The backend remains the source of truth and must document its canonical enum.

## Reviews

- `POST /customer/me/jobs/{jobId}/review`

Request:

```json
{ "rating": 5, "comment": "Excellent work.", "anonymous": false }
```

The backend accepts ratings from 1 to 5, an optional comment up to 2,000 characters, and an optional anonymity flag. Only the customer who owns a job in `COMPLETED` status with an accepted provider can submit a review. One review per job is enforced. Anonymous reviews hide the customer's display name in review listings. Photo uploads are not supported.

## Payment placeholder

- `POST /customer/me/jobs/{jobId}/payment-intents`

The backend verifies job ownership and then responds with HTTP 503 and `PAYMENT_PROVIDER_UNCONFIGURED`. No transaction is created. The checkout UI must remain disabled and must not claim escrow, payment success, SSL-encrypted card processing, or a refund policy.

## Cancellation

The client sends `POST /customer/me/jobs/{jobId}/cancel`. The backend must re-check ownership and current job state, then return the canonical updated job. The UI only updates its list after the response confirms `status: "CANCELLED"`. Validation, forbidden, not-found, and conflict responses must use the shared API error envelope.

## Privacy and correctness

- Return only the signed-in customer's jobs.
- Do not return private provider/customer contact details unless a separate authorized feature explicitly needs them.
- Do not include internal moderation or security fields.
- Do not send mock/demo jobs in production responses.
- Use ISO 8601 timestamps with timezone offsets.
- Return canonical saved resources after mutations.
- The frontend displays unknown statuses as received rather than silently relabelling them.
