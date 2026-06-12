# University Feedback System

A comprehensive web application for managing student feedback on topics. Teachers can create classes and topics, while students provide feedback on their understanding levels. Teachers can analyze feedback with built-in analytics and charts.

## Features

- **Teacher Features:**
  - Create and manage classes
  - Add topics to classes
  - View detailed feedback analytics with charts
  - Filter feedback by topic and class
  - See average understanding levels
  - View student comments and notes

- **Student Features:**
  - Enroll in classes
  - Rate understanding levels (1-5 scale)
  - Add optional notes with feedback
  - View their own feedback history

- **Analytics:**
  - Distribution charts (bar and pie)
  - Average understanding calculations
  - Feedback count tracking
  - Understanding rate percentages

## Tech Stack

- **Frontend:** Next.js 15+ with TypeScript, React, Tailwind CSS
- **Backend:** Next.js API Routes
- **Database:** PostgreSQL with Prisma ORM
- **Authentication:** NextAuth.js
- **Charts:** Recharts
- **Form Validation:** Zod
- **Styling:** Tailwind CSS

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 12+ database
- Environment variables setup

## Installation & Setup

### 1. Install Dependencies
```bash
cd feedback_react
npm install
```

### 2. Setup Environment Variables
Create a `.env.local` file in the project root:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/feedback_db"

# NextAuth Configuration
NEXTAUTH_SECRET="your-secret-key-here-use-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"

# API Configuration
NEXT_PUBLIC_API_URL="http://localhost:3000/api"
```

**To generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

### 3. Create PostgreSQL Database
```bash
psql -U postgres
CREATE DATABASE feedback_db;
```

### 4. Setup Database Schema
```bash
npx prisma migrate deploy
```

Or for initial setup:
```bash
npx prisma db push
```

### 5. Generate Prisma Client
```bash
npx prisma generate
```

## Running the Application

### Development Mode
```bash
npm run dev
```
The app will be available at http://localhost:3000

### Production Build
```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── api/                    # API routes
│   │   ├── auth/
│   │   │   ├── register/       # User registration
│   │   │   └── [...nextauth]/  # Authentication
│   │   ├── classes/            # Class management
│   │   ├── topics/             # Topic management
│   │   ├── feedback/           # Feedback submission
│   │   └── analytics/          # Analytics data
│   ├── class/[id]/             # Class page
│   ├── topic/[id]/feedback/    # Feedback analytics
│   ├── login/                  # Login page
│   ├── register/               # Registration page
│   ├── dashboard/              # User dashboard
│   └── page.tsx                # Home page
├── components/
│   ├── TeacherDashboard.tsx    # Teacher dashboard
│   └── StudentDashboard.tsx    # Student dashboard
├── lib/
│   └── prisma.ts               # Prisma client
└── styles/
    └── globals.css             # Global styles

prisma/
└── schema.prisma               # Database schema
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/signin` - Sign in user
- `GET /api/auth/signout` - Sign out user

### Classes
- `GET /api/classes` - Get user's classes (teacher only)
- `POST /api/classes` - Create new class (teacher only)

### Topics
- `GET /api/topics?classId=<id>` - Get topics for a class
- `POST /api/topics` - Create new topic (teacher only)

### Feedback
- `GET /api/feedback?topicId=<id>` - Get feedback (teacher views all, student sees own)
- `POST /api/feedback` - Submit/update feedback (student only)

### Analytics
- `GET /api/analytics?classId=<id>` - Get feedback analytics (teacher only)

## Usage Guide

### For Teachers

1. **Sign up** as a teacher
2. **Create a class** with name and code
3. **Add topics** to the class
4. **View feedback** by clicking on a topic
5. **Analyze results** using built-in charts and statistics
6. **Plan revision** based on understanding levels

### For Students

1. **Sign up** as a student
2. **Join a class** using class code (future feature)
3. **View topics** in enrolled classes
4. **Provide feedback** on each topic (1-5 understanding level)
5. **Add notes** with your feedback

## Database Schema

### Users
- id, email, password, name, role (TEACHER/STUDENT/ADMIN)

### Classes
- id, name, code, teacherId, created/updatedAt

### Topics
- id, title, description, classId, teacherId, created/updatedAt

### Feedback
- id, studentId, topicId, understandingLevel (1-5), notes, created/updatedAt

### ClassEnrollment
- id, studentId, classId, createdAt

## Future Enhancements

- [ ] Class enrollment system with join codes
- [ ] Email notifications for new feedback
- [ ] Export feedback reports (PDF/Excel)
- [ ] Quiz/assessment integration
- [ ] Student performance trends
- [ ] Multiple choice feedback options
- [ ] Admin dashboard
- [ ] Bulk user import
- [ ] Two-factor authentication
- [ ] Real-time feedback notifications

## Troubleshooting

### Database Connection Issues
```bash
# Verify PostgreSQL is running
psql -U postgres -c "SELECT 1"

# Check connection string format
# postgresql://user:password@host:port/database
```

### Prisma Errors
```bash
# Reset migrations (development only)
npx prisma migrate reset

# Regenerate Prisma client
npx prisma generate
```

### NextAuth Issues
- Ensure NEXTAUTH_URL matches your deployment domain
- NEXTAUTH_SECRET must be 32+ characters
- Check session.user properties in callbacks

## Deployment

### Vercel (Recommended)
```bash
npm i -g vercel
vercel
```

### Other Platforms
1. Set environment variables in your platform's dashboard
2. Run `npm run build`
3. Start with `npm start`

## Support & Documentation

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [NextAuth.js Documentation](https://next-auth.js.org)
- [Recharts Documentation](https://recharts.org)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## License

MIT License - feel free to use this project for your university!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
