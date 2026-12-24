export interface User {
  id: string;
  name: string;
  email: string;
  plan: 'basic' | 'premium' | 'enterprise';
  minutesRemaining: number;
  monthlyLimit: number;
}

export interface CallLog {
  session_id: string;
  uid: string;
  phone_number: string;
  duration: number;
  start_time: string;
  end_time: string;
  transcript: TranscriptMessage[];
  summary?: string;
}

export interface TranscriptMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AgentConfig {
  language: string;
  voice: string;
  basePrompt: string;
}

export interface KnowledgeItem {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogFile {
  id: string;
  name: string;
  originalName: string;
  type: string;
  size: number;
  content?: string;
  uploadedAt: string;
  lastModified: string;
}

export interface Property {
  id: string;
  title: string;
  type: 'house' | 'apartment' | 'condo' | 'commercial';
  price: number;
  bedrooms?: number;
  bathrooms?: number;
  sqft: number;
  address: string;
  description: string;
  images: string[];
  status: 'available' | 'sold' | 'pending';
  createdAt: string;
}

export interface DashboardMetrics {
  totalCalls: number;
  bookings: number;
  averageCallTime: number;
  successRate: number;
}

export interface CallVolumeData {
  time: string;
  calls: number;
}

export interface BookingsData {
  date: string;
  bookings: number;
}

export interface ApiCallData {
  _id: string;
  session_id: string;
  room: {
    name: string;
  };
  agent_identity: string | null;
  language_preference: string;
  sip: {
    attributes: {
      'sip.trunkPhoneNumber': string;
      'sip.trunkID': string;
      'sip.callIDFull': string;
      'sip.phoneNumber': string;
      'sip.hostname': string;
      'sip.callStatus': string;
      'sip.callTag': string;
      'sip.ruleID': string;
      'sip.callID': string;
    };
    status: string;
    phoneNumber: string;
    callID: string;
    trunkID: string;
    trunkPhoneNumber: string;
    ruleID: string;
  };
  transcript: {
    id: string;
    role: 'user' | 'assistant';
    text: string[];
    turn: number;
  }[];
  started_at: string;
  ended_at: string;
  duration: {
    seconds: number;
    hms: string;
  };
}