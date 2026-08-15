# RentFlow

### Property operations, organized around the way managers actually work.

RentFlow is a full-stack property operations platform that centralizes **properties, units, tenants, leases, payments, and maintenance** into a single operational workspace.

It is designed around a simple business problem: property managers often have to coordinate information across spreadsheets, documents, payment records, and communication channels. RentFlow connects these records so that operational information can be tracked consistently and acted on from one place.

---

## The Problem

Managing rental properties involves more than maintaining a list of properties.

A property manager needs to know:

* Which units are occupied or vacant?
* Which tenant occupies a particular unit?
* Which leases are currently active?
* How much rent is due?
* Which payments are pending or overdue?
* Which maintenance requests require attention?
* Which operational records are connected to each other?

When these workflows are handled through disconnected spreadsheets and records, it becomes difficult to maintain a reliable view of the portfolio.

**RentFlow addresses this by connecting the operational lifecycle of a rental property.**

```text
Property
   ↓
Unit
   ↓
Tenant
   ↓
Lease
   ↓
Payment

Unit
   ↓
Maintenance Request
```

---

## Key Features

### 🏢 Property & Unit Management

Manage properties and their individual rental units from one workspace.

* Create and manage properties
* Add units to properties
* Track unit numbers
* Track monthly rent
* Track occupancy status
* Identify vacant, occupied, and maintenance units

### 👤 Tenant Management

Maintain centralized tenant records.

* Add tenants
* Store contact information
* Track tenant status
* Associate tenants with leases
* View tenant information from operational workflows

### 📄 Lease Management

Manage the contractual relationship between tenants and units.

* Create leases
* Associate tenants with units
* Define lease start and end dates
* Track monthly rent
* Record security deposits
* Track lease status

### 💳 Payment Management

Track rental payment obligations and transactions.

* Associate payments with leases
* Record payment amounts
* Track due dates
* Record payment dates
* Track Pending, Paid, and Overdue states
* Record payment methods
* Store transaction references
* Add payment notes

### 🔧 Maintenance Management

Track maintenance requests from reporting through resolution.

* Associate requests with tenants and units
* Record issue titles and descriptions
* Set priority
* Track request status
* Assign maintenance personnel
* Record estimated and actual costs
* Track resolution information

### 📊 Operational Dashboard

Provide a consolidated view of important property operations.

The dashboard surfaces information such as:

* Portfolio size
* Unit occupancy
* Rental information
* Payment status
* Maintenance activity
* Operational records

### 🔐 Authentication

RentFlow uses authenticated access to protect operational functionality.

* JWT-based authentication
* Access and refresh tokens
* Authenticated API endpoints
* Role-aware backend permissions

---

# Business Rules

RentFlow is built around explicit business rules rather than treating every feature as independent CRUD.

## 1. Property → Unit Relationship

A unit must belong to a property.

```text
Property
  ├── Unit A-101
  ├── Unit A-102
  └── Unit A-103
```

A unit cannot exist as an independent rental asset without a parent property.

---

## 2. Unit Occupancy

Each unit has an operational status:

```text
VACANT
OCCUPIED
MAINTENANCE
```

This allows the property manager to distinguish between:

* units available for occupancy
* units currently occupied
* units temporarily unavailable because of maintenance

---

## 3. Tenant Identity

A tenant is represented as an individual record containing:

* First name
* Last name
* Email
* Phone
* Status

Tenant records can then participate in lease and maintenance workflows.

---

## 4. Tenant → Lease Relationship

A lease connects a tenant to a specific unit.

```text
Tenant
   ↓
Lease
   ↓
Unit
   ↓
Property
```

This creates a traceable relationship between the person occupying a property and the physical unit they occupy.

---

## 5. Lease Financial Information

A lease contains:

* Start date
* End date
* Monthly rent
* Security deposit
* Status

Lease status is represented as:

```text
ACTIVE
EXPIRED
TERMINATED
```

This allows the system to distinguish a currently active agreement from a completed or terminated lease.

---

## 6. Payment → Lease Relationship

Payments are associated with leases rather than directly with properties or tenants.

```text
Payment
   ↓
Lease
   ├── Tenant
   └── Unit
```

This provides context for every payment record.

A payment can therefore be traced back to:

**Payment → Lease → Tenant + Unit → Property**

---

## 7. Payment Status

Payment records support:

```text
PENDING
PAID
OVERDUE
```

A payment also supports:

* due date
* payment date
* amount
* payment method
* transaction reference
* notes

Supported payment methods include:

```text
CASH
UPI
BANK_TRANSFER
CARD
```

---

## 8. Maintenance → Tenant + Unit

A maintenance request is associated with both a tenant and a unit.

```text
Maintenance Request
       ↓
    Tenant
       +
      Unit
```

This means an operational issue can be traced to both:

* who reported/occupies the unit
* which physical unit requires attention

---

## 9. Maintenance Priority

Maintenance requests can be prioritized as:

```text
LOW
MEDIUM
HIGH
URGENT
```

This allows property managers to distinguish routine requests from issues requiring immediate attention.

---

## 10. Maintenance Workflow

Maintenance requests follow an operational lifecycle:

```text
OPEN
  ↓
IN_PROGRESS
  ↓
RESOLVED
```

A request can also be:

```text
CANCELLED
```

This provides a simple workflow from issue reporting to resolution.

---

## 11. Maintenance Cost Tracking

Maintenance requests support both:

* estimated cost
* actual cost

This allows managers to compare expected and realized maintenance expenditure.

---

# System Architecture

RentFlow follows a modern full-stack architecture:

```text
┌──────────────────────────┐
│       React Frontend     │
│                          │
│ Dashboard                │
│ Properties               │
│ Tenants                  │
│ Leases                   │
│ Payments                 │
│ Maintenance              │
└────────────┬─────────────┘
             │
             │ REST API
             ▼
┌──────────────────────────┐
│    Django REST Framework │
│                          │
│ Authentication           │
│ Serializers              │
│ ViewSets                 │
│ Permissions              │
│ Business Logic           │
└────────────┬─────────────┘
             │
             │ ORM
             ▼
┌──────────────────────────┐
│       PostgreSQL         │
│                          │
│ Users                    │
│ Properties               │
│ Units                    │
│ Tenants                  │
│ Leases                   │
│ Payments                 │
│ Maintenance              │
└──────────────────────────┘
```

---

# Tech Stack

## Frontend

* React
* JavaScript
* Vite
* Lucide React
* CSS

## Backend

* Python
* Django
* Django REST Framework
* Simple JWT

## Database

* PostgreSQL

## API Architecture

* RESTful APIs
* JSON
* JWT authentication
* Django REST Framework serializers and ViewSets

---

# Project Structure

```text
rentflow/
│
├── backend/
│   ├── accounts/
│   ├── dashboard/
│   ├── leases/
│   ├── maintenance/
│   ├── payments/
│   ├── properties/
│   ├── tenants/
│   ├── config/
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
└── .gitignore
```

> `.env` is intentionally excluded from version control. Use `.env.example` as the configuration template.

---

# API Domains

The backend is organized around business domains rather than one large application.

```text
/api/auth/
/api/properties/
/api/tenants/
/api/leases/
/api/payments/
/api/maintenance/
/api/dashboard/
```

This separation keeps the API easier to maintain and allows each operational area to evolve independently.

---

# Authentication Flow

RentFlow uses JWT authentication.

```text
User
 ↓
Login
 ↓
Django Authentication
 ↓
Access Token + Refresh Token
 ↓
Authenticated API Requests
 ↓
Protected Resources
```

Protected endpoints require a valid access token.

---

# Data Relationships

The core data model can be represented as:

```text
Property
   │
   └──< Unit
          │
          ├──< Lease >── Tenant
          │       │
          │       └──< Payment
          │
          └──< Maintenance Request >── Tenant
```

This relational structure allows operational information to remain connected rather than duplicated across independent records.

---

# Error Handling

The application handles common operational and API failure scenarios instead of assuming every request succeeds.

Examples include:

* authentication failures
* missing authentication credentials
* invalid API responses
* unsuccessful HTTP requests
* empty datasets
* invalid form data
* unavailable records
* failed data loading
* retry states for failed requests

The frontend provides loading, empty, error, and retry states where appropriate.

---

# Security

Sensitive configuration is kept outside version control.

Environment-specific values such as:

```text
SECRET_KEY
DB_PASSWORD
DB_USER
DB_NAME
```

are loaded through environment configuration.

The repository includes:

```text
backend/.env.example
```

rather than the actual `.env` file.

---

# Getting Started

## Prerequisites

Make sure you have installed:

* Python 3.12+
* Node.js
* PostgreSQL
* Git

---

## 1. Clone the repository

```bash
git clone https://github.com/ridhishettyy/rentflow.git
cd rentflow
```

---

## 2. Backend setup

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

---

## 3. Environment configuration

Create:

```text
backend/.env
```

using:

```text
backend/.env.example
```

as the template.

Configure your local PostgreSQL database and credentials.

---

## 4. Run migrations

```bash
python manage.py migrate
```

---

## 5. Start the Django server

```bash
python manage.py runserver
```

The backend will run locally at:

```text
http://127.0.0.1:8000/
```

---

## 6. Frontend setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

---

# Operational Workflow

A typical property-management workflow in RentFlow looks like:

```text
1. Create Property
        ↓
2. Add Units
        ↓
3. Add Tenant
        ↓
4. Create Lease
        ↓
5. Record Payments
        ↓
6. Track Maintenance
        ↓
7. Monitor Operations
```

The objective is to keep each step connected to the underlying business record.

---

# Why RentFlow?

RentFlow was designed to demonstrate more than frontend screens and CRUD operations.

The project focuses on:

**Business problem identification**

Understanding a real operational problem before designing the system.

**Domain modeling**

Representing properties, units, tenants, leases, payments, and maintenance as related business entities.

**Workflow design**

Connecting records into meaningful operational workflows.

**API design**

Separating the React frontend from a Django REST backend.

**Data integrity**

Using relational models and foreign-key relationships to maintain connections between business entities.

**Operational visibility**

Surfacing important information through a centralized dashboard.

---

# Future Improvements

Potential future versions could include:

* Automated payment reminders
* Lease renewal notifications
* Tenant communication
* Document management
* Property-level financial reporting
* Maintenance vendor management
* Advanced analytics
* Automated overdue-payment workflows
* Email/SMS notifications
* Multi-property manager accounts
* Audit logs

---

# Project Status

**Current version: MVP**

The core property operations workflow is implemented across:

```text
✓ Authentication
✓ Dashboard
✓ Properties
✓ Units
✓ Tenants
✓ Leases
✓ Payments
✓ Maintenance
✓ Operational relationships
✓ Error/loading states
```

---

## Author

**Ridhi Shetty**

Built as a full-stack business operations project using React, Django REST Framework, and PostgreSQL.
