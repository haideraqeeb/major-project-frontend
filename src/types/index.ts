// ============ Templates ============

export interface TemplateField {
  id: string;
  label: string;
  type: 'text' | 'date' | 'boolean' | 'number' | 'array';
  required: boolean;
  item_fields?: string[];
}

export interface Template {
  id: string;
  name: string;
  description: string | null;
  field_count: number;
  created_at: string;
  updated_at: string;
}

export interface TemplateDetail extends Template {
  fields: TemplateField[];
  template_html: string | null;
}

export interface TemplateListResponse {
  templates: Template[];
  total: number;
}

// ============ Conversations ============

export interface Utterance {
  id: string;
  speaker: string;
  start: number;
  end: number;
  text: string;
}

export interface Conversation {
  id: string;
  filename: string | null;
  duration_seconds: number;
  speaker_count: number;
  utterance_count: number;
  created_at: string;
}

export interface ConversationDetail extends Conversation {
  speakers: string[];
  utterances: Utterance[];
}

export interface ConversationListResponse {
  conversations: Conversation[];
  total: number;
}

// ============ Extractions ============

export interface Extraction {
  id: string;
  template_id: string;
  conversation_id: string;
  status: 'pending' | 'completed' | 'failed';
  pdf_generated: boolean;
  created_at: string;
  updated_at: string;
}

export interface ExtractionDetail extends Extraction {
  data: Record<string, any>;
  missing_fields: string[];
}

export interface ExtractionListResponse {
  extractions: Extraction[];
  total: number;
}

export interface CreateExtractionRequest {
  template_id: string;
  conversation_id: string;
}

export interface UpdateExtractionRequest {
  data: Record<string, any>;
}

export interface FieldsUpdateRequest {
  fields: TemplateField[];
}

export interface HTMLUpdateRequest {
  template_html: string;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details: Record<string, any>;
  };
}

export interface DeleteResponse {
  message: string;
  id: string;
}
