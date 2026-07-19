# Appointment System

A simplified appointment scheduling REST API built with **NestJS**, **TypeScript**, **MikroORM**, and **PostgreSQL**.

The system allows users to create, view, update, and cancel appointments while managing configurable working days, operating hours, slot duration, and maximum appointment duration. It also provides an API to retrieve available appointment slots and prevents double bookings.

## Features

* Create, retrieve, update, and cancel appointments
* Retrieve appointments by date
* Retrieve available appointment slots for a selected date
* Prevent double booking of appointment slots
* Prevent updating cancelled appointments
* Prevent cancelling an already cancelled appointment
* Configurable working days
* Configurable operating hours
* Configurable appointment slot duration
* Configurable maximum number of slots per appointment
* Validate appointment requests against the current configuration
* Swagger API documentation
* Request validation using `class-validator`

## Tech Stack

* **Backend:** NestJS
* **Language:** TypeScript
* **ORM:** MikroORM
* **Database:** PostgreSQL
* **API Documentation:** Swagger / OpenAPI
* **Validation:** class-validator / class-transformer

## Prerequisites

Before running the application, make sure you have the following installed:

* Node.js
* npm
* PostgreSQL

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/motion3y3/appointment-system
cd appointment-system
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root and configure your PostgreSQL connection.

Example:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=appointment_system
```

> Update the environment variable names and values according to the database configuration used by the application.

### 4. Create the database

Create a PostgreSQL database for the application.

```sql
CREATE DATABASE appointment_system;
```

### 5. Run the application

Start the application in development mode:

```bash
npm run start:dev
```

The API will be available at:

```text
http://localhost:3000
```

## API Documentation

Swagger documentation is available at:

```text
http://localhost:3000/api
```

The Swagger UI provides an interactive interface for viewing and testing the available API endpoints.

## API Endpoints

### Configuration

The configuration controls the rules used by the appointment scheduling system.

| Method  | Endpoint         | Description                          |
| ------- | ---------------- | ------------------------------------ |
| `POST`  | `/configuration` | Create the appointment configuration |
| `GET`   | `/configuration` | Retrieve the current configuration   |
| `PATCH` | `/configuration` | Update the current configuration     |

Only one configuration is allowed in the system.

Example configuration:

```json
{
  "slotDuration": 30,
  "maxSlotsPerAppointment": 5,
  "startTime": "09:00",
  "endTime": "18:00",
  "workingDays": [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday"
  ]
}
```

### Appointments

| Method  | Endpoint                   | Description                                      |
| ------- | -------------------------- | ------------------------------------------------ |
| `POST`  | `/appointments`            | Create a new appointment                         |
| `GET`   | `/appointments`            | Retrieve all appointments                        |
| `GET`   | `/appointments/:id`        | Retrieve an appointment by ID                    |
| `GET`   | `/appointments/date/:date` | Retrieve active appointments for a specific date |
| `PATCH` | `/appointments/:id`        | Update an existing appointment                   |
| `PATCH` | `/appointments/:id/cancel` | Cancel an existing appointment                   |

#### Create an appointment

```http
POST /appointments
```

Request body:

```json
{
  "customerName": "John Doe",
  "date": "2026-07-20",
  "time": "10:00",
  "numberOfSlots": 2
}
```

Assuming a 30-minute slot duration, this creates an appointment from:

```text
10:00 - 11:00
```

#### Retrieve an appointment

```http
GET /appointments/1
```

#### Retrieve appointments by date

```http
GET /appointments/date/2026-07-20
```

Only active appointments for the selected date are returned.

#### Update an appointment

```http
PATCH /appointments/1
```

Request body:

```json
{
  "time": "14:00"
}
```

The update request is validated against the current configuration and checked for slot conflicts.

Only the fields provided in the request are updated.

#### Cancel an appointment

```http
PATCH /appointments/1/cancel
```

Appointments are cancelled using a soft-cancellation approach. The appointment record is retained, but its `cancelled` status is set to `true`.

Cancelled appointments no longer block appointment slots.

### Available Slots

| Method | Endpoint                           | Description                                                           |
| ------ | ---------------------------------- | --------------------------------------------------------------------- |
| `GET`  | `/slots/available?date=YYYY-MM-DD` | Retrieve appointment slots and their availability for a specific date |

Example:

```http
GET /slots/available?date=2026-07-20
```

The available slots are generated based on the current configuration.

Slots occupied by active appointments are marked as unavailable.

## Business Rules

### Working Days

Appointments can only be booked on configured working days.

By default, the system is configured for:

* Monday
* Tuesday
* Wednesday
* Thursday
* Friday

### Operating Hours

Appointments must fall within the configured operating hours.

The default operating hours are:

```text
09:00 - 18:00
```

### Slot Duration

Appointment start times must align with the configured slot duration.

For example, with a 30-minute slot duration:

```text
09:00
09:30
10:00
10:30
...
17:30
```

The configured slot duration must be between **5 and 60 minutes**.

### Maximum Number of Slots

Each appointment has a maximum number of slots based on the configuration.

For example:

```text
slotDuration = 30 minutes
maxSlotsPerAppointment = 3
```

The maximum appointment duration is:

```text
30 × 3 = 90 minutes
```

### Operating Hours Validation

The system validates that the entire appointment fits within the configured operating hours.

For example, if operating hours end at `18:00`, an appointment that starts at `17:30` and requires two 30-minute slots will be rejected because it would end at `18:30`.

### Double Booking Prevention

The system prevents multiple active appointments from occupying the same slot.

When creating or updating an appointment:

1. The requested appointment slots are generated.
2. Existing active appointments for the selected date are retrieved.
3. The slots occupied by existing appointments are collected.
4. The requested slots are checked for conflicts.
5. If any conflict is found, the API returns `409 Conflict`.

Cancelled appointments are excluded from conflict checking.

### Appointment Updates

When an appointment is updated, the appointment being updated is excluded from the conflict check.

This prevents an appointment from incorrectly conflicting with its own existing slots.

The complete updated appointment is still validated against the current configuration.

Cancelled appointments cannot be updated.

### Appointment Cancellation

Appointments are not physically deleted when cancelled.

Instead, the appointment is marked as:

```json
{
  "cancelled": true
}
```

This preserves the appointment record while releasing its previously occupied slots.

An appointment cannot be cancelled more than once.

## Project Structure

```text
src/
├── appointments/
│   ├── dto/
│   │   ├── create-appointment.dto.ts
│   │   └── update-appointment.dto.ts
│   ├── entities/
│   │   └── appointment.entity.ts
│   ├── appointments.controller.ts
│   ├── appointments.service.ts
│   └── appointments.module.ts
│
├── slots/
│   ├── dto/
│   │   └── get-available-slots.dto.ts
│   ├── slots.controller.ts
│   ├── slots.service.ts
│   └── slots.module.ts
│
├── configuration/
│   ├── dto/
│   │   ├── create-configuration.dto.ts
│   │   └── update-configuration.dto.ts
│   ├── entities/
│   │   └── configuration.entity.ts
│   ├── configuration.controller.ts
│   ├── configuration.service.ts
│   └── configuration.module.ts
│
├── app.module.ts
└── main.ts
```

## Design Overview

The application is divided into three main modules.

### Appointments Module

Responsible for the appointment lifecycle:

* Creating appointments
* Retrieving appointments
* Updating appointments
* Cancelling appointments
* Validating appointment requests
* Preventing appointment conflicts

### Slots Module

Responsible for:

* Generating available time slots
* Retrieving active appointments for a selected date
* Determining which generated slots are already occupied

### Configuration Module

Responsible for managing the scheduling rules:

* Working days
* Operating hours
* Slot duration
* Maximum slots per appointment

The appointment and slot logic uses the current configuration dynamically rather than relying on hardcoded operating hours or slot durations.

## Validation and Error Handling

The application uses DTO validation and service-level business validation.

DTOs validate incoming request data such as:

* Required fields
* Data types
* Date format
* Time format
* Slot duration range
* Maximum number of slots

The service layer validates business rules such as:

* Working day availability
* Operating hours
* Appointment duration
* Slot conflicts
* Configuration consistency

Common HTTP status codes include:

| Status Code       | Description                                    |
| ----------------- | ---------------------------------------------- |
| `200 OK`          | Request completed successfully                 |
| `201 Created`     | Resource created successfully                  |
| `400 Bad Request` | Invalid request or business rule violation     |
| `404 Not Found`   | Requested resource does not exist              |
| `409 Conflict`    | Requested appointment slot is already occupied |

## Future Improvements

For a production-ready implementation, the following improvements could be considered:

* Add authentication and authorization
* Add automated unit and integration tests
* Add database migrations and seed data
* Add pagination for appointment listings
* Improve timezone and date handling
* Add database-level protection against concurrent double bookings
* Use transactions or locking strategies for concurrent appointment creation
* Add audit logging for appointment changes
* Add dedicated response DTOs for API responses
* Add more comprehensive API error response documentation

## License

This project was created as a technical coding assessment.
