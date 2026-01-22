# Fabric Proposal Assistant

## Overview

This is an internal sales tool for a textile trading/wholesale company. The application helps sales representatives reduce proposal preparation time from 30 minutes to 10 minutes by using AI to analyze customer requirements and fabric search results, then generating structured proposals with candidate selections, comparison tables, and chat-ready messages.

The app accepts JSON input containing customer requests and fabric search results (20-50 items), processes them through OpenAI's GPT models, and outputs formatted proposals following strict rules about anonymity, factual accuracy, and appropriate uncertainty language.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state, React useState for local state
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens (Inter font, JetBrains Mono for code)
- **Persistence**: LocalStorage for preserving last input/output between sessions

### Backend Architecture
- **Runtime**: Node.js with Express 5
- **Language**: TypeScript with ES modules
- **API Structure**: RESTful endpoints under `/api/` prefix
- **Build System**: Custom build script using esbuild for server, Vite for client

### AI Integration
- **Provider**: OpenAI via Replit AI Integrations
- **Primary Model**: GPT-4o-mini for standard requests
- **Fallback Model**: GPT-4o for validation failures (1 retry max)
- **Never-Block Fallback**: `generateFallbackOutput()` creates deterministic template when both LLM models fail or validation fails twice - ensures UI always receives valid output
- **Prompts**: Stored as text files in `server/prompts/` directory (systemPrompt.txt, developerPrompt.txt)
- **Caching**: In-memory Map with SHA-256 cache keys and 1-hour TTL
- **Validation**: Zod schemas for both input and output, with JSON Schema for LLM structured output
- **Japanese Email Generation**: Outputs proposal emails entirely in Japanese (email_subject_candidates, email_body, email_next_actions) with uncertainty language (要確認/要サンプル確認)

### Data Flow
1. Client sends POST to `/api/generate` with JSON input
2. Server validates input against Zod schema
3. Server creates deterministic cache key from normalized request
4. If cache miss, calls OpenAI with fixed prompts requiring JSON-only response
5. Validates LLM output against strict schema (candidate counts, field lengths, references)
6. Returns structured response with text output and validated JSON

### Application Flow
The app uses a 5-screen wizard flow:
1. **Dashboard (/)**: Lists saved Proposal Packs with "New Proposal" button
2. **Customer Request (/new)**: Form inputs + JSON upload area for search_results
3. **Candidate Select (/select)**: Displays search_results with filters, checkbox selection for 3-5 items
4. **Generate (/generate)**: LLM generation with editable structured fields + final text preview + "Save Pack" button
5. **Pack Detail (/packs/:id)**: Shows all 5 output sections with individual Copy buttons (Candidates, Comparison, Reasons, Chat, Email)

### State Management
- **localStorage flowStore**: Bridges wizard state between steps (customerRequest, searchResults, selectedCandidateRefs)
- **PostgreSQL persistence**: ProposalPacks stored with full data for future retrieval/editing

### Key Design Decisions
- **Wizard flow**: Multi-step process guides users through proposal creation
- **Strict output validation**: Prevents hallucinated data, enforces supplier anonymity (Supplier A/B/C format)
- **Subjective language rules**: All subjective assessments must include "needs confirmation" phrasing
- **No guarantees on pricing/timing**: Only ranges and positioning allowed
- **Dual storage**: Both structuredOutput (for future edits) and renderedTextFinal (user's final edited version) are saved

## External Dependencies

### AI Services
- **OpenAI API**: Accessed via Replit AI Integrations environment variables
  - `AI_INTEGRATIONS_OPENAI_API_KEY`: API key
  - `AI_INTEGRATIONS_OPENAI_BASE_URL`: Custom base URL for Replit proxy

### Database
- **PostgreSQL**: Configured via Drizzle ORM
  - `DATABASE_URL`: Connection string (required at build time)
  - Schema defined in `shared/schema.ts`
  - Migrations output to `./migrations`

### Key NPM Packages
- `openai`: Official OpenAI client
- `drizzle-orm` / `drizzle-zod`: Database ORM and schema validation
- `zod`: Runtime validation for input/output schemas
- `@tanstack/react-query`: Async state management
- `express`: HTTP server framework
- Radix UI primitives: Accessible component foundations