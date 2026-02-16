# EdTech Assessment Authoring Platform

A modern, AI-powered assessment authoring tool supporting multiple question types (MCQ, Ordering, Hotspot) with real-time validation and intelligent suggestions.

## 🚀 Quick Start

```bash
npm install
npm run dev
```

## 📚 Table of Contents

- [Architectural Rationale](#architectural-rationale)
- [AI Strategy](#ai-strategy)
- [Future-Proofing](#future-proofing)
- [Technology Choices](#technology-choices)
- [Features](#features)
- [Project Structure](#project-structure)

---

## 🏗️ Architectural Rationale

### Database Structure

#### Why Polymorphic Schema with Discriminated Unions?

**Decision:** We use a **polymorphic data model** where all question types (MCQ, Ordering, Hotspot) share a common base (`QuestionBase`) with type-specific extensions via discriminated unions.

**Rationale:**

1. **Single Source of Truth**: All questions stored in one collection/array prevents data fragmentation and simplifies queries
2. **Type Safety**: The `type` discriminator field enables TypeScript/Zod to perform exhaustive type checking and proper type narrowing
3. **Extensibility**: Adding new question types (e.g., `fill-in-the-blank`, `essay`) requires only extending the union without restructuring the database
4. **Query Efficiency**: Fetching all questions for an assessment is a single operation, avoiding N+1 query problems
5. **Referential Integrity**: The `assessmentId` foreign key in each question maintains clear parent-child relationships

**Alternative Approaches Considered:**

- **Separate tables per question type**: Rejected due to query complexity and difficulty in maintaining question order across tables
- **Key-value blob storage**: Rejected due to lack of schema validation and poor queryability
- **Inheritance (OOP-style)**: Rejected because JSON/NoSQL databases don't natively support inheritance

#### JSON Schema + Zod Dual Validation

**Decision:** We define our data structure using **JSON Schema** ([schema.json](src/db/schema.json)) AND enforce it with **Zod** at runtime ([validationSchemas.js](src/utils/validationSchemas.js)).

**Rationale:**

1. **JSON Schema**: Provides comprehensive documentation, supports code generation, and is platform-agnostic (useful for backend/API contracts)
2. **Zod**: Provides runtime validation with excellent TypeScript inference and actionable error messages for the UI
3. **Separation of Concerns**: JSON Schema defines the "what" (structure), Zod defines the "how" (validation logic like conditional requirements)

**Example:**

- **JSON Schema** defines that `learningObjective` is a string field
- **Zod** enforces that it's _required_ only when `mode === "summative"`

#### State Management: Context + useReducer

**Decision:** We use **React Context + useReducer** instead of Redux/Zustand.

**Rationale:**

1. **Zero Dependencies**: No additional bundle size for state management
2. **Colocation**: State logic lives alongside components, reducing context-switching
3. **Predictable Updates**: The reducer pattern provides clear action tracking and time-travel debugging capability
4. **Server-Side Compatibility**: Easy to hydrate from localStorage or server APIs

**When to Migrate:**

- If we exceed 5+ contexts with cross-cutting concerns → Consider **Zustand**
- If we need advanced dev tools → Consider **Redux Toolkit**

---

## 🤖 AI Strategy

### Human-in-the-Loop (HITL) Verification

**Problem:** LLMs can hallucinate incorrect answers, use biased language, or generate low-quality assessments.

**Solution Architecture:**

#### 1. **AI Suggestion Panel** (Current Implementation)

- AI-generated content appears in a **separate panel** ([AiSuggestPanel.jsx](src/components/AiSuggestPanel.jsx)), never directly populating form fields
- Authors explicitly **review and accept** each suggestion
- Suggestions are **color-coded** by confidence level:
  - 🟢 High confidence (>0.85) - Based on existing item bank matches
  - 🟡 Medium confidence (0.6-0.85) - Generated with retrieval augmentation
  - 🔴 Low confidence (<0.6) - Pure LLM generation, high review priority

#### 2. **Staged Verification Workflow** (Full LLM Integration)

```
┌─────────────────┐
│ Author Input    │
│ (Learning Goal) │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ LLM Generation  │◄── Prompt: Context + Examples + Constraints
└────────┬────────┘
         │
         ▼
┌─────────────────────────────┐
│ Automated Pre-Screening     │
│ - Factual Grounding Check   │◄── RAG: Query knowledge base
│ - Bias Detection            │◄── Toxicity API
│ - Schema Validation         │◄── Zod + JSON Schema
│ - Difficulty Alignment      │◄── Readability metrics
└────────┬────────────────────┘
         │
         ▼
┌─────────────────────────────┐
│ Author Review Interface     │
│ - Side-by-side comparison   │
│ - Inline editing            │
│ - Rejection reasons         │◄── Feedback loop to improve prompts
│ - Confidence scores visible │
└────────┬────────────────────┘
         │
         ▼
┌─────────────────┐
│ Accepted Items  │──► Store with metadata:
│ in Database     │    - ai_generated: true
└─────────────────┘    - reviewed_by: user_id
                       - confidence_score: 0.87
                       - generation_timestamp
```

#### 3. **Feedback Loop for Model Improvement**

**Explicit Feedback:**

- **Rejection Reasons**: When authors reject suggestions, they tag why:
  - ❌ Factually incorrect
  - ❌ Poor distractors (MCQ)
  - ❌ Ambiguous wording
  - ❌ Wrong difficulty level
- **Edits Tracking**: Store diff of AI suggestion → final version
  - Example: AI suggested "photosynthesis" but author changed to "cellular respiration" → Semantic drift detected

**Implicit Feedback:**

- **Accept Rate by Topic**: If "Physics - Mechanics" has 30% accept rate vs. "Biology" at 80%, allocate more fine-tuning budget to physics
- **Time-to-Edit**: Questions requiring >2 minutes of editing indicate poor generation quality

**Re-training Pipeline:**

```python
# Pseudocode for feedback integration
accepted_items = database.query(ai_generated=True, reviewed=True, accepted=True)
rejected_items = database.query(ai_generated=True, reviewed=True, accepted=False)

# Create fine-tuning dataset
training_data = [
    {"prompt": item.prompt, "completion": item.final_text, "label": "positive"}
    for item in accepted_items
]

# Negative examples (with rejection reasons as context)
training_data += [
    {"prompt": f"{item.prompt}\n[AVOID: {item.rejection_reason}]",
     "completion": item.ai_text,
     "label": "negative"}
    for item in rejected_items
]
```

#### 4. **Trust Boundaries**

| Component                     | AI Autonomy                         | Human Oversight                |
| ----------------------------- | ----------------------------------- | ------------------------------ |
| **Draft Question Stem**       | ✅ Fully automated                  | Final approval required        |
| **Answer Correctness**        | ⚠️ Suggest only                     | **Mandatory verification**     |
| **Distractor Options**        | ✅ Automated with confidence scores | Review low-confidence items    |
| **Bloom's Taxonomy Level**    | ⚠️ Suggest only                     | Author has final say           |
| **Feedback Text (Formative)** | ✅ Automated                        | Spot-check reviews             |
| **Publishing Assessment**     | ❌ Never automated                  | Always requires human approval |

---

## 🔮 Future-Proofing

### Version Control for Questions

**Requirement:** Authors need to track changes, revert to previous versions, and compare historical revisions.

#### Schema Extension Strategy

**Option 1: Event Sourcing (Recommended for Long-Term)**

Store every change as an immutable event:

```json
{
  "questionVersions": [
    {
      "versionId": "v1-uuid",
      "questionId": "q-123",
      "timestamp": "2026-02-16T10:30:00Z",
      "author": "user-456",
      "eventType": "CREATED",
      "snapshot": {
        /* full question data */
      }
    },
    {
      "versionId": "v2-uuid",
      "questionId": "q-123",
      "timestamp": "2026-02-16T14:22:00Z",
      "author": "user-789",
      "eventType": "UPDATED",
      "changes": {
        "stem": {
          "old": "What is photosynthesis?",
          "new": "Explain the process of photosynthesis."
        }
      },
      "snapshot": {
        /* full question data after change */
      }
    }
  ]
}
```

**Benefits:**

- Complete audit trail
- Can reconstruct any historical state
- Supports advanced analytics (e.g., "What fields change most frequently?")

**Implementation Notes:**

- Add `currentVersionId` field to the main question record
- Version snapshots stored in a separate collection/table
- Use database triggers or middleware to auto-create versions on mutation

**Option 2: Simple Version Array (Faster MVP)**

Add a `versions` array directly to each question:

```json
{
  "id": "q-123",
  "type": "mcq",
  "stem": "Current question text...",
  "currentVersion": 3,
  "versions": [
    {
      "version": 1,
      "createdAt": "2026-02-16T10:30:00Z",
      "createdBy": "user-456",
      "data": {
        /* snapshot of question at v1 */
      }
    },
    {
      "version": 2,
      "createdAt": "2026-02-16T12:15:00Z",
      "createdBy": "user-456",
      "data": {
        /* snapshot of question at v2 */
      }
    }
  ]
}
```

**Benefits:**

- Minimal schema changes
- Single-query version retrieval
- Easy to implement with existing structure

**Tradeoffs:**

- May bloat document size (use lazy loading)
- Less flexible than event sourcing

#### UI Components Needed

1. **Version Timeline** (Timeline view of all changes)
2. **Diff Viewer** (Side-by-side comparison of two versions)
3. **Revert Button** (Restore a previous version as a new version)
4. **Branch/Fork** (Create alternate versions for A/B testing)

#### Database Schema Changes

**Add to `QuestionBase`:**

```json
{
  "currentVersion": {
    "type": "integer",
    "default": 1
  },
  "versionHistory": {
    "type": "array",
    "items": {
      "type": "object",
      "properties": {
        "version": { "type": "integer" },
        "timestamp": { "type": "string", "format": "date-time" },
        "author": { "type": "string" },
        "changeType": { "enum": ["created", "edited", "reverted"] },
        "delta": { "type": "object" }
      }
    }
  }
}
```

---

## ⚡ Technology Choices

### Why Vite?

**Decision:** We use **Vite** as our build tool and development server.

**Rationale:**

- ⚡ **Native ESM**: Instant server start (no bundling in dev mode)
- 🔥 **Fast HMR**: Updates reflect in <50ms without full page reload
- 🎯 **Optimized Builds**: Rollup-based production builds with automatic code splitting
- 🪶 **Minimal Config**: Zero-config for React + SWC out of the box

**Alternatives Considered:**

| Tool        | Best For                                                 | Why We Didn't Choose                                                |
| ----------- | -------------------------------------------------------- | ------------------------------------------------------------------- |
| **Next.js** | Full-stack apps with SSR, API routes, file-based routing | Overkill for a client-side SPA; we don't need SSR or backend routes |

**When to Reconsider:**

- **Migrate to Next.js** if we add: Server-side rendering, API backend, SEO-critical pages
- **Migrate to Nx/Turborepo** if we expand to a monorepo with multiple apps

---

## ✨ Features

- **Multi-Type Questions**: MCQ, Ordering, Hotspot (Image-based)
- **Dual Assessment Modes**:
  - 🎓 **Formative**: Requires detailed feedback for each option
  - 📊 **Summative**: Requires learning objectives and Bloom's taxonomy levels
- **Real-Time Validation**: Instant feedback powered by Zod schemas
- **AI-Assisted Authoring**: Smart suggestions for question generation
- **Drag-and-Drop**: Reorder questions intuitively
- **Export/Import**: Save and load assessments as JSON

---

## 📁 Project Structure

```
src/
├── components/          # UI components
│   ├── AiSuggestPanel.jsx      # AI suggestions interface
│   ├── McqEditor.jsx           # MCQ question editor
│   ├── OrderingEditor.jsx      # Ordering question editor
│   ├── HotspotEditor.jsx       # Image hotspot editor
│   ├── MetadataPanel.jsx       # Common metadata fields
│   ├── QuestionSidebar.jsx     # Question navigation
│   ├── ValidationBadge.jsx     # Real-time validation status
│   └── WelcomeScreen.jsx       # Landing page
├── store/
│   └── assessmentStore.jsx     # Global state (Context + useReducer)
├── hooks/
│   └── useValidation.js        # Reusable validation logic
├── utils/
│   ├── validationSchemas.js    # Zod schemas for runtime validation
│   ├── constants.js            # Question templates, enums
│   └── aiMockData.js           # Mock AI responses
├── db/
│   └── schema.json             # JSON Schema definition (monolithic)
└── dummySchema/                # Modular JSON Schemas (separated files)
    ├── README.md                       # Schema documentation
    ├── assessment.schema.json          # Assessment metadata schema
    ├── questionBase.schema.json        # Base question fields
    ├── mcqQuestion.schema.json         # MCQ-specific schema
    ├── orderingQuestion.schema.json    # Ordering-specific schema
    ├── hotspotQuestion.schema.json     # Hotspot-specific schema
    └── completeAssessment.schema.json  # Full structure (entry point)
```

---

## 🛠️ Development

### Commands

```bash
npm run dev      # Start dev server (Port 5173)
npm run build    # Production build
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

### Tech Stack

- **Framework**: React 19 with SWC
- **Styling**: Tailwind CSS 4
- **Validation**: Zod 4
- **State Management**: React Context + useReducer
- **Build Tool**: Vite 7
- **Linting**: ESLint 9

---

## 📄 License

Private project - All rights reserved

---

## 🤝 Contributing

1. Follow the established schema in [schema.json](src/db/schema.json) or modular schemas in [dummySchema/](src/dummySchema/)
2. All question modifications must pass Zod validation
3. Add tests for new question types
4. Update this README when adding architectural decisions
