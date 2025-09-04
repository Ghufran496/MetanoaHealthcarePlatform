# Metanoa Healthcare Forms Platform

A comprehensive healthcare forms management platform designed for creating, managing, and collecting responses from clinical assessment forms. Built with modern web technologies and specifically tailored for healthcare professionals and educational institutions.

## 🏥 Overview

Metanoa is a full-stack web application that enables healthcare professionals to create dynamic, interactive forms for patient assessments, clinical evaluations, and educational screenings. The platform supports complex form structures with rich text editing, multiple question types, and comprehensive response management.

## ✨ Key Features

### 🎯 Form Builder
- **Rich Text Editor**: Advanced form creation using TipTap editor with drag-and-drop functionality
- **Multiple Field Types**: Support for short answers, multiple choice, bullet lists, and custom field types
- **Template Library**: Pre-built healthcare assessment templates (ESDM, OT evaluations, speech assessments)
- **Real-time Preview**: Live preview of forms during creation

### 📊 Response Management
- **Response Collection**: Comprehensive system for collecting and managing form responses
- **Data Analytics**: Built-in statistics and reporting for form responses
- **Status Tracking**: Draft, submitted, and completed response states
- **Export Capabilities**: Data export functionality for analysis

### 🔐 Security & Authentication
- **Supabase Authentication**: Secure user authentication and authorization
- **Workspace Management**: Multi-tenant architecture with workspace isolation
- **Role-based Access**: Different permission levels for users

### 🌐 Modern UI/UX
- **Responsive Design**: Mobile-first design using TailwindCSS
- **Component Library**: Radix UI components for consistent user experience
- **Dark/Light Theme**: Theme switching with next-themes
- **Internationalization**: Multi-language support with i18next

### 🔧 Developer Experience
- **TypeScript**: Full TypeScript support for type safety
- **Modern Tooling**: Vite for fast development and building
- **Code Quality**: ESLint configuration and best practices
- **Hot Reload**: Fast development with Vite's HMR

## 🏗️ Architecture

### Frontend (`metanoa-frontend/`)
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite 7
- **Styling**: TailwindCSS 4 with custom components
- **State Management**: Jotai for atomic state management
- **Routing**: React Router DOM 7
- **Editor**: TipTap for rich text form building
- **UI Components**: Radix UI primitives with custom styling

### Backend (`metanoa-backend/`)
- **Runtime**: Node.js with Express.js
- **Database**: Supabase (PostgreSQL) with real-time capabilities
- **Authentication**: Supabase Auth
- **API**: RESTful API with comprehensive form and response endpoints
- **File Handling**: Multer for file uploads
- **Security**: Helmet.js and CORS configuration

### Database Schema
- **Forms Table**: Stores form definitions with JSONB structure
- **Form Responses Table**: Manages user responses and submission status
- **Workspaces**: Multi-tenant workspace management
- **Users**: Authentication and user management (via Supabase Auth)

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account and project

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd metanoa-react-frontend
```

2. **Install Frontend Dependencies**
```bash
cd metanoa-frontend
npm install
```

3. **Install Backend Dependencies**
```bash
cd ../metanoa-backend
npm install
```

4. **Environment Setup**

Create `.env` files in both frontend and backend directories:

**Frontend (.env)**
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_POSTHOG_KEY=your_posthog_key (optional)
```

**Backend (.env)**
```env
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
PORT=3001
```

5. **Database Setup**
```bash
cd metanoa-backend
# Run Supabase migrations
npx supabase db push
```

### Development

**Start Backend Server**
```bash
cd metanoa-backend
npm run dev
```

**Start Frontend Development Server**
```bash
cd metanoa-frontend
npm run dev
```

The application will be available at `http://localhost:5173` (frontend) and `http://localhost:3001` (backend).

## 📁 Project Structure

```
metanoa-react-frontend/
├── metanoa-frontend/          # React TypeScript frontend
│   ├── src/
│   │   ├── app/              # Application pages and layouts
│   │   ├── components/       # Reusable UI components
│   │   ├── editor/           # Form builder and editor components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── lib/              # Utility libraries
│   │   ├── locales/          # Internationalization files
│   │   └── styles/           # Global styles and themes
│   └── public/               # Static assets
├── metanoa-backend/          # Node.js Express backend
│   ├── src/
│   │   ├── controllers/      # API route controllers
│   │   ├── services/         # Business logic services
│   │   ├── routes/           # API route definitions
│   │   └── config/           # Configuration files
│   └── supabase/
│       └── migrations/       # Database migration files
├── FORM JSON/                # Sample form templates
│   ├── ESDN.json            # ESDM Level 1 assessment
│   ├── 3-5-OT.json          # 3-5 year OT evaluation
│   ├── 5-18-OT.json         # 5-18 year OT evaluation
│   └── speech.json          # Speech assessment form
└── README.md                # This file
```

## 🎯 Use Cases

### Healthcare Professionals
- Create patient assessment forms
- Collect and manage patient responses
- Generate reports and analytics
- Collaborate within healthcare teams

### Educational Institutions
- Develop student evaluation forms
- Track progress assessments
- Manage institutional data collection
- Support research initiatives

### Clinical Research
- Design research questionnaires
- Collect standardized data
- Export data for analysis
- Maintain data integrity and security

## 📋 Sample Forms Included

The platform includes several pre-built healthcare assessment templates:

- **ESDM Level 1**: Early Start Denver Model assessment for autism screening
- **3-5 Year OT Evaluation**: Occupational therapy assessment for ages 3-5
- **5-18 Year OT Evaluation**: Occupational therapy assessment for ages 5-18
- **Speech Assessment**: Comprehensive speech and language evaluation

## 🛠️ Technology Stack

### Frontend Technologies
- React 18, TypeScript, Vite
- TailwindCSS, Radix UI, Lucide Icons
- TipTap Editor, React Hook Form
- Jotai, React Router, i18next
- PostHog Analytics

### Backend Technologies
- Node.js, Express.js, TypeScript
- Supabase (PostgreSQL), Supabase Auth
- Multer, Helmet, CORS, Morgan
- OpenAI Integration (for AI features)

### Development Tools
- ESLint, Prettier, Nodemon
- Vite, TypeScript Compiler
- Supabase CLI, Git

## 🔒 Security Features

- **Authentication**: Secure user authentication via Supabase Auth
- **Authorization**: Role-based access control and workspace isolation
- **Data Protection**: HTTPS enforcement and secure API endpoints
- **Input Validation**: Comprehensive form validation and sanitization
- **CORS Configuration**: Proper cross-origin resource sharing setup

## 📚 API Documentation

Comprehensive API documentation is available in `metanoa-backend/FORMS_API_DOCUMENTATION.md`, including:

- Complete endpoint documentation
- Request/response examples
- Database schema details
- Usage examples and best practices

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License - see the LICENSE file for details.

## 🆘 Support

For support, please contact the development team or create an issue in the repository.

---

**Built with ❤️ for healthcare professionals and educators**
