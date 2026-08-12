# Backend Setup

This backend powers the Complaint & Issue Management System using Node.js, Express, MongoDB, JWT, bcryptjs, Multer, and REST APIs.

## Requirements

- Node.js
- MongoDB running locally or a cloud MongoDB URI

## Install

```bash
cd Backend
npm install
```

## Environment Variables

Create a `.env` file in `Backend/`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/complaint_issue_management
JWT_SECRET=replace_with_a_strong_secret
CLIENT_ORIGIN=http://localhost:5173
```

## Run

```bash
npm start
```

## API Summary

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

Request bodies:

- Register: `name`, `email`, `password`, `phone?`, `department?`
- Login: `email`, `password`
- Authenticated requests must send `Authorization: Bearer <token>`

### Complaints

- `POST /api/complaints`
- `GET /api/complaints/my`
- `GET /api/complaints/:id`
- `PUT /api/complaints/:id`
- `DELETE /api/complaints/:id`

Complaint creation and update support `multipart/form-data` with an `attachments` field.

Typical complaint payload:

- `title`
- `description`
- `category`
- `priority` one of `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`
- `location?`

User access rules:

- Users can create complaints.
- Users can view their own complaints.
- Users can update or delete only their own complaints while the complaint is still editable.

### Admin

- `GET /api/admin/complaints`
- `PUT /api/admin/complaints/:id/assign`
- `PUT /api/admin/complaints/:id/priority`
- `PUT /api/admin/complaints/:id/status`

Admin access rules:

- Admins can view all complaints.
- Admins can assign complaints to a valid `STAFF` or `ADMIN` user.
- Admins can update priority.
- Admins can move a complaint through the final workflow states when needed.

### Staff

- `GET /api/staff/complaints`
- `GET /api/staff/complaints/:id`
- `PUT /api/staff/complaints/:id/status`
- `PUT /api/staff/complaints/:id/resolve`

Staff access rules:

- Staff can see only complaints assigned to them.
- Staff can update status for assigned complaints.
- Staff can resolve complaints with an optional `resolutionNote`.

## Notes

- Send JWT in the `Authorization: Bearer <token>` header.
- Complaint attachments use Multer and are stored in `Backend/uploads/`.
- Allowed upload types are image/jpeg, image/png, image/webp, application/pdf, and text/plain.
- File size limit is 5 MB per file.
- Workflow path:

	`PENDING -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED`

	`RESOLVED -> REOPENED -> ASSIGNED`