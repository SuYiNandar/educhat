# EduChat

A full-stack AI-powered university support platform that helps students access campus information, understand course-related topics, and communicate with their teachers.

**Developer:** Su Yi Nandar  
**Project Type:** Individual Portfolio Project  
**Live Demo:** [educhat-rsu.vercel.app](https://educhat-rsu.vercel.app)

## About the Project

EduChat was developed to make university information easier to access. Students often have questions about their courses, campus facilities, academic regulations, and university services. Finding the right information or contacting the appropriate person can take time.

I developed EduChat to bring these services together in one platform. Students can ask AI-powered questions, browse campus information in their preferred language, manage their conversations, and communicate directly with teachers.

The project combines full-stack web development, artificial intelligence, database management, real-time communication, and application security.

## Features

### Student Portal

- Student registration and login
- Personal dashboard
- Subject-based AI assistant
- Multilingual campus information
- Saved AI conversations
- Conversation history
- Direct messaging with teachers
- Real-time message updates

### Teacher Portal

- Teacher dashboard
- Subject management
- Course information management
- Student message inbox
- Real-time communication with students
- Protected teacher-only functionality

### AI Assistant

EduChat integrates Google Gemini to provide explanations based on available subject and campus information.

The subject assistant helps students understand course-related information provided by their teachers.

The Campus Assistant allows students to select a campus topic, read the stored information, and ask AI to explain or summarize it. Responses are grounded in the selected knowledge entry rather than unrestricted campus information retrieval.

### Campus Knowledge Base

The knowledge base contains 40 FAQ entries organized into eight categories:

- Campus Information
- Office Information
- University Regulations
- Assignments
- Examinations
- Technical Support
- Contact and Support
- Announcements

Campus information is available in English, Thai, and Myanmar. Students can select their preferred language and view the original information before requesting an AI explanation.

### Conversation Management

AI conversations are saved so students can return to previous discussions and continue asking questions. Campus conversations also retain source attribution, including the selected FAQ and answer language.

### User Interface

- Responsive desktop and mobile layouts
- Light and dark themes
- Organized conversation history
- Markdown-supported AI responses
- Real-time messaging interface

## Technology Stack

| Category | Technology |
| --- | --- |
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js API Routes |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Real-time Communication | Supabase Realtime |
| Artificial Intelligence | Google Gemini |
| Deployment | Vercel |
| Version Control | Git and GitHub |
| Testing | Automated regression, API, database, and browser tests |

## System Architecture

The application uses Next.js for both the frontend and backend. Supabase handles authentication, database operations, and real-time communication. Google Gemini provides AI-generated explanations through server-side API handlers.

Students and teachers interact with the application through separate role-based interfaces. Database policies and server-side authorization checks restrict access to protected resources.

```mermaid
flowchart TD
    A[Student] --> C[Next.js Application]
    B[Teacher] --> C
    C --> D[Server-side API]
    D --> E[Supabase Auth]
    D --> F[PostgreSQL Database]
    D --> G[Google Gemini]
    C --> H[Supabase Realtime]
    F --> I[Campus Knowledge Base]
    F --> J[Conversation History]
    F --> K[Subjects and Messages]
```

## Database Design

The database manages several areas of the application:

- User profiles and roles
- Subjects and teacher information
- AI conversation sessions
- AI messages and source attribution
- Student–teacher conversations
- Campus knowledge categories
- Multilingual FAQ entries
- AI request tracking and usage limits

The campus knowledge base contains 351 records in total:

| Data | Records |
| --- | ---: |
| Knowledge categories | 8 |
| FAQ entries | 40 |
| Multilingual keywords | 303 |
| **Total** | **351** |

## Security

Security was an important part of the development process, particularly because the application handles user accounts and private conversations.

The implementation includes:

- Role-based access control
- PostgreSQL Row-Level Security (RLS)
- Server-side authorization
- Conversation ownership validation
- API request validation
- AI usage limits and rate limiting
- Request replay protection
- Atomic conversation persistence
- Server-side API key management
- Protected teacher account provisioning

Students cannot assign themselves teacher privileges or access another student's private conversations.

Sensitive credentials are stored in environment variables and are excluded from version control.

## Getting Started

### Prerequisites

- Node.js 24.x
- npm
- Supabase project
- Google Gemini API key

### Installation

Clone the repository:

```bash
git clone https://github.com/SuYiNandar/educhat.git
cd educhat
```

Install dependencies:

```bash
npm ci
```

### Environment Variables

Create a local environment file:

```bash
cp .env.example .env.local
```

Configure the required environment variables using your own credentials.

| Variable | Description |
| --- | --- |
| `SITE_URL` | Application URL |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase public API key |
| `SUPABASE_SECRET_KEY` | Server-side Supabase secret key |
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Gemini model configuration |
| `CAMPUS_SCHEMA_READY` | Campus database compatibility flag |
| `CAMPUS_ASSISTANT_ENABLED` | Campus Assistant feature flag |
| `PUBLIC_PORTFOLIO_DEMO` | Public demo configuration |

Keep server-side credentials private. Never commit `.env.local` or expose secret keys through public environment variables.

For a new Supabase project, review the database migrations and setup instructions in the `docs` and `supabase` directories before enabling Campus Assistant. Do not apply existing production migrations to an unrelated database without reviewing their requirements.

### Run the Application

```bash
npm run dev
```

Open:

http://127.0.0.1:3000

### Production Build

```bash
npm run build
npm run start
```

## Testing

The application was tested throughout development to verify functionality, database integrity, access control, and compatibility between existing and newly implemented features.

Available validation commands:

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

Selected development and release results include:

| Verification | Result |
| --- | --- |
| Automated regression tests | 117 passed |
| Campus Assistant acceptance | 22/22 passed |
| Database backup restoration | 85 checks passed |
| Live database migration verification | 81 checks passed |
| Knowledge data preservation | 351/351 records |
| Production build | Passed |

Detailed implementation and testing records are available in the `docs` directory.

## Deployment

EduChat is deployed on Vercel using Supabase as its backend infrastructure.

**Live website:** https://educhat-rsu.vercel.app

The application is intended as a university support and software development portfolio demonstration rather than an official university information system.

## Current Limitations

- The portfolio demo does not verify email ownership or university affiliation during registration.
- Password recovery and confirmation emails require additional production email configuration.
- Campus information is based on stored knowledge entries and may not reflect the latest university announcements or policies.
- AI explanations are limited by the information provided to the assistant.
- Teacher accounts are provisioned separately rather than through public registration.
- The application uses per-user AI usage limits, which do not constitute a global spending limit.

## What I Learned

Developing EduChat gave me practical experience in building and deploying a full-stack application with AI integration.

The project helped me understand how frontend and backend components work together, how to manage relational data securely, and how to integrate AI responses without treating generated information as automatically reliable.

I also gained experience in debugging, database migrations, authentication, real-time communication, automated testing, code maintenance, and production deployment.

## Project Background and Credits

EduChat is an individual portfolio redevelopment of an earlier university group project.

My independent development work focused on expanding the platform's functionality, improving the user interface, strengthening security, integrating multilingual campus knowledge, implementing AI conversation persistence, and preparing the application for deployment.

The original contributor history and attribution are preserved, including contributions from `pyaeyt-eng` and `snavohburmaa`. Some inherited source code remains part of the application.

Third-party frameworks, libraries, and fonts retain their respective licenses. Next.js and Geist license notices are available in the `public/third-party` directory.

## Author

**Su Yi Nandar**

Computer Science Student  
Rangsit University International College

[GitHub](https://github.com/SuYiNandar) | [Live Project](https://educhat-rsu.vercel.app)
