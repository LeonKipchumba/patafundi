export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'fundi';
  location?: {
    lat: number;
    lng: number;
  };
}

export interface ServiceRequest {
  id: string;
  user_id: string;
  fundi_id?: string;
  description: string;
  category: string;
  location: {
    lat: number;
    lng: number;
  };
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  amount?: number;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  request_id: string;
  stripe_payment_intent_id: string;
  amount: number;
  status: 'pending' | 'succeeded' | 'failed';
  created_at: string;
}