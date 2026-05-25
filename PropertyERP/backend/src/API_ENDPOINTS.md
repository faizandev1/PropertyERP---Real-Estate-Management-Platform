# PropertyERP API Endpoints

Base URL:

```text
https://localhost:7100
```

---

# 1. Auth APIs

## Register

```http
POST /api/Auth/register
```

## Login

```http
POST /api/Auth/login
```

---

# 2. Public APIs

## Homepage data

```http
GET /api/Home
```

## Public live property search

```http
GET /api/Property/live
```

## Public property detail

```http
GET /api/Property/live/{propertyId}
```

## Public filter options

```http
GET /api/PropertyFilter/options
```

## Public system settings

```http
GET /api/SystemSetting/public
```

## Public system setting by key

```http
GET /api/SystemSetting/key/{settingKey}
```

## Visitor tracking

```http
POST /api/VisitorTracking/track
```

## Cookie consent

```http
POST /api/CookieConsent/save
```

---

# 3. Buyer APIs

Requires buyer login token.

## Buyer dashboard stats

```http
GET /api/PropertyInquiry/buyer/dashboard
```

## Buyer inquiries

```http
GET /api/PropertyInquiry/buyer/my
GET /api/PropertyInquiry/detail/{inquiryId}
```

## Create property inquiry

```http
POST /api/PropertyInquiry/create
```

Example body:

```json
{
  "propertyId": "PROPERTY_ID_HERE",
  "name": "Test Buyer",
  "phoneNumber": "03001234567",
  "message": "I am interested in this property."
}
```

## Favorite properties

```http
GET /api/FavoriteProperty/my
POST /api/FavoriteProperty/toggle
```

## Recently viewed properties

```http
GET /api/RecentlyViewedProperty/my
POST /api/RecentlyViewedProperty/add
```

---

# 4. Seller APIs

Requires seller login token.

## Seller profile

```http
GET /api/Seller/profile
POST /api/Seller/profile
PUT /api/Seller/profile
```

## Seller dashboard

```http
GET /api/SellerDashboard/summary
```

## Seller properties

```http
GET /api/Property/my
GET /api/Property/my/{propertyId}
POST /api/Property/create
PUT /api/Property/update
DELETE /api/Property/delete
POST /api/Property/toggle-booked
```

## Property media

```http
POST /api/Property/media
GET /api/Property/media/{propertyId}
DELETE /api/Property/media
```

## Seller inquiries

```http
GET /api/PropertyInquiry/seller/my
GET /api/PropertyInquiry/detail/{inquiryId}
POST /api/PropertyInquiry/mark-status/{inquiryId}
```

Example mark status body:

```json
{
  "status": "contacted"
}
```

Allowed statuses:

```text
new
contacted
closed
```

---

# 5. Admin APIs

Requires admin login token.

## Admin dashboard

```http
GET /api/Admin/dashboard
```

## Admin users

```http
GET /api/Admin/users
POST /api/Admin/users/block/{userId}
POST /api/Admin/users/unblock/{userId}
```

## Admin sellers

```http
GET /api/Admin/sellers
GET /api/Admin/sellers/pending
GET /api/Admin/sellers/{sellerProfileId}
POST /api/Admin/sellers/approve
POST /api/Admin/sellers/reject
POST /api/Admin/sellers/block
```

## Admin properties

```http
GET /api/Admin/properties
GET /api/Admin/properties/pending
GET /api/Admin/properties/{propertyId}
POST /api/Admin/properties/approve
POST /api/Admin/properties/reject
POST /api/Admin/properties/restore
DELETE /api/Admin/properties/permanent-delete
```

## Admin inquiries

```http
GET /api/PropertyInquiry/admin/all
GET /api/PropertyInquiry/detail/{inquiryId}
POST /api/PropertyInquiry/mark-status/{inquiryId}
```

## Admin reports

```http
GET /api/AdminReport/summary
GET /api/AdminReport/charts
```

## System settings

```http
GET /api/SystemSetting/admin/all
POST /api/SystemSetting/admin/upsert
POST /api/SystemSetting/admin/seed-defaults
```

Example upsert body:

```json
{
  "settingKey": "site_name",
  "settingValue": "Property ERP",
  "description": "Website name",
  "isPublic": true
}
```

Allowed setting keys:

```text
site_name
support_phone
support_email
currency
default_city
maintenance_mode
```

## File cleanup

```http
POST /api/FileCleanup/unused-property-files
```

---

# 6. Notifications

Requires any logged-in user token.

## My notifications

```http
GET /api/Notification/my
```

## Unread count

```http
GET /api/Notification/unread-count
```

## Mark one notification read

```http
POST /api/Notification/mark-read/{notificationId}
```

## Mark all notifications read

```http
POST /api/Notification/mark-all-read
```

---

# 7. Test Login Accounts

## Admin

```json
{
  "phoneOrEmail": "03001112222",
  "password": "123456"
}
```

## Seller

```json
{
  "phoneOrEmail": "03009998888",
  "password": "123456"
}
```

## Buyer

```json
{
  "phoneOrEmail": "03001234567",
  "password": "123456"
}
```

---

# 8. Auth Header Format

For protected APIs, send token like this:

```text
Authorization: Bearer YOUR_TOKEN_HERE
```

---

# 9. Common Status Codes

```text
200 OK              Request successful
400 Bad Request     Validation error
401 Unauthorized    Token missing or invalid
403 Forbidden       Role not allowed
404 Not Found       Data not found
500 Server Error    Unexpected backend error
```

---

# 10. Notes for Frontend

- Public APIs do not need token.
- Buyer APIs require buyer token.
- Seller APIs require seller token.
- Admin APIs require admin token.
- Notification APIs require any logged-in user token.
- Property inquiry duplicate protection is enabled.
- Same phone number cannot send duplicate inquiry for same property within 24 hours.
- System settings are controlled by allowed keys only.