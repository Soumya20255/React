# Blog & User Management (Node + Express + MongoDB + EJS)

Implements:
- Auth (Register/Login/Logout) with JWT stored in httpOnly cookie
- Roles: `user`, `admin` (Super Admin)
- User Management (admin only)
- Blog CRUD with soft delete for owners, hard delete for admin
- File uploads (profile image, blog image) via Multer
- Flash messages after key actions
- EJS pages: register, login, dashboard, users, blogs (list/create/edit/view)

## Quick Start

```bash
npm i
cp .env.example .env
# update .env as needed
npm run seed:admin   # creates or ensures an admin user
npm run dev          # start with nodemon
```

Open http://localhost:3000

## API Endpoints

- `POST /api/auth/register` (multipart: profileImage?)
- `POST /api/auth/login`
- `GET /api/auth/logout` (protected)
- `GET /api/users` (admin only)
- `DELETE /api/users/:id` (admin only)
- `POST /api/blogs` (protected, multipart: image?)
- `GET /api/blogs` (public)
- `GET /api/blogs/:id` (public)
- `PUT /api/blogs/:id` (protected, multipart: image?)
- `DELETE /api/blogs/:id` (protected; user=soft, admin=hard)

## EJS Routes

- `/register` (form) -> sets cookie & redirects to dashboard
- `/login` (form) -> sets cookie & redirects to dashboard
- `/logout` (link) -> clears cookie & redirects to login
- `/dashboard` (protected) -> list of own blogs with edit/delete
- `/users` (admin) -> user management with delete
- `/blogs` (public) -> list blogs
- `/blogs/create` (protected) -> form to create
- `/blogs/edit/:id` (protected) -> form to edit
- `/blogs/:id` (public) -> view single

## Notes

- Uploaded files are served from `/uploads`.
- On blog image update, old image is deleted. On admin hard delete, image is unlinked.
- Session is used only for flash messages; auth is via JWT cookie.
