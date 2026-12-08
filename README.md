# Gatepass

**Gatepass** is a full-stack web application for managing access passes and authentication. It provides a secure way to handle user identities, OAuth authentication, and access control across multiple applications.

## What is the website about?

Gatepass is a modern, full-stack application that manages user authentication and access passes. It features:

- **OAuth authentication** via providers like Google, GitHub, and Apple
- **Role-based access control** using middleware and rules
- **Multi-tenant support** with organization isolation
- **Session management** with secure cookie handling
- **API endpoints** for authentication flows and user management
- **Database layer** with Prisma ORM and PostgreSQL

The platform serves as a central authentication hub that can be integrated into other applications, providing ready-to-use auth flows and user management capabilities.

## How to set up the website?

### Prerequisites

- Node.js 22 or higher
- PostgreSQL database
- npm, yarn, or pnpm

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-org/gatepass.git
   cd gatepass
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Set up environment variables**

   Copy the example environment file and configure your settings:

   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your configuration:

   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/gatepass"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   AUTH_SECRET="your-secret-key"
   AUTH_GOOGLE_ID="your-google-client-id"
   AUTH_GOOGLE_SECRET="your-google-client-secret"
   # ... other provider configs
   ```

4. **Set up the database**

   ```bash
   npx prisma generate
   npx prisma migrate deploy
   ```

5. **Start the development server**

   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:3000`.

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start the development server |
| `npm run build` | Build the application for production |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest test suite |

### Development Workspaces

This project uses npm workspaces. Individual packages can be developed using:

```bash
npm run dev:api   # Start the API app
npm run dev:worker   # Start the worker app
npm run dev:ingress   # Start the ingress app
```

## Why is this website useful?

- **Unified Authentication**: Provides a single auth system that can be shared across multiple applications, eliminating the need to implement auth in each project separately.

- **OAuth Integration**: Easy setup for Google, GitHub, and Apple authentication with minimal configuration.

- **Organizational Support**: Built-in multi-tenant architecture allows you to manage multiple organizations or teams within a single instance.

- **Secure by Default**: Follows security best practices including secure cookie handling, CSRF protection, and session management.

- **Extensible Architecture**: Plugin-based design with separate packages for DB, rules, GitHub integration, and shared utilities makes it easy to extend or customize.

- **Modern Tech Stack**: Built with Next.js 16, Hono API framework, Prisma ORM, and React 19, ensuring performance and maintainability.

- **Open Source**: Free to use, modify, and extend for your own projects and organizations.