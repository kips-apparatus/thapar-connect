// src/types/index.ts

export type Category = 'Study' | 'Mental Health' | 'Lost & Found' | 'Events' | 'Opportunities';
export type Year = '1st Year' | '2nd Year' | '3rd Year' | '4th Year' | 'PG';
export type Mood = 'Stressed' | 'Bored' | 'Lost' | 'Social' | 'Curious' | 'Focused';
export type Tab = 'for-you' | 'all' | 'pulse';

export interface UserProfile {
  id?: string;
  email: string;
  name: string;
  year: Year;
  branch: string;
  rollNumber?: string;
  avatar?: string;
  karma: number;
  streak: number;
}

export interface Resource {
  id: string;
  title: string;
  description: string;
  category: Category;
  author: string;
  isAnonymous: boolean;
  location?: string;
  locationPin?: string; // campus map pin id
  expiryDate?: string;
  upvotes: number;
  hasUpvoted: boolean;
  createdAt: string;
  matchScore?: number;
  isTrending?: boolean;
  isPopular?: boolean;
  saved?: boolean;
  tags?: string[];
  contactInfo?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'upvote' | 'reply' | 'match' | 'expiry';
}

export interface CampusPin {
  id: string;
  name: string;
  category: 'academic' | 'hostel' | 'facility' | 'food' | 'sports';
  lat: number;
  lng: number;
  description: string;
  icon: string;
}
