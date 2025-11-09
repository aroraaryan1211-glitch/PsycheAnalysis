# Psychological Assessment Web Application

## Project Overview
A comprehensive psychological assessment platform featuring five interactive test modules with full admin management capabilities. The application uses a pink/beige/green color scheme with Hindi-style English fonts (Poppins and Hind) and Om symbols throughout the interface.

## Architecture
- **Frontend**: React + TypeScript + Vite
- **Backend**: Express + TypeScript
- **Database**: In-memory storage (MemStorage) via javascript_mem_db integration
- **Styling**: Tailwind CSS + Shadcn UI components
- **State Management**: TanStack Query v5 for server state
- **Routing**: Wouter for client-side routing

## Test Modules

### 1. Rorschach Ink Blot Test & TAT
- **Route**: `/rorschach`
- **Features**:
  - Selection between Rorschach and TAT test types
  - Sequential image display with response textarea
  - Progress indicator
  - User-provided images displayed via admin-uploaded URLs
  - Submit responses for expert analysis
- **API Endpoints**:
  - `GET /api/test-images/:type` - Fetch test images (type: rorschach or tat)
  - `POST /api/image-responses` - Submit image response (body: { imageId, response })

### 2. Dream Report
- **Route**: `/dream-report`
- **Features**:
  - Multi-question dream analysis questionnaire
  - Admin-customizable questions
  - Sequential navigation through questions
  - Text area responses for detailed dream descriptions
  - Submit for expert analysis
- **API Endpoints**:
  - `GET /api/dream-questions` - Fetch all dream questions
  - `POST /api/dream-submissions` - Submit dream report (body: { responses })

### 3. Yes/No Saying Tendency Test
- **Route**: `/yesno-tendency`
- **Features**:
  - Yes/No questions with confidence slider (0-100%)
  - Confidence-weighted scoring
  - ROC Curve visualization with AUC calculation
  - Results page showing tendency analysis
- **API Endpoints**:
  - `GET /api/yesno-questions` - Fetch all yes/no questions
  - `POST /api/yesno-responses` - Submit response (body: { questionId, answer, confidence })

### 4. Memory Game (Skagg-Robinson Hypothesis)
- **Route**: `/memory-game`
- **Features**:
  - Card matching game testing interference effects
  - Similar vs. dissimilar word pairs
  - Timer and move counter
  - Automatic result submission on completion
  - Admin-customizable card content
- **API Endpoints**:
  - `GET /api/memory-cards` - Fetch all memory cards
  - `POST /api/memory-game-results` - Submit results (body: { timeSeconds, moves, similarMatches, dissimilarMatches })

### 5. Cognitive Dissonance Test
- **Route**: `/dissonance`
- **Features**:
  - Two-cognition input for conflict analysis
  - Expert review of psychological tension
  - Detailed submission confirmation
  - Admin review system
- **API Endpoints**:
  - `POST /api/dissonance-submissions` - Submit dissonance test (body: { cognition1, cognition2 })

## Admin Dashboard
- **Route**: `/admin`
- **Features**:
  - Manage test images (Rorschach/TAT)
  - Manage dream questions
  - Manage yes/no questions
  - Manage memory cards
  - Review dream submissions
  - Review dissonance submissions
  - Tabbed interface for organization

### Admin API Endpoints
- **Test Images**:
  - `POST /api/test-images` - Add image (body: { type, imageUrl, orderIndex })
  - `DELETE /api/test-images/:id` - Delete image

- **Dream Questions**:
  - `POST /api/dream-questions` - Add question (body: { question, orderIndex })
  - `DELETE /api/dream-questions/:id` - Delete question

- **Dream Submissions**:
  - `GET /api/dream-submissions` - List all submissions
  - `PATCH /api/dream-submissions/:id` - Update review (body: { reviewed, adminNotes })

- **Yes/No Questions**:
  - `POST /api/yesno-questions` - Add question (body: { question, orderIndex })
  - `DELETE /api/yesno-questions/:id` - Delete question

- **Memory Cards**:
  - `POST /api/memory-cards` - Add card (body: { content, category, orderIndex })
  - `DELETE /api/memory-cards/:id` - Delete card

- **Dissonance Submissions**:
  - `GET /api/dissonance-submissions` - List all submissions
  - `PATCH /api/dissonance-submissions/:id` - Update review (body: { reviewed, adminNotes })

## File Structure

### Backend
- `server/index.ts` - Express server setup
- `server/routes.ts` - All API route handlers
- `server/storage.ts` - IStorage interface and MemStorage implementation
- `shared/schema.ts` - Database schemas and types shared between frontend/backend

### Frontend
- `client/src/App.tsx` - Main app component with routing
- `client/src/pages/Home.tsx` - Landing page with test module cards
- `client/src/pages/RorschachTest.tsx` - Rorschach/TAT test interface
- `client/src/pages/DreamReport.tsx` - Dream analysis questionnaire
- `client/src/pages/YesNoTendency.tsx` - Yes/No tendency test with ROC curve
- `client/src/pages/MemoryGame.tsx` - Memory card game
- `client/src/pages/DissonanceTest.tsx` - Cognitive dissonance test
- `client/src/pages/AdminDashboard.tsx` - Admin content management
- `client/src/components/` - Reusable UI components (Om symbols, progress indicators, etc.)

### Design System
- `client/src/index.css` - Custom color scheme, fonts, and theme variables
- `design_guidelines.md` - Comprehensive design guidelines for the application

## Color Scheme
- **Primary (Pink)**: Main interactive elements, buttons, accents
- **Secondary (Green)**: Complementary accents, Om symbols
- **Background (Beige)**: Warm, calming background tones
- **Muted/Foreground**: Text and secondary UI elements

## Typography
- **Body Text**: Poppins (sans-serif, clean readability)
- **Headings**: Hind (Devanagari-inspired aesthetic)
- **Om Symbols**: Custom SVG components placed throughout the interface

## Development Commands
- `npm run dev` - Start development server (backend + frontend)
- Application runs on port 5000
- Hot module reloading enabled via Vite

## Data Persistence
- Currently using in-memory storage (MemStorage)
- Data resets on server restart
- Can be upgraded to PostgreSQL database if needed

## API Integration Notes
- All queries use TanStack Query v5
- Mutations include proper cache invalidation
- Loading states and error handling throughout
- Toast notifications for user feedback
- Type safety via shared schema definitions

## Known Implementation Details
- Test images use URL placeholders (admin uploads actual URLs)
- All test responses stored with timestamps
- Admin can mark submissions as reviewed
- ROC curve visualization uses Recharts library
- Memory game creates card pairs from admin-defined content

## Recent Updates
- Connected all frontend test pages to backend APIs
- Implemented full admin dashboard with content management
- Fixed test-images queryKey format for proper API routing
- Added comprehensive error handling and loading states
- Integrated toast notifications across all features
