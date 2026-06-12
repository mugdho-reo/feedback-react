<!-- Copilot Instructions for University Feedback System -->

# University Feedback System - Development Guide

## Project Overview

A Next.js-based university feedback system where teachers create topics and students provide understanding-level feedback. Includes analytics with charts, NextAuth authentication, and PostgreSQL database.

## Tech Stack

- **Frontend:** React with Next.js 15+, TypeScript
- **Backend:** Next.js API Routes
- **Database:** PostgreSQL (via Prisma ORM)
- **Auth:** NextAuth.js with credentials provider
- **UI:** Tailwind CSS
- **Charts:** Recharts
- **Validation:** Zod

## Key Files

- `prisma/schema.prisma` - Database schema (User, Class, Topic, Feedback)
- `src/app/api/` - API routes (auth, classes, topics, feedback, analytics)
- `src/app/page.tsx` - Home page (redirects to dashboard if logged in)
- `src/app/login/page.tsx` - Login page
- `src/app/register/page.tsx` - Registration page
- `src/app/dashboard/page.tsx` - Main dashboard (teacher/student views)
- `src/app/class/[id]/page.tsx` - Class topics view
- `src/app/topic/[id]/feedback/page.tsx` - Feedback analytics page
- `src/components/TeacherDashboard.tsx` - Teacher dashboard component
- `src/components/StudentDashboard.tsx` - Student dashboard component
- `src/lib/prisma.ts` - Prisma client instance

## Database Schema

**Users** - Authentication and role management (TEACHER/STUDENT)
**Classes** - Teacher-created classes/courses
**Topics** - Topics within classes that get feedback
**Feedback** - Student feedback (1-5 understanding level + notes)
**ClassEnrollment** - Student-to-class relationships

## Development Workflow

### Setup
1. Copy `.env.example` to `.env.local` and configure PostgreSQL connection
2. Run `npx prisma db push` to initialize database
3. Run `npm run dev` to start development server

### Adding Features

**New API Route:** Create file in `src/app/api/` with proper auth checks using `getServerSession()`
**New Page:** Create file in `src/app/` using Next.js App Router conventions
**New Component:** Create in `src/components/` - use "use client" for interactive components
**Database Changes:** Update `prisma/schema.prisma` and run `npx prisma db push`

## Common Tasks

**User Authentication:**
- Use `getServerSession(authOptions)` in server components
- Use `useSession()` hook in client components
- Check `session.user.role` for authorization

**Feedback Filtering:**
- Students see only their own feedback
- Teachers see feedback for all their topics
- Use `topicId` query param to filter by specific topic

**Data Fetching:**
- Use axios in components for API calls
- Handle errors with try/catch
- Include loading and error states

## API Response Conventions

All endpoints return JSON. Errors include status codes:
- 400: Invalid input (validation error)
- 401: Unauthorized (not logged in)
- 403: Forbidden (insufficient permissions)
- 404: Resource not found
- 500: Server error

## Student Features (In Development)

- Class enrollment with join codes
- Feedback form for each topic
- View understanding level history
- Comments/notes with feedback

## Known Limitations

- No bulk user import yet
- No PDF export for reports
- Student dashboard is placeholder
- No real-time notifications
- Class enrollment manual (no join codes)

## Performance Notes

- Use Tailwind's `@apply` for reusable styles
- Optimize images with Next.js Image component
- Cache API responses with SWR or React Query if needed
- Lazy load charts on analytics page

## Security

- Never expose DATABASE_URL in browser
- Always validate user role for protected endpoints
- Use NextAuth callbacks for token enhancement
- Hash passwords with bcryptjs (already in place)
- Set NEXTAUTH_SECRET to 32+ character random string
