# Psychological Assessment Web Application

## Overview
A comprehensive psychological assessment platform designed to offer five interactive test modules with full administrative management capabilities. The application aims to provide insightful psychological evaluations through engaging user experiences, leveraging a distinct aesthetic with a pink/beige/green color scheme, Hindi-style English fonts (Poppins and Hind), and symbolic Om iconography. The project's ambition is to create a user-friendly and culturally resonant tool for psychological assessment and analysis.

## User Preferences
I prefer simple language. I want iterative development. Ask before making major changes. I prefer detailed explanations.

## System Architecture
The application is built with a modern web stack. The **Frontend** uses React, TypeScript, and Vite for a fast and reactive user interface, styled with Tailwind CSS and Shadcn UI components. Wouter handles client-side routing, and TanStack Query v5 manages server state. The **Backend** is an Express.js server written in TypeScript. **Data storage** is currently in-memory using `javascript_mem_db` (MemStorage), designed for easy upgrade to a persistent database like PostgreSQL.

### UI/UX Decisions
The design emphasizes a calming and culturally rich aesthetic:
-   **Color Scheme**: Primary (Pink), Secondary (Green), Background (Beige), and Muted/Foreground for text.
-   **Typography**: Poppins for body text and Hind for headings, offering a blend of readability and Devanagari-inspired aesthetics.
-   **Om Symbol Aesthetic System**: Integrated throughout the application in various sizes (xs, sm, md, lg, xl) and opacity tiers (0.08 to 0.80+) for spiritual and cultural emphasis. Placements are strategic, ranging from subtle background watermarks to prominent accents in headers and progress indicators, all implemented with `pointer-events-none` for non-obstructive decoration.

### Technical Implementations & Feature Specifications
-   **Rorschach Ink Blot Test**: Displays 10 inkblots sequentially, requiring textual responses for expert analysis.
-   **Thematic Apperception Test (TAT)**: Allows users to select 3 from 9 images and answer 4 specific questions for each, with validation for response completeness.
-   **Dream Report**: A 25-question comprehensive dream analysis questionnaire organized into 6 psychological sections. Features sequential navigation, real-time word counting (36-45 words required per response), and skip functionality.
-   **Yes/No Saying Tendency Test**: Presents 20 ethical dilemma questions with ideal answers. Users select Yes/No and a confidence level (0-100%). The system performs a full sklearn-style ROC/AUC analysis in TypeScript, visualizing an ROC curve and providing accuracy metrics, AUC score, and tendency summaries. Probability scores encode both answer direction and confidence for accurate ROC analysis.
-   **Memory Enhancement Test**: A card matching game with six difficulty levels, using fixed word sets designed to test interference effects. Includes a timer, move counter, and automatic result submission.
-   **Cognitive Dissonance Test**: Captures two cognitions for conflict analysis, supporting expert review via the admin panel.
-   **Admin Dashboard**: Provides comprehensive management for all test content (images, questions, memory cards) and review of user submissions (dream reports, dissonance tests).

## External Dependencies
-   **React**: Frontend library for building user interfaces.
-   **TypeScript**: Superset of JavaScript for type-safe development.
-   **Vite**: Next-generation frontend tooling.
-   **Express.js**: Backend web application framework.
-   **Tailwind CSS**: Utility-first CSS framework for styling.
-   **Shadcn UI**: Reusable UI components.
-   **Wouter**: A tiny client-side router for React.
-   **TanStack Query v5**: For server state management and data fetching.
-   **javascript_mem_db**: For in-memory data storage.
-   **Recharts**: For ROC curve visualization in the Yes/No Tendency Test.