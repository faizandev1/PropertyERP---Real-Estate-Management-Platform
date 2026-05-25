# PropertyERP Backend

PropertyERP is a real estate/property management backend built with ASP.NET Core Web API, Entity Framework Core, PostgreSQL, JWT authentication, and role-based access control.

---

## Tech Stack

```text
.NET 6
ASP.NET Core Web API
Entity Framework Core
PostgreSQL
JWT Authentication
Swagger
Role-based Authorization
```

---

## Project Structure

```text
PropertyERP.Api              API controllers, middleware, Program.cs
PropertyERP.Application      DTOs and interfaces
PropertyERP.Domain           Entities
PropertyERP.Infrastructure   DbContext, services, migrations
PropertyERP.Shared           Shared helpers
```

---

## Run Backend

From backend src folder:

```cmd
dotnet run --project PropertyERP.Api
```

Default local URL:

```text
https://localhost:7100
```

Swagger:

```text
https://localhost:7100/swagger
```

---

## Database Commands

Add migration:

```cmd
dotnet ef migrations add MigrationName --project PropertyERP.Infrastructure --startup-project PropertyERP.Api
```

Update database:

```cmd
dotnet ef database update --project PropertyERP.Infrastructure --startup-project PropertyERP.Api
```

Build project:

```cmd
dotnet build
```

---

## Test Login Accounts

### Admin

```json
{
  "phoneOrEmail": "03001112222",
  "password": "123456"
}
```

### Seller

```json
{
  "phoneOrEmail": "03009998888",
  "password": "123456"
}
```

### Buyer

```json
{
  "phoneOrEmail": "03001234567",
  "password": "123456"
}
```

---

## Main Features Completed

```text
Authentication and JWT login
Buyer, seller, admin roles
Seller profile management
Admin seller approval/reject/block
Property create/update/delete
Admin property approve/reject/restore/permanent delete
Property media upload/delete
Public property search
Advanced filters and pagination
Homepage API
Buyer inquiries/leads
Seller inquiry management
Admin inquiry management
Buyer favorites
Recently viewed properties
Buyer dashboard
Seller dashboard
Admin dashboard
Admin reports
Admin chart reports
Notification system
Unread notification count
System settings API
Default settings seed endpoint
File cleanup API
Global exception handling middleware
Health check API
Security and role protection
Validation and duplicate inquiry protection
```

---

## API Documentation

See:

```text
API_ENDPOINTS.md
```

---

## Health Check

```http
GET /api/Health
```

Expected response:

```json
{
  "success": true,
  "message": "API and database are healthy.",
  "apiStatus": "OK",
  "databaseStatus": "OK",
  "serverTimeUtc": "2026-05-22T..."
}
```

---

## Auth Header

For protected APIs:

```text
Authorization: Bearer YOUR_TOKEN_HERE
```

---

## Production Notes

```text
Update CORS allowed frontend URLs before deployment.
Use strong JWT secret in production.
Keep Swagger disabled in production.
Use HTTPS.
Keep database connection string secure.
Run migrations before starting production server.
```
Use appsettings.Production.example.json as a template and create real appsettings.Production.json on the server.
---

 