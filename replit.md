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

### 1. Rorschach Ink Blot Test
- **Route**: `/rorschach`
- **Features**:
  - Sequential display of 10 actual Rorschach inkblot images
  - Response textarea for each image
  - Progress indicator showing current image number
  - Navigation between images
  - Submit all responses for expert analysis
- **API Endpoints**:
  - `GET /api/test-images/rorschach` - Fetch 10 Rorschach inkblot images
  - `POST /api/image-responses` - Submit image response (body: { imageId, response })

### 2. Thematic Apperception Test (TAT)
- **Route**: `/tat`
- **Features**:
  - Selection phase: Choose 3 out of 9 available images (8 TAT images + 1 blank page option)
  - Question phase: Answer 4 specific questions for each selected image:
    1. "What is happening here?"
    2. "What led up to this?"
    3. "What are the characters thinking and feeling?"
    4. "How will this turn out?"
  - Validation: Must complete all 4 questions before advancing or submitting
  - Progress indicators for both image count and question flow
  - Submit all responses for expert analysis
- **API Endpoints**:
  - `GET /api/test-images/tat` - Fetch 9 TAT image options
  - `POST /api/image-responses` - Submit TAT responses (body: { imageId, response })
- **Implementation Notes**:
  - Responses stored as formatted text combining questions and answers
  - User cannot proceed without answering all questions
  - Toast notifications provide validation feedback

### 3. Dream Report
- **Route**: `/dream-report`
- **Features**:
  - Comprehensive 25-question dream analysis questionnaire
  - Questions organized into 6 psychological sections:
    1. Basic Recall and Setting (5 questions)
    2. Characters and Roles (5 questions)
    3. Sequence of Events (4 questions)
    4. Emotional Experience (4 questions)
    5. Associations and Symbolism (4 questions)
    6. Reflection and Integration (3 questions)
  - Sequential navigation through all 25 questions
  - Each response requires 36-45 words (when answered)
  - **Skip functionality**: Users can skip any question to proceed without answering
  - Real-time word counter with validation
  - Progress indicator showing question number (X of 25)
  - Submit for expert analysis (allowed even with skipped questions)
- **API Endpoints**:
  - `GET /api/dream-questions` - Fetch all 25 dream questions
  - `POST /api/dream-submissions` - Submit dream report (body: { responses })
- **Implementation Notes**:
  - Seeded with comprehensive dream analysis questions on server start
  - Admin can add/remove questions via dashboard
  - "Next Question" validates word count (36-45 words required)
  - "Skip Question" bypasses validation and advances to next question
  - Users can navigate back to skipped questions using "Previous" button
  - Submission accepts any combination of answered/skipped questions

### 4. Yes/No Saying Tendency Test
- **Route**: `/yesno-tendency`
- **Features**:
  - 20 ethical dilemma questions with ideal answers (Yes/No)
  - Each question has a predefined ideal answer for comparison
  - Yes/No selection with confidence slider (0-100%)
  - Response comparison chart showing ideal baseline vs user responses
  - Results page showing tendency analysis with visual comparison
- **Comparison Chart Visualization**:
  - **X-axis**: Question numbers (1-20)
  - **Y-axis**: Response values (0-1 scale)
  - **Ideal Answer Line** (baseline): Shows 1 for "Yes" ideal answers, 0 for "No" ideal answers
  - **User Response Line**: Shows confidence-weighted responses
    - If user said "Yes" with 75% confidence → 0.75
    - If user said "No" with 60% confidence → 0.40 (1 - 0.60)
  - Visual alignment between lines shows how well user responses match ideal answers
- **Question Examples**:
  - "A close friend asks you to help them move apartments on a weekend you planned to rest. Yes or No?" (Ideal: Yes)
  - "A colleague wants to cheat another colleague of money and wants your help. Will you?" (Ideal: No)
  - 18 additional ethical scenarios testing decision-making tendencies
- **API Endpoints**:
  - `GET /api/yesno-questions` - Fetch all yes/no questions with ideal answers
  - `POST /api/yesno-responses` - Submit response (body: { questionId, answer, confidence })
- **Implementation Notes**:
  - Questions seeded automatically on server start with ideal answers
  - Admin can add custom questions via dashboard with ideal answer selection
  - Comparison chart visualizes alignment between user's confidence-weighted responses and ideal answers
  - Chart uses confidence-weighted scoring: high confidence "yes" approaches 1, high confidence "no" approaches 0

### 5. Memory Enhancement Test
- **Route**: `/memory-game`
- **Features**:
  - **Six difficulty levels** with fixed word sets (similar words rhyme to test interference):
    - **Very Easy**: 6 cards (3 pairs) - CALM, OCEAN, ROSE
    - **Easy**: 8 cards (4 pairs) - PEACE, EASE, MEADOW, LOTUS
    - **Medium**: 10 cards (5 pairs) - LIGHT, BRIGHT, OCEAN, GARDEN, BREEZE
    - **Hard**: 12 cards (6 pairs) - STILL, WILL, HILL, FOREST, HAVEN, SERENE
    - **Professional**: 14 cards (7 pairs) - GRACE, SPACE, WARM, CHARM, ZENITH, BEAUTY, HEAVEN
    - **Legend**: 16 cards (8 pairs) - NIGHT, LIGHT, FLOW, SLOW, DAWN, JOY, LILY, RAINBOW
  - Level selection UI before game starts
  - Card matching game testing interference effects
  - Similar vs. dissimilar word pairs (calming, peaceful words)
  - Timer and move counter
  - Automatic result submission with level tracking
  - Cards shuffled for each game session (positions change, words stay fixed per level)
- **API Endpoints**:
  - `GET /api/memory-cards?level=<level>` - Fetch fixed memory cards for selected difficulty level
  - `POST /api/memory-game-results` - Submit results (body: { level, timeSeconds, moves, similarMatches, dissimilarMatches })
- **Implementation Notes**:
  - Words remain consistent for each difficulty level (not randomized)
  - Admin-created cards override difficulty levels
  - Level information stored with game results for analytics
  - Difficulty progresses by card count and word complexity

### 6. Cognitive Dissonance Test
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
  - `POST /api/yesno-questions` - Add question (body: { question, idealAnswer, orderIndex })
  - `DELETE /api/yesno-questions/:id` - Delete question
  - Admin dashboard includes switch to set ideal answer (Yes/No) when adding questions
  - Existing questions display their ideal answer as a badge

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
- `client/src/pages/HomePage.tsx` - Landing page with test module cards
- `client/src/pages/RorschachTest.tsx` - Rorschach inkblot test interface
- `client/src/pages/TATTest.tsx` - Thematic Apperception Test with image selection and question flow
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

## Om Symbol Aesthetic System
A comprehensive Om symbol decoration system has been integrated throughout the application for spiritual and cultural emphasis:

### Size Variants
- **xs** (4×4px): Tiny accents and corner badges
- **sm** (6×6px): Section dividers and small accents
- **md** (8×8px): Default moderate emphasis
- **lg** (12×12px): Headers and prominent positions
- **xl** (20×20px): Large watermarks and background elements

### Opacity Tiers (Dark-Mode Compatible)
- **0.08**: Ultra-subtle backgrounds (page watermarks)
- **0.10**: Card watermarks
- **0.30**: Prominent accents (completion halos)
- **0.40**: Corner badges
- **0.50**: Progress indicator accents
- **0.60**: Title accents on completion screens
- **0.80+**: Primary icons and header elements

### Placement Strategy
- **HomePage**: Background watermarks (xl, 0.08), header Om (lg), section title Oms (sm), admin link accents (xs)
- **ModuleCards**: Corner badge (xs, 0.40) and background watermark (xl, 0.10)
- **ProgressIndicator**: Flanking symbols (xs, 0.50) on both sides
- **Completion Screens**: Central halo (xl, 0.30) and title accents (xs, 0.60)
- **Question Cards**: Bottom-right watermark (lg, 0.08)

### Implementation Details
- All decorative Oms use `pointer-events-none` to prevent interaction blocking
- Z-index layering ensures content appears above watermarks
- Semantic color tokens (primary, secondary, muted-foreground) ensure dark-mode compatibility
- Cards with Om watermarks use `relative overflow-hidden` for proper clipping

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
- **Word Count Validation (36-45 words)**: Implemented across all text input modules
  - TAT Test: All 4 questions per image require 36-45 word responses
  - Rorschach Test: Each inkblot response requires 36-45 words
  - Dream Report: All 25 questions require 36-45 word responses
  - Cognitive Dissonance Test: Both cognition inputs require 36-45 words
  - Real-time word counters with color-coded feedback (green=valid, red=invalid, gray=empty)
  - Validation blocks navigation and submission if requirements not met
  - Centralized validation logic in `client/src/lib/wordCount.ts`
- **Dream Analysis Questionnaire**: Replaced with comprehensive 25-question analysis
  - Organized into 6 psychological sections covering recall, characters, events, emotions, symbolism, and reflection
  - Seeded automatically on server start
  - Professional psychological assessment framework
- Separated Rorschach and TAT into distinct test modules with dedicated routes (/rorschach and /tat)
- Implemented TAT-specific flow: 3-image selection from 9 options, 4 questions per selected image
- Connected all frontend test pages to backend APIs
- Implemented full admin dashboard with content management
- Fixed test-images queryKey format for proper API routing
- Added comprehensive error handling and loading states
- Integrated toast notifications across all features
