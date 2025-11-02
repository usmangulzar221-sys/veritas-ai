# FlowMaster - Workflow Automation Platform

A professional, full-featured workflow automation platform built with Next.js 14, TypeScript, Prisma, and PostgreSQL.

## Features

- 🎨 **Beautiful UI** - Modern, responsive design with Tailwind CSS
- 🔐 **Authentication** - Secure user registration and login
- ⏰ **14-Day Free Trial** - Automatic trial tracking and management
- 🔄 **Visual Workflow Builder** - Drag-and-drop workflow editor with React Flow
- 📊 **Dashboard** - Comprehensive overview of workflows and statistics
- 🚀 **Workflow Execution** - Run workflows with real-time logging
- 💳 **Subscription Management** - Multiple pricing tiers (Free, Pro, Enterprise)
- 🗄️ **Database** - PostgreSQL with Prisma ORM
- ✅ **Error Handling** - Comprehensive error handling and validation
- 📱 **Responsive** - Mobile-first design that works on all devices

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Workflow Engine**: React Flow for visual workflow building
- **Authentication**: Custom auth with bcrypt
- **Validation**: Zod for schema validation

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd workflow-automation-platform
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your database URL and other configuration:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/workflow_db?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
TRIAL_DAYS=14
```

4. Set up the database:
```bash
npx prisma migrate dev --name init
npx prisma generate
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

The application uses the following main tables:

- **Users** - User accounts with trial tracking
- **Workflows** - Workflow definitions with nodes and edges
- **WorkflowExecutions** - Execution history and logs
- **Subscriptions** - User subscription plans

## Project Structure

```
/vercel/sandbox/
├── app/                      # Next.js app directory
│   ├── (auth)/              # Authentication pages
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/         # Dashboard pages
│   │   ├── dashboard/
│   │   └── workflows/
│   ├── api/                 # API routes
│   │   ├── auth/
│   │   ├── workflows/
│   │   ├── subscriptions/
│   │   └── user/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/              # React components
│   ├── ui/                 # UI components (Button, Card, Input)
│   ├── workflow/           # Workflow builder components
│   └── layout/             # Layout components (Navbar, etc.)
├── lib/                    # Utility functions
│   ├── prisma.ts          # Prisma client
│   ├── auth.ts            # Authentication utilities
│   └── utils.ts           # Helper functions
├── prisma/                # Database schema
│   └── schema.prisma
├── types/                 # TypeScript types
│   └── index.ts
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user with trial
- `POST /api/auth/login` - User login

### Workflows
- `GET /api/workflows` - Get all workflows for user
- `POST /api/workflows` - Create new workflow
- `GET /api/workflows/[id]` - Get specific workflow
- `PUT /api/workflows/[id]` - Update workflow
- `DELETE /api/workflows/[id]` - Delete workflow
- `POST /api/workflows/[id]/execute` - Execute workflow

### Subscriptions
- `GET /api/subscriptions` - Get user subscriptions
- `POST /api/subscriptions` - Create subscription

### User
- `GET /api/user/trial-status` - Check trial status

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Database Hosting

For production, use:
- **Vercel Postgres** - Integrated with Vercel
- **Supabase** - Free PostgreSQL hosting
- **Railway** - Easy PostgreSQL deployment
- **Neon** - Serverless PostgreSQL

## Environment Variables

Required environment variables:

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="generate-a-secure-secret"
TRIAL_DAYS=14
```

## Features in Detail

### 14-Day Free Trial
- Automatically activated on registration
- Trial countdown displayed in dashboard
- Automatic expiration handling
- Upgrade prompts for trial users

### Workflow Builder
- Visual drag-and-drop interface
- Multiple node types (Trigger, Action, Condition, Delay)
- Real-time workflow execution
- Execution logs and monitoring

### Security
- Password hashing with bcrypt
- Input validation with Zod
- SQL injection prevention via Prisma
- XSS protection
- Secure API routes

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the ISC License.

## Support

For support, please open an issue in the GitHub repository.
