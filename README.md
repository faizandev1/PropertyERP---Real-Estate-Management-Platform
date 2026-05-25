# PropertyERP - Real Estate Management Platform

PropertyERP is a full-stack real estate ERP platform designed for managing property listings, seller accounts, buyer inquiries, admin approvals, media uploads, notifications, and location-based property discovery.

The system is built with ASP.NET Core for the backend, React and TypeScript for the frontend, Entity Framework Core for database access, and SQL Server for persistent storage. The project is structured for a professional real estate workflow where sellers can submit properties, admins can review and approve listings, and buyers can browse live properties through a public website.

## Project Overview

PropertyERP provides a complete workflow for a real estate marketplace and internal property management system.

Main roles:

- Admin
- Seller
- Buyer

Main modules:

- Public property website
- Seller dashboard
- Admin dashboard
- Buyer dashboard
- Property listing management
- Property approval workflow
- Property media management
- Buyer inquiries
- Notifications
- Website settings
- Map-based property location
- Cookie consent and visitor tracking preparation
- Chat-ready architecture for future Java-based chat integration

## Technology Stack

### Backend

- ASP.NET Core Web API
- C#
- Entity Framework Core
- SQL Server
- JWT Authentication
- Clean layered structure
- Repository/service-based architecture

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Axios
- React Router
- React Hot Toast
- Leaflet map integration

### Database

- SQL Server
- Entity Framework Core migrations

### Future/Planned Integration

- Java-based chat service
- Real-time messaging
- Advanced visitor analytics
- More admin reporting tools

## Main Features

### Public Website

- Live approved property listings
- Property search and filters
- Sale and rent listings
- Property detail page
- Property images
- Property map location
- Rooms and facilities display
- Buyer inquiry form
- Login-required seller contact options

### Seller Dashboard

- Seller property management
- Create property listing
- Edit property listing
- Upload property photos
- Manage property media
- Mark property as booked
- View seller inquiries
- Notifications
- Map-based location selection
- Room and facility counters:
  - Bedrooms
  - Washrooms
  - Kitchens
  - Lounges
  - Garages
  - Floors

### Admin Dashboard

- Review submitted properties
- Approve or reject property listings
- Manage property status
- View platform activity
- Manage website settings
- Review seller activity

### Buyer Features

- Browse live properties
- View property details
- Send inquiries
- Access seller contact after login
- View map location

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
│       │   ├── Common/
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
└── README.md
