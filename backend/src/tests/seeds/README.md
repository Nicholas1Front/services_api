# Database seeds

These seeds create development data for the users, services, tasks, and notes modules.

## Run

From the repository root, with the Docker services running and the database migrations already applied:

```powershell
docker compose exec backend npm run seed
```

The command is safe to run more than once: it uses stable IDs and upserts, so it updates the records managed by this seed instead of creating duplicates.

## Development accounts

| Email | Password | Role |
| --- | --- | --- |
| admin@gmail.com | 1234567 | ADMIN |
| developer@gmail.com | 12345678 | DEVELOPER |
| designer@gmail.com | 12345678 | DESIGNER |
| qa@gmail.com | 12345678 | QA |

The admin password is intentionally the value requested for local development. The user-creation schema requires at least 8 characters, but this seed inserts the bcrypt hash directly so the requested account can still be used to test login. Do not reuse this password outside local development.

## Relationships

- All three services are owned by the admin account.
- Each service has role visibility configured.
- Tasks belong to services, were created by the admin, and are assigned to the seeded developer, designer, or QA user.
- Task visibility roles are a subset of the parent service visibility roles.
- Notes belong to the admin and reference existing services, tasks, or the admin user through the polymorphic `entityId` / `entityTable` fields.

The seed does not create or modify schema/migrations. Apply migrations before running it.
