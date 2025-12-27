
export interface User {
  id: string;
  name: string;
  avatar: string;
  bio?: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: number;
  isAI?: boolean;
}

export interface Room {
  id: string;
  name: string;
  description: string;
  hostId: string;
  hostName: string;
  participants: User[];
  messages: Message[];
  createdAt: number;
  category: string;
}

export enum AuthView {
  LOGIN = 'LOGIN',
  SIGNUP = 'SIGNUP',
  FORGOT = 'FORGOT'
}
