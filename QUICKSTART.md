# Quick Start Guide - University Feedback System

## 🚀 Getting Started (5 minutes)

### Step 1: Setup Environment Variables
Create `.env.local` in the project root:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/feedback_db"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_API_URL="http://localhost:3000/api"
```

**Generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

### Step 2: Setup PostgreSQL Database
```bash
# Create database
psql -U postgres -c "CREATE DATABASE feedback_db;"

# Initialize database schema
npx prisma db push
```

### Step 3: Run Development Server
```bash
npm run dev
```
Visit http://localhost:3000

## 📝 Test Accounts (After Running)

### Creating Test Users

**Sign up as Teacher:**
- Email: teacher@example.com
- Password: password123
- Role: Teacher

**Sign up as Student:**
- Email: student@example.com
- Password: password123
- Role: Student

## 🎯 Teacher Workflow (Quick Test)

1. **Create a Class**
   - Click "Create New Class"
   - Name: "CS 101"
   - Code: "CS101"

2. **Add Topics**
   - Click the class card
   - Click "Add Topic"
   - Title: "Variables & Data Types"
   - Description: "Understanding basic variables"

3. **View Feedback**
   - Click on a topic to see analytics
   - (Currently no student feedback yet - add student feedbacks next)

## 👨‍🎓 Student Workflow (Coming Soon)

- Sign up as student
- Enroll in a class
- Provide feedback on understanding levels
- Add optional notes

## 📊 Features Implemented

✅ User authentication (Teacher/Student roles)
✅ Teacher class management
✅ Topic creation and management
✅ Feedback submission API
✅ Analytics with charts (Recharts)
✅ Responsive Tailwind design
✅ Database with Prisma ORM

## 🔧 Development Commands

```bash
npm run dev       # Start development server
npm run build     # Build for production
npm start         # Run production server
npx prisma studio  # Open Prisma Studio (database GUI)
npx prisma db push # Sync schema to database
npm lint          # Run ESLint
```

## 📱 Project Structure

```
src/
  ├── app/
  │   ├── api/           # Backend API routes
  │   ├── login/         # Login page
  │   ├── register/      # Registration page
  │   ├── dashboard/     # Main dashboard
  │   └── ...pages...
  └── components/        # React components
  
prisma/
  └── schema.prisma   # Database schema
```

## 🐛 Common Issues

**"Cannot find module '@prisma/client'"**
```bash
npx prisma generate
```

**Database connection error**
- Check DATABASE_URL format
- Ensure PostgreSQL is running
- Verify database exists: `psql -U postgres -l`

**Port 3000 already in use**
```bash
npm run dev -- -p 3001  # Use different port
```

## 📚 API Documentation

See [README.md](./README.md) for complete API endpoint documentation.

## 🎨 UI/UX Notes

- Clean Tailwind CSS styling
- Responsive grid layouts
- Role-based navigation
- Real-time form validation
- Loading states on API calls

## 🚀 Next Steps

1. Complete student feedback submission UI
2. Add class enrollment with join codes
3. Export reports (PDF/Excel)
4. Add email notifications
5. Implement admin dashboard

## 📖 Documentation

- [Full README](./README.md)
- [Copilot Instructions](./.github/copilot-instructions.md)
- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)

## 💡 Key Technologies

- **Next.js 16** - React framework
- **TypeScript** - Type safety
- **Prisma 5** - Database ORM
- **NextAuth.js** - Authentication
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **PostgreSQL** - Database

---

**Happy coding! 🎉**
