# PropertyERP - Real Estate Management Platform

PropertyERP is a full-stack real estate ERP platform designed for managing property listings, seller accounts, buyer inquiries, admin approvals, media uploads, notifications, public property search, map-based property discovery, nearby property search, and Python-powered image optimization with watermark protection.

The platform is built with ASP.NET Core Web API, React, TypeScript, Entity Framework Core, SQL Server, and a separate Python FastAPI image service. It supports a complete real estate workflow where sellers submit properties, admins review and approve listings, and buyers or visitors browse live approved properties from a public website.

---

## Project Overview

PropertyERP provides a professional real estate marketplace and internal property management system.

The platform supports three main roles:

- Admin
- Seller
- Buyer / Visitor

Main system modules include:

- Public property website
- Seller dashboard
- Admin dashboard
- Buyer dashboard
- Property listing management
- Property approval workflow
- Seller approval workflow
- Property media management
- Image optimization
- Watermark protection
- Buyer inquiries
- Notifications
- Website settings
- Homepage settings
- Map-based property location
- Nearby property search

---

## Technology Stack

### Backend

- ASP.NET Core Web API
- C#
- Entity Framework Core
- SQL Server
- JWT Authentication
- Role-based authorization
- REST API architecture
- Layered architecture
- Service-based business logic

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Axios
- React Router
- React Hot Toast
- Leaflet map integration
- Responsive dashboard layout

### Python Image Service

- Python
- FastAPI
- Pillow
- OpenCV
- NumPy
- Uvicorn

### Database

- SQL Server
- Entity Framework Core migrations

---

## Main Features

### Public Website

- Modern public property website
- Live approved property listings
- Property search by city
- Property search by muhalla
- Property search by purpose
- Property search by property type
- Property search by price
- Property search by area
- Nearby property search using browser location
- Interactive map with property pins
- Property detail page
- Property image gallery
- Property price display
- Property area display
- Property rooms and facilities display
- Property address display
- Property location map
- Buyer inquiry form
- Login-required seller contact visibility
- Admin-controlled homepage content
- Admin-controlled website settings
- Responsive design for desktop, tablet, and mobile

---

### Nearby Property Search

PropertyERP includes location-based nearby property discovery.

Workflow:

1. Visitor clicks the Near Me button.
2. Browser asks for location permission.
3. Frontend receives visitor latitude and longitude.
4. Frontend sends coordinates to the backend.
5. Backend compares visitor coordinates with saved property coordinates.
6. Backend returns nearby live approved properties.
7. Frontend updates property cards and map pins.

This allows buyers or visitors to quickly discover properties near their current location.

---

### Seller Dashboard

Seller dashboard includes complete property management tools.

Seller features:

- Seller registration
- Seller login
- Seller profile verification flow
- Seller dashboard overview
- Create property listing
- Edit property listing
- Delete property listing
- Upload property photos
- Manage property media
- Mark property as booked
- Mark property as live
- View buyer inquiries
- Receive notifications
- Map-based location selection
- Property status tracking

Property room and facility counters:

- Bedrooms
- Washrooms
- Kitchens
- Lounges
- Garages
- Floors

---

### Admin Dashboard

Admin dashboard gives complete control over platform activity and approvals.

Admin features:

- Admin dashboard overview
- Review seller accounts
- Approve sellers
- Reject sellers
- Review property listings
- Approve property listings
- Reject property listings
- Manage property status
- View platform activity
- Manage website settings
- Manage homepage content
- Manage footer content
- Manage public page content
- Manage watermark settings
- Receive admin notifications

---

### Buyer Features

Buyer and visitor features:

- Browse public live properties
- Search properties
- View property details
- View property location on map
- Send property inquiries
- Access seller contact after login
- Buyer dashboard
- Buyer notifications
- Track sent inquiries

---

### Image Optimization and Watermark Protection

PropertyERP includes a separate Python image service for uploaded property images.

The image service supports:

- Image compression
- WebP conversion
- Image resizing
- Blur detection
- Basic image enhancement
- Text watermark protection
- Admin-controlled watermark text
- Admin-controlled watermark position
- Admin-controlled watermark opacity
- Admin-controlled watermark size
- Safe backend fallback if Python service is offline

Admin can control:

- Watermark enabled or disabled
- Watermark type
- Watermark text
- Watermark position
- Watermark opacity
- Watermark size
- Maximum image width
- Maximum image height
- Final WebP quality

---

## Project Structure

```text
PropertyERP/
├── backend/
│   └── src/
│       ├── PropertyERP.Api/
│       │   ├── Controllers/
│       │   ├── Program.cs
│       │   └── appsettings.json
│       │
│       ├── PropertyERP.Application/
│       │   ├── DTOs/
│       │   └── Interfaces/
│       │
│       ├── PropertyERP.Domain/
│       │   └── Entities/
│       │
│       └── PropertyERP.Infrastructure/
│           ├── Data/
│           ├── Migrations/
│           └── Services/
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── auth/
│   │   │   ├── buyer/
│   │   │   ├── public/
│   │   │   └── seller/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── package.json
│   └── vite.config.ts
│
├── python-image-service/
│   ├── app/
│   │   ├── main.py
│   │   ├── image_optimizer.py
│   │   └── schemas.py
│   └── requirements.txt
│
└── README.md
```

---

## Backend Setup

Go to the backend source folder:

```bash
cd backend/src
```

Restore packages:

```bash
dotnet restore
```

Build the backend:

```bash
dotnet build
```

Apply database migrations:

```bash
dotnet ef database update --project PropertyERP.Infrastructure --startup-project PropertyERP.Api
```

Run backend API:

```bash
dotnet run --project PropertyERP.Api
```

Backend URL:

```text
https://localhost:7100
```

Swagger URL:

```text
https://localhost:7100/swagger
```

---

## Frontend Setup

Go to the frontend folder:

```bash
cd frontend
```

Install packages:

```bash
npm install
```

Build frontend:

```bash
npm run build
```

Run frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## Python Image Service Setup

Go to the Python image service folder:

```bash
cd python-image-service
```

Create virtual environment:

```bash
python -m venv .venv
```

Activate virtual environment on Windows:

```bash
.venv\Scripts\activate
```

Activate virtual environment on macOS or Linux:

```bash
source .venv/bin/activate
```

Install requirements:

```bash
pip install -r requirements.txt
```

Run Python image service:

```bash
uvicorn app.main:app --reload --port 8001
```

Python service URL:

```text
http://localhost:8001
```

Python API docs:

```text
http://localhost:8001/docs
```

---

## Core Workflow

```text
Seller registers
      ↓
Admin reviews seller
      ↓
Seller creates property
      ↓
Seller uploads property images
      ↓
Python image service compresses, enhances and watermarks images
      ↓
Property is submitted for admin approval
      ↓
Admin approves property
      ↓
Property becomes live on public website
      ↓
Buyer or visitor searches property
      ↓
Buyer sends inquiry
      ↓
Seller receives inquiry and notification
```

---

## Image Upload Flow

```text
Seller uploads image
      ↓
ASP.NET Core backend receives file
      ↓
Backend sends image to Python FastAPI service
      ↓
Python compresses image
      ↓
Python checks blur score
      ↓
Python enhances image if needed
      ↓
Python applies admin-controlled watermark
      ↓
Python returns optimized WebP image
      ↓
Backend saves final image
      ↓
Property media record is created
```

---

## Nearby Search Flow

```text
Visitor clicks Near Me
      ↓
Browser asks for location permission
      ↓
Frontend receives latitude and longitude
      ↓
Frontend sends coordinates to backend
      ↓
Backend compares coordinates with property latitude and longitude
      ↓
Backend returns nearby live properties
      ↓
Frontend updates cards and map pins
```

---

## Key Modules

### Authentication

- User registration
- User login
- JWT authentication
- Buyer role
- Seller role
- Admin role
- Protected dashboard routes
- Role-based API access

### Property Management

- Create property
- Edit property
- Delete property
- Upload property media
- Manage property images
- Toggle booked/live status
- Public property search
- Nearby property search
- Property approval status

### Seller Management

- Seller profile
- Seller verification
- Seller dashboard stats
- Seller property management
- Seller inquiry management
- Seller notifications

### Buyer Management

- Buyer dashboard
- Buyer inquiries
- Buyer notifications
- Public property browsing

### Admin Management

- Admin dashboard
- Seller approval
- Property approval
- Website settings
- Watermark settings
- Platform notifications

### System Settings

- Site name
- Site tagline
- Support contact details
- Homepage hero content
- Hero image and overlay
- Search filter style
- Homepage card style
- Footer content
- About page content
- Contact page content
- Image watermark configuration

---

## ER Diagram

```text
Users
 ├── Id
 ├── FullName
 ├── Email
 ├── PasswordHash
 ├── Role
 ├── IsApproved
 └── CreatedAt

Properties
 ├── Id
 ├── SellerId
 ├── Title
 ├── Description
 ├── Price
 ├── City
 ├── Muhalla
 ├── Address
 ├── Purpose
 ├── PropertyType
 ├── Area
 ├── Bedrooms
 ├── Washrooms
 ├── Kitchens
 ├── Lounges
 ├── Garages
 ├── Floors
 ├── Latitude
 ├── Longitude
 ├── Status
 ├── IsBooked
 └── CreatedAt

PropertyMedia
 ├── Id
 ├── PropertyId
 ├── FileUrl
 ├── FileType
 ├── IsMainImage
 └── CreatedAt

PropertyInquiries
 ├── Id
 ├── PropertyId
 ├── BuyerId
 ├── SellerId
 ├── Name
 ├── Email
 ├── Phone
 ├── Message
 └── CreatedAt

Notifications
 ├── Id
 ├── UserId
 ├── Title
 ├── Message
 ├── IsRead
 └── CreatedAt

WebsiteSettings
 ├── Id
 ├── SiteName
 ├── Tagline
 ├── HeroTitle
 ├── HeroSubtitle
 ├── ContactEmail
 ├── ContactPhone
 ├── FooterText
 └── UpdatedAt

ImageSettings
 ├── Id
 ├── WatermarkEnabled
 ├── WatermarkText
 ├── WatermarkPosition
 ├── WatermarkOpacity
 ├── WatermarkSize
 ├── MaxWidth
 ├── MaxHeight
 └── WebPQuality
```

---

## API Areas

### Authentication API

- Register user
- Login user
- Get current user
- Role-based authorization

### Admin API

- Get admin dashboard data
- Approve sellers
- Reject sellers
- Approve properties
- Reject properties
- Manage website settings
- Manage image and watermark settings

### Seller API

- Get seller dashboard data
- Create property
- Update property
- Delete property
- Upload property images
- Manage property status
- View seller inquiries

### Buyer API

- View buyer dashboard
- View buyer inquiries
- View notifications

### Public Property API

- Get live approved properties
- Get property details
- Search properties
- Search nearby properties
- Submit property inquiry

### Image API

- Upload image
- Optimize image
- Convert image to WebP
- Apply watermark
- Save final image

---

## Important System Logic

### Property Approval

- Seller creates property.
- Property is saved as pending.
- Admin reviews property.
- Admin approves or rejects property.
- Only approved properties are shown on the public website.

### Seller Approval

- Seller registers account.
- Seller account can be reviewed by admin.
- Admin approves seller profile.
- Approved seller can manage property listings.

### Inquiry Logic

- Buyer or visitor opens property detail page.
- Buyer submits inquiry form.
- Inquiry is saved in the database.
- Seller receives inquiry.
- Seller receives notification.
- Admin can monitor platform activity.

### Map Logic

- Seller selects property location on map.
- Latitude and longitude are saved with property.
- Public website shows property pin on map.
- Nearby search uses saved coordinates.

### Image Logic

- Seller uploads image.
- Backend validates image.
- Backend calls Python image service.
- Python service optimizes image.
- Python service applies watermark if enabled.
- Backend saves final optimized image.
- Property image appears in listing and detail page.

---

## Responsive Design

PropertyERP is built with responsive layouts for:

- Desktop
- Laptop
- Tablet
- Mobile

Responsive areas include:

- Public website
- Property cards
- Property detail page
- Seller dashboard
- Admin dashboard
- Buyer dashboard
- Sidebar navigation
- Forms
- Map sections
- Image galleries

---

## Security Features

- JWT authentication
- Role-based authorization
- Protected API endpoints
- Protected dashboard routes
- Seller-only property management
- Admin-only approval controls
- Login-required seller contact visibility
- Secure inquiry handling
- Backend validation
- Controlled image upload processing

---

## Performance Features

- Optimized React frontend
- Vite build system
- WebP image conversion
- Image compression
- Lazy image loading support
- API-based filtering
- Separate Python image processing service
- Clean backend service architecture
- SQL Server persistent storage

---

## Top Project Highlights

- Complete real estate ERP workflow
- Public property marketplace website
- Seller dashboard
- Admin dashboard
- Buyer dashboard
- Property approval system
- Seller approval system
- Map-based property discovery
- Nearby property search
- Property inquiry system
- Notification system
- Image upload management
- Python-powered image optimization
- WebP conversion
- Watermark protection
- Website settings management
- Mobile and tablet responsive UI
- Professional full-stack architecture

---

## Why This Project Is Useful

PropertyERP is useful for real estate businesses, property dealers, housing agencies, and marketplace platforms that need a complete digital property management system.

It helps manage:

- Property listings
- Seller accounts
- Buyer inquiries
- Admin approvals
- Property images
- Website content
- Notifications
- Map-based property locations
- Nearby property discovery

The system can be used as a base for a real estate marketplace, agency CRM, property listing portal, or internal real estate ERP platform.

---

## Future Improvements

Possible future improvements:

- Online payment integration
- Property booking payment system
- Advanced analytics dashboard
- Property comparison feature
- Saved favorite properties
- Email notification system
- SMS notification system
- Chat between buyer and seller
- Advanced admin reports
- Multi-city property management
- Multi-language support
- SEO-friendly public property pages
- Advanced property recommendation system

---

 
