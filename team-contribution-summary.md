# Team Contribution Summary

## Project Overview
Our project is a feedback management system for teachers and students. The application allows teachers to create classes and topics, while students can enroll in classes and submit feedback on topics.

## Team Contribution Breakdown

| Team Member | Main Responsibility | Key Files |
|---|---|---|
| Teammate 1: Mugdho | Authentication and app foundation | src/app/api/auth/[...nextauth]/route.ts, src/app/api/auth/register/route.ts, src/app/dashboard/page.tsx, prisma/schema.prisma |
| Teammate 2: Nafisa | Teacher-side features | src/components/TeacherDashboard.tsx, src/app/api/classes/route.ts, src/app/api/topics/route.ts, src/app/api/analytics/route.ts |
| Teammate 3: Zunayed | Student-side features | src/components/StudentDashboard.tsx, src/components/StudentTopicList.tsx, src/app/student/class/[id]/page.tsx, src/app/api/classes/enroll/route.ts, src/app/api/classes/enrolled/route.ts, src/app/api/feedback/route.ts |

## Why This Split Was Fair
- Teammate 1 handled the core infrastructure required for the app to function.
- Teammate 2 worked on the teacher workflow, which is a major standalone feature area.
- Teammate 3 worked on the student workflow, which is another complete feature area.
- All three members also contributed to integration and testing to ensure the project worked end to end.

## Short Explanation for the Teacher
We divided the project by main user flow. One teammate handled authentication and the system foundation, one handled the teacher dashboard and class/topic management, and one handled the student dashboard, enrollment, and feedback submission. We all also contributed to integration and testing.
