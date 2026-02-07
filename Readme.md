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

### AI Output Rules (Prohibitions — 事故防止)
The following rules are enforced in prompts and validation so that generated proposals stay safe and non-committal:

- **No hallucination (P3-3a)**  
  Do not assert any processing, function, finish, or texture that is not explicitly present in the source fabric/search data. Unstated information must be treated as "不明" or "要確認".

- **No price certainty (P3-3b)**  
  Do not state specific prices. Only price ranges and relative positioning (e.g. 低価格帯 / 中価格帯) are allowed. No concrete numbers beyond what the data provides.

- **No quality or effect guarantees (P3-3c)**  
  Do not assert quality guarantees, performance guarantees, or definitive effects. Use confirmation wording (要確認 / 要サンプル確認) instead of guarantees.

- **No long-form text (P3-3d)**  
  Keep outputs short. Focus on the three axes (用途・価格・差別化). Avoid long paragraphs or speculative elaboration.

- **No blocking on AI failure (P3-3e)**  
  If both LLM calls fail or validation fails after retry, the server uses a deterministic fallback (`generateFallbackOutput()`) so the UI always receives valid output. The flow never stops with a dead error.

### Stored Data and Logging Policy (P3-4)
Minimal policy for what we persist and what we do not:

- **What is saved (P3-4a)**  
  When a user saves a Proposal Pack, we store: selected candidate IDs (references into the search results), the full structured generation result (comparison, reasons, email, etc.), and the user’s edited final text (`renderedTextFinal`). No raw LLM request/response logs or prompt text are persisted.

- **No PII or real supplier data (P3-4b)**  
  The app is designed for anonymous demos. Do not store personal information or real supplier names/identifiers in saved packs or logs. Supplier labels in outputs are anonymized (Supplier A/B/C). Keeping data anonymous avoids privacy and business sensitivity issues.

- **Future improvement (P3-4c)**  
  We do not implement evaluation or feedback collection in this version. The README and data model leave room to add metrics or feedback later (e.g. thumbs up/down, edit diffs) for improving prompts and quality—without changing the current minimal logging.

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