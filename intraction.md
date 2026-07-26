Read and analyze the entire existing project before making any changes.

Do not generate code until you fully understand the current architecture and reusable components.

step 1
You are a Senior Full Stack Engineer working on an existing production-ready LMS built with:

- Next.js
- Express.js
- Prisma ORM
- PostgreSQL
- TypeScript

Before writing any code:

- Analyze the entire existing project.
- Understand the current Course, Enrollment, Teacher Dashboard and Course Material architecture.
- Reuse existing coding patterns, authentication, authorization, upload utilities, API utilities and UI components.
- Do not break any existing functionality.
- Do not refactor unrelated modules.

Goal

The current system supports PDF course materials.

Extend the system to support a Hybrid Lesson System.

Supported Lesson Types

- PDF
- Uploaded Video (Cloudinary)
- YouTube Video

Do NOT implement Vimeo.

Create a scalable architecture that allows adding more lesson types in the future without changing the core design.

Recommended Structure

Course
    ↓
Sections
    ↓
Lessons

Each Lesson should support

- title
- description
- lessonType
- videoSource
- fileUrl
- thumbnail
- duration
- order
- isPreview
- createdBy
- createdAt
- updatedAt

lessonType

- PDF
- VIDEO

videoSource

- UPLOAD
- YOUTUBE

Uploaded videos will be stored in Cloudinary.

Database should store only

- secure_url
- public_id
- thumbnail
- duration

Never store video files inside PostgreSQL.

Create

- Prisma models
- Relationships
- Migrations

Do NOT implement frontend yet.

Finish only database architecture and backend models.

Ensure the project builds successfully before stopping.


step 2

Continue from Step 1.

Do not rewrite existing code.

Reuse the existing architecture.

Implement the complete Lesson backend.

Create

- Validation
- Service
- Controller
- Routes

Teacher/Admin can

- Create Lesson
- Update Lesson
- Delete Lesson
- Reorder Lessons

Support

1. PDF

Reuse the existing PDF upload system.

2. Uploaded Video

Integrate Cloudinary Video Upload.

Workflow

Teacher uploads video

↓

Express API

↓

Cloudinary

↓

Save only

- secure_url
- public_id
- thumbnail
- duration

Requirements

- Upload
- Replace
- Delete
- Progress support
- Validation
- Proper error handling

Deleting a lesson should also delete the Cloudinary video.

3. YouTube Lesson

Teacher pastes a YouTube URL.

Validate the URL before saving.

Students should later be able to watch it using an embedded player.

Authorization

Teachers and Admin

- Full CRUD

Students

- Read only

Do not implement frontend yet.

Finish backend completely.

Verify there are no compile or runtime errors.

step 3

Continue from Step 2.

Implement the Teacher Lesson Management UI.

Inside every Course

Teacher should manage

Sections

Each Section contains multiple Lessons.

Teacher can

- Create Section
- Rename Section
- Delete Section
- Reorder Sections

Inside each Section

Teacher can

- Add Lesson
- Edit Lesson
- Delete Lesson
- Drag & Drop Lesson Order

Supported Lesson Types

1. PDF

Reuse existing PDF upload.

2. Uploaded Video

Show

- Video Upload
- Upload Progress
- Preview
- Replace
- Remove

3. YouTube

Show only a YouTube URL input.

Validate URL before submission.

General UI

- Responsive
- Loading
- Skeleton
- Empty State
- Toast
- Confirmation Dialog

Reuse existing UI components.

Finish the Teacher Dashboard only.

Do not implement Student Learning yet.

step 4

Continue from Step 2.

Implement the Teacher Lesson Management UI.

Inside every Course

Teacher should manage

Sections

Each Section contains multiple Lessons.

Teacher can

- Create Section
- Rename Section
- Delete Section
- Reorder Sections

Inside each Section

Teacher can

- Add Lesson
- Edit Lesson
- Delete Lesson
- Drag & Drop Lesson Order

Supported Lesson Types

1. PDF

Reuse existing PDF upload.

2. Uploaded Video

Show

- Video Upload
- Upload Progress
- Preview
- Replace
- Remove

3. YouTube

Show only a YouTube URL input.

Validate URL before submission.

General UI

- Responsive
- Loading
- Skeleton
- Empty State
- Toast
- Confirmation Dialog

Reuse existing UI components.

Finish the Teacher Dashboard only.

Do not implement Student Learning yet.

STEP 5

Perform a complete project review.

Verify

- Prisma
- Express APIs
- Next.js
- Cloudinary Integration
- Teacher Dashboard
- Student Learning
- Authentication
- Authorization

Fix

- TypeScript errors
- Runtime errors
- Upload issues
- Broken imports
- API issues
- UI issues

Optimize

- Reusable Components
- Lazy Loading
- Performance
- Error Handling
- Video Streaming

Ensure

Teacher can

- Upload PDFs
- Upload Videos to Cloudinary
- Add YouTube Lessons
- Organize Sections
- Reorder Lessons

Student can

- Read PDFs
- Watch uploaded videos
- Watch YouTube videos
- Resume learning
- Complete lessons

Do not break any existing functionality.

Deliver a production-ready implementation that follows the existing project architecture.