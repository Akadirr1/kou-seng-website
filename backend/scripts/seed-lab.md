# KOUSENG local lab fixtures

Run inside the local Compose backend with `NODE_ENV=test` and
`MONGODB_URI=mongodb://mongodb:27017/kouseng_test`:

```sh
node scripts/seed-lab.js
```

Creates 1,000 announcements, 600 submissions, 150 contact messages and
50 game jam applications (1,800 documents total). All data is synthetic,
with non-deliverable example.invalid addresses and deterministic IDs.
No accounts, credentials, mail queue jobs or production data are created.
The script validates the model schemas and inserts missing fixture IDs only.
Existing records, including edited fixture records, are preserved.
No database is dropped. It refuses any other environment or connection URI.

Public read endpoints for the lab include GET /announcements (pagination and
search) and GET /announcements/:id. Other seeded collections are available
through the application's normal authenticated routes.
