# Overview

EduCloud is a comprehensive college management system built with a full-stack TypeScript architecture. The application provides role-based access for students, faculty, and administrators to manage assignments, courses, and academic data through a modern web interface with real-time synchronization capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development/build tooling
- **UI Components**: Shadcn/ui component library built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Authentication**: JWT-based authentication with React Context for user state
- **Real-time Updates**: WebSocket integration through React Context for live data synchronization

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Authentication**: JWT tokens with bcrypt for password hashing
- **Real-time Communication**: WebSocket server for instant client updates
- **API Design**: RESTful endpoints with role-based middleware protection
- **Request Logging**: Custom middleware for API request monitoring

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Cloud Provider**: Neon Database for managed PostgreSQL hosting
- **Schema Management**: Drizzle Kit for database migrations and schema evolution
- **Data Models**: Comprehensive schemas for users, students, faculty, courses, assignments, and submissions with proper relationships

## Authentication and Authorization
- **Multi-role System**: Support for student, faculty, and admin user types
- **JWT Implementation**: Stateless authentication with configurable secret keys
- **Role-based Access Control**: Middleware-based permission checking for API endpoints
- **Password Security**: Bcrypt hashing for secure password storage
- **Session Management**: Token-based authentication with client-side storage

## Real-time Features
- **WebSocket Server**: Integrated with HTTP server for bidirectional communication
- **Live Updates**: Instant synchronization of assignments, grades, and course data
- **Connection Management**: Automatic reconnection handling and connection state tracking
- **Event Broadcasting**: Role-specific real-time notifications and data updates

## Development Environment
- **Build System**: Vite with React plugin for fast development and optimized production builds
- **Development Tools**: Replit-specific plugins for enhanced development experience
- **TypeScript Configuration**: Strict type checking with path mapping for clean imports
- **Code Quality**: ESLint and TypeScript for code consistency and error prevention

# External Dependencies

## Database Services
- **Neon Database**: Managed PostgreSQL cloud database with connection pooling
- **Drizzle ORM**: Type-safe database toolkit with schema validation

## Authentication & Security
- **bcrypt**: Password hashing library for secure user authentication
- **jsonwebtoken**: JWT token generation and verification
- **connect-pg-simple**: PostgreSQL session store (configured but not actively used)

## UI Framework & Components
- **Radix UI**: Headless component primitives for accessible UI elements
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Icon library for consistent UI iconography
- **shadcn/ui**: Pre-built component library based on Radix UI and Tailwind

## Development Tools
- **Vite**: Build tool and development server with hot module replacement
- **TypeScript**: Static type checking and enhanced developer experience
- **React Hook Form**: Form validation and state management
- **Zod**: Schema validation for type-safe data handling

## Real-time Communication
- **WebSocket (ws)**: Native WebSocket implementation for real-time features
- **TanStack React Query**: Server state synchronization and caching layer

## Cloud Infrastructure
- **Replit**: Cloud development environment with integrated deployment
- **Environment Variables**: Secure configuration management for database connections and JWT secrets