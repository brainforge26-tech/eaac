# EAAC (Excellence Academic & Coaching Center) - Comprehensive System Overview

This document provides an exhaustive, full-system overview of the **EAAC Platform** (`dohsedu.com`). It details the technical architecture, data models, user roles, security mechanism, deployment setup, and API specifications.

---

## 1. Executive Summary

**EAAC (Excellence Academic & Coaching Center)** is a modern, full-stack educational management system and online portal. The platform handles end-to-end operations including course discovery, student enrollment with manual payment verification (bKash/Nagad/Rocket/Bank), teacher course assignments, study material distribution, student attendance, examination results, notice boards, and role-based dashboard access.

### Key Highlights
- **Multi-Role Portals**: Dedicated interfaces for **Students**, **Teachers**, **Admins**, and the **Public**.
- **Automated CI/CD**: Seamless deployment from GitHub (`main` branch) to an Ubuntu VPS using GitHub Actions, PM2, and Nginx.
- **Cross-Subdomain Authentication**: Secure cookie-based authentication (`.dohsedu.com`) sharing session state between the Next.js frontend and Express backend.
- **Media & Material Management**: Cloudinary integration for uploading course materials, screenshots, and photo gallery items.

---

## 2. Technical Stack

| Layer | Technology | Purpose & Usage |
| :--- | :--- | :--- |
| **Frontend Framework** | **Next.js 16 (App Router)** | Server & Client Components, SSG/SSR, Layout routing |
| **Frontend UI/UX** | **React 19, Tailwind CSS v4, Framer Motion** | Responsive design, dynamic micro-animations |
| **UI Components** | **Shadcn UI, Radix UI, Lucide Icons** | Accessible design system and iconography |
| **State & Data Fetching** | **TanStack React Query v5** | Server state management, caching, optimistic updates |
| **Form & Validation** | **React Hook Form + Zod** | Client-side form handling and strict validation |
| **Backend Runtime** | **Node.js, Express.js (v5)** | Modular RESTful API backend (TypeScript) |
| **Database & ORM** | **PostgreSQL + Prisma ORM (v6)** | Relational database modeling, migrations, seeding |
| **Authentication** | **JWT (`jsonwebtoken`), Bcrypt.js, Cookies** | Secure HTTP-Only cookie auth with cross-domain scoping |
| **Storage & Uploads** | **Cloudinary + Multer Storage** | PDF study materials, image uploads, screenshots |
| **Email Service** | **Nodemailer (SMTP)** | Automated contact form notifications & system emails |
| **Server Infrastructure** | **Ubuntu VPS, Nginx, PM2, Certbot** | Reverse proxy, process monitoring, SSL termination |
| **CI/CD Pipeline** | **GitHub Actions** | Automated build, migration, and deployment on push |

---

## 3. High-Level Architecture & Network Topology

```
                         +-----------------------------------+
                         |           User Browser            |
                         +-----------------+-----------------+
                                           |
                                           v
                         +-----------------+-----------------+
                         |      Nginx Reverse Proxy          |
                         |        (Ubuntu VPS)               |
                         +--------+----------------+---------+
                                  |                |
             https://dohsedu.com  |                |  https://api.dohsedu.com
             (Proxy to :3000)     |                |  (Proxy to :5000)
                                  v                v
                 +----------------+---+   +--------+----------------+
                 |  Next.js Frontend  |   |   Node/Express Backend  |
                 |  (PM2: project-web)|   |   (PM2: project-api)    |
                 +--------------------+   +--------+-------+--------+
                                                   |       |
                                  +----------------+       +---------------+
                                  |                                        |
                                  v                                        v
                       +----------+----------+                   +---------+---------+
                       | PostgreSQL Database |                   | Cloudinary CDN    |
                       |  (Prisma ORM)       |                   | (Files & Images)  |
                       +---------------------+                   +-------------------+
```

### Domain & Port Mapping
- **Frontend Root Domain**: `https://dohsedu.com` & `https://www.dohsedu.com` -> Proxy to `http://127.0.0.1:3000`
- **Backend API Domain**: `https://api.dohsedu.com` -> Proxy to `http://127.0.0.1:5000`
- **Database Connection**: `postgresql://postgres:...@localhost:5432/eaac`

---

## 4. Database Schema & Data Models (Prisma)

The system relies on a PostgreSQL relational database managed by Prisma ORM (`backend/prisma/schema.prisma`).

### Core Data Models
1. **`User`**: Core identity entity storing credentials, role (`ADMIN`, `STUDENT`, `TEACHER`), avatar, phone, and timestamps. Has 1-to-1 relations with `Student`, `Teacher`, and `Admin` profile tables.
2. **`Student`**: Holds student-specific info (`guardian`, `address`, `status`).
3. **`Teacher`**: Holds teacher details (`subject`, `bio`, `experienceYears`, `qualification`, `department`, `designation`).
4. **`Admin`**: Administrative profile entity linked to a `User`.
5. **`Profile`**: Extended user profile information (`gender`, `dateOfBirth`, `bloodGroup`, `emergencyContact`).
6. **`Course`**: Represents courses offered (`title`, `slug`, `category`, `description`, `duration`, `price`, `level`, `seats`, `rating`, `popular`, `teacherId`).
7. **`Enrollment`**: Tracks student course enrollments and payment submissions (`userId`, `courseId`, `paymentMethodId`, `courseFee`, `amountSent`, `senderNumber`, `transactionId`, `paymentScreenshot`, `paymentStatus`: `unpaid`/`paid`/`partial`, `enrollmentStatus`: `pending`/`approved`/`rejected`).
8. **`PaymentMethod`**: Stores active payment gateways for manual payments (`name`, `accountNumber`, `accountName`, `accountType`, `instructions`, `logo`).
9. **`Attendance`**: Records daily student attendance per course (`studentId`, `courseId`, `date`, `status`).
10. **`Result`**: Exam marksheets (`studentId`, `courseId`, `marks`, `grade`, `remarks`, `examDate`).
11. **`CourseMaterial`**: Distribution of PDF lectures/resources uploaded by teachers or admins (`courseId`, `uploadedBy`, `title`, `fileUrl`, `publicId`, `fileSize`).
12. **`Notice`**: Institute noticeboard (`title`, `content`, `category`: `general`/`academic`/`exam`/`holiday`/`event`, `audience`: `all`/`students`/`teachers`/`parents`).
13. **`Review` & `CourseReview`**: Testimonials for public view and specific course ratings.
14. **`PhotoGallery`**: Event memory gallery with Cloudinary image hosting (`imageUrl`, `publicId`, `category`).

---

## 5. Role-Based Access Control (RBAC) & Portals

### 🌐 Public Portal (`/`)
- **Landing Page**: Banner, statistics, featured courses, notices, platform reviews, institute introduction.
- **Course Discovery**: Browse courses with category filtering, search, level indicators, pricing, and detailed course pages (`/(public)/courses`).
- **Notices**: View public notices with filter by category.
- **Teachers Directory**: Profile directory of faculty members.
- **Photo Gallery**: Album view of institute events and activities.
- **Contact Us**: Email form integrated with Nodemailer.

### 🎓 Student Dashboard (`/dashboard/student`)
- **Overview**: Dashboard metrics, enrolled courses summary, quick notices.
- **My Courses**: View enrolled courses and access class details.
- **Study Materials**: Download class PDFs, lecture notes, and assignment files.
- **Attendance**: View course-by-course attendance history and percentages.
- **Results**: Access term exam marks, grades, and teacher remarks.
- **Notices**: Targeted notices for students.
- **Course Reviews**: Submit ratings and feedback for completed courses.
- **Profile**: Update personal information, guardian details, and avatar.

### 👨‍🏫 Teacher Dashboard (`/dashboard/teacher`)
- **Overview**: Courses taught count, total students, pending tasks.
- **Assigned Courses**: Manage assigned courses and view registered students.
- **Upload Materials**: Upload lecture notes, syllabus, and exercise PDFs directly to Cloudinary.
- **Attendance Tracking**: Mark and update attendance for students enrolled in their courses.
- **Students Directory**: View student profiles and contact information within assigned courses.
- **Notices**: Access teacher-specific notices and institute announcements.

### 🛡️ Admin Control Panel (`/dashboard/admin`)
- **Analytics & Metrics**: System-wide statistics (total revenue, students, teachers, active courses, pending enrollments).
- **Enrollment & Payment Verification**: Review pending enrollments, verify sender number / transaction ID / payment screenshot, and approve or reject enrollment applications.
- **Course Management**: Create, edit, delete, assign teachers to courses, set course fees and seat capacities.
- **User Management**: Comprehensive user management (promote/demote roles, manage Student/Teacher/Admin profiles).
- **Payment Method Setup**: Add/edit bKash, Nagad, Rocket, or Bank account instructions.
- **Attendance & Results Management**: System-wide oversight of attendance records and input/edit student exam results.
- **Notice Management**: Publish, edit, and categorize institute notices.
- **Gallery & Reviews**: Manage photo gallery items and moderate student reviews.

---

## 6. Authentication & Security Architecture

```
   Client (Next.js)                  Express Server                  Cookie Storage
          |                                |                              |
          | --- POST /api/v1/auth/login -> |                              |
          |                                | -- (Verify Credentials)      |
          |                                |                              |
          |                                | -- Set HTTP-Only Cookie ---> |
          | <--- 200 OK (User Data) ------ |   (bf_access_token)          |
          |                                |   Domain: .dohsedu.com       |
          |                                |   SameSite: Lax              |
```

1. **HTTP-Only Cross-Subdomain Cookies**:
   - The auth controller issues a JWT token stored in an `httpOnly` cookie named `bf_access_token`.
   - **Domain Setting**: `domain: '.dohsedu.com'` allows seamless authentication across both `dohsedu.com` and `api.dohsedu.com`.
2. **Next.js Server Middleware (`frontend/middleware.ts`)**:
   - Intercepts requests to protected routes (`/dashboard/*`, `/admin/*`).
   - Extracts and verifies `bf_access_token` directly on the server before rendering pages.
3. **Express Auth Middleware (`backend/src/app/middleWares/auth.ts`)**:
   - Validates JWT tokens on API requests and enforces role hierarchy (`ADMIN`, `TEACHER`, `STUDENT`).
4. **Data Hashing & Input Sanitization**:
   - Passwords hashed using `bcryptjs` (salt round 12).
   - Strict API payload validation using `Zod` schemas before hitting controllers.

---

## 7. API Endpoints Reference Summary

All API endpoints are prefixed with `/api/v1`:

| Base Path | Module Router | Core Functionality |
| :--- | :--- | :--- |
| `/api/v1/auth` | `AuthRoutes` | Login, Register, Logout, Refresh Token, Change Password, Get Current User |
| `/api/v1/users` | `UsersRoutes` | User profile updates, User management |
| `/api/v1/admin` | `AdminRoutes` | Admin stats, system overview metrics |
| `/api/v1/courses` | `CourseRoutes` | CRUD operations for courses, public search & details |
| `/api/v1/enrollments` | `EnrollmentRoutes` | Student enrollment submission, Admin payment verification & status updates |
| `/api/v1/payment-methods` | `PaymentMethodRoutes` | Configure bKash, Nagad, Rocket, Bank account details |
| `/api/v1/teachers` | `TeacherRoutes` | Faculty profile management and assigned course listings |
| `/api/v1/students` | `StudentRoutes` | Student directory, profile management |
| `/api/v1/results` | `ResultRoutes` | Post, update, and query student exam marksheets |
| `/api/v1/attendance` | `AttendanceRoutes` | Record and query student attendance records |
| `/api/v1/notices` | `NoticeRoutes` | Publish and retrieve notices filtered by audience/category |
| `/api/v1/course-material` | `CourseMaterialRoutes` | Upload, list, and delete course PDFs / study resources |
| `/api/v1/upload` | `UploadRoutes` | Cloudinary file and image upload handling |
| `/api/v1/photo-gallery` | `PhotoGalleryRoutes` | Photo gallery upload and categorization |
| `/api/v1/reviews` & `/course-review` | `ReviewRoutes` | System and course-specific review management |
| `/api/v1/sendMail` | `MailRoutes` | Contact form submission email sender |

---

## 8. Deployment & CI/CD Workflow

### GitHub Actions Pipeline (`.github/workflows/deploy.yml`)
- Triggered automatically on `push` to `main`.
- Connects to VPS via SSH (`appleboy/ssh-action`).
- Navigates to `/var/www/eaac`, pulls latest code (`git pull origin main`).
- Generates `backend/.env` with production environment variables.
- Installs dependencies in backend & frontend (`npm install`).
- Runs Prisma migrations (`npx prisma migrate deploy`) and generates Prisma client.
- Builds backend (`npm run build`) and Next.js frontend (`npm run build`).
- Restarts processes via PM2 (`pm2 restart project-api`, `pm2 restart project-web`).

### Server Process Management (PM2)
- **Backend API**: Running under PM2 as `project-api` on port `5000`.
- **Frontend App**: Running under PM2 as `project-web` on port `3000`.
- Commands: `pm2 status`, `pm2 logs`, `pm2 restart all`.

---

## 9. Environment Configuration Guide

### Backend Environment Variables (`backend/.env`)
```env
PORT=5000
NODE_ENV=production
DATABASE_URL=postgresql://postgres:<PASSWORD>@localhost:5432/eaac?schema=public
JWT_SECRET=<SECURE_JWT_SECRET>
JWT_EXPIRES_IN=1d
BCRYPT_SALT_ROUNDS=12
CLOUDINARY_CLOUD_NAME=<CLOUD_NAME>
CLOUDINARY_API_KEY=<API_KEY>
CLOUDINARY_API_SECRET=<API_SECRET>
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=<EMAIL>
SMTP_PASS=<APP_PASSWORD>
FRONTEND_URL=https://dohsedu.com
```

### Frontend Environment Variables (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=https://api.dohsedu.com/api/v1
```

---

## 10. Summary & Maintenance

This architecture provides a scalable, secure, and production-ready platform for EAAC. For any future updates:
1. Database schema changes should be added via `prisma migrate dev` locally and applied using `prisma migrate deploy` on production.
2. Production logs can be monitored in real-time via `pm2 logs`.
3. Certbot manages SSL renewal automatically via systemd timers.
