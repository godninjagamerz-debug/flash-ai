export interface ApiPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
  [key: string]: any;
}

export interface ApiContent {
  role: 'user' | 'model' | 'system';
  parts: ApiPart[];
}

export interface ImageAttachment {
  /** Base64 payload without the data-URL prefix. */
  data: string;
  mimeType: string;
  name?: string;
}

export interface MediaContent {
  type: 'image' | 'video';
  /** Base64 payload without the data-URL prefix. */
  data?: string;
  mimeType: string;
  name?: string;
  /** Optional object/data URL that takes precedence over `data`. */
  url?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  images?: ImageAttachment[];
  media?: MediaContent;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

export interface ConversationSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: number;
}