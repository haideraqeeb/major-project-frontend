

# Form Filling Application — Full Implementation Plan

## Overview
A web application that converts audio conversations into filled PDF forms. Users upload PDF templates, record/upload audio conversations, and the app extracts relevant data to auto-fill forms — with editing and PDF generation.

**Tech Stack**: React + Vite + React Router + Tailwind CSS + shadcn/ui + TanStack React Query  
**Backend**: External API (configurable URL, defaulting to `http://localhost:8000`)

---

## Layout & Navigation
- **Sidebar layout** with navigation links: Dashboard, Templates, Conversations, Extractions
- Clean, modern design with card-based layouts and loading skeletons
- Toast notifications for all success/error states
- Responsive design with collapsible sidebar on mobile

---

## Pages

### 1. Dashboard (`/`)
- Quick stats cards: total templates, conversations, extractions
- Quick action buttons: "New Template", "Upload Audio", "New Extraction"
- Recent activity list

### 2. Templates List (`/templates`)
- Grid/card view of all templates showing name, field count, created date
- Actions: View details, Delete (with confirmation dialog)
- "Create Template" button

### 3. Create Template (`/templates/new`)
- Form: name input, optional description, PDF file dropzone (max 50MB)
- Loading state with spinner during AI analysis (10-30 seconds)
- Redirects to template detail on success

### 4. Template Detail (`/templates/:id`)
- Template metadata display
- Editable list of detected fields (with field type, required toggle)
- Save fields button
- HTML template preview (optional section)

### 5. Conversations List (`/conversations`)
- Table/card view showing filename, duration, speaker count, date
- Actions: View, Delete
- "Upload Audio" button

### 6. Upload Audio (`/conversations/new`)
- Audio file dropzone (wav, mp3, m4a, ogg, flac, webm — max 50MB)
- Loading state with progress message during transcription (30-120 seconds)
- Redirects to conversation detail on success

### 7. Conversation Detail (`/conversations/:id`)
- **Conversation Bubbles View** — the core feature:
  - Chat-style bubbles with speaker-specific colors
  - SPEAKER_0 aligned left, SPEAKER_1 right, etc.
  - Speaker labels and timestamps (MM:SS format)
- Metadata: duration, speaker count, utterance count

### 8. Extractions List (`/extractions`)
- Table showing template name, conversation name, status, PDF status, date
- Resolves template/conversation names from cached list data
- Actions: View, Download PDF, Delete

### 9. Create Extraction (`/extractions/new`)
- Step 1: Select template from dropdown
- Step 2: Select conversation from dropdown
- Submit to extract data (5-15 seconds with loading state)
- Redirects to extraction detail on success

### 10. Extraction Detail (`/extractions/:id`)
- **Dynamic Form Editor** based on template field definitions:
  - Text inputs, date pickers, checkboxes, number inputs
  - Array fields with add/remove rows and nested columns
  - Missing fields highlighted with warning indicators
- Save button to update extracted data
- "Generate PDF" button → "Download PDF" button once generated
- Links to source template and conversation

---

## Key Components
- **ConversationBubbles**: Chat-style transcript display with speaker colors and timestamps
- **FormEditor**: Dynamic form rendering based on template field types
- **ArrayFieldEditor**: Table-style editor for array fields with add/remove
- **FileDropzone**: Reusable drag-and-drop file upload with validation
- **ConfirmDialog**: Reusable delete confirmation dialog

---

## API Integration
- Centralized API client with configurable base URL and 3-minute timeout
- Error interceptor with toast notifications for all error codes
- React Query hooks for all CRUD operations with cache invalidation
- Client-side file size validation (50MB limit)
- Graceful handling of rate limiting (429) and long-running operations

