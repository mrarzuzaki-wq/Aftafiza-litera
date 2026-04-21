import { Timestamp } from 'firebase/firestore';

export type TargetType = 'works' | 'feedback';
export type NotificationType = 'like' | 'comment' | 'publish' | 'feedback_comment';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  bio?: string;
  photo?: string;
  followerCount: number;
  followingCount: number;
  createdAt: Timestamp;
}

export interface LiteraryWork {
  id?: string;
  title: string;
  author: string;
  authorId: string;
  category: string;
  date: string;
  snippet: string;
  content: string;
  readTime: string;
  createdAt: Timestamp;
  likesCount: number;
  commentsCount: number;
}

export interface FeedbackAspiration {
  id?: string;
  subject: string;
  name: string;
  userId: string;
  isAnonymous: boolean;
  message: string;
  createdAt: Timestamp;
  likesCount: number;
  commentsCount: number;
}

export interface AppNotification {
  id: string;
  userId: string;
  fromName: string;
  fromId: string;
  type: NotificationType;
  targetId: string;
  targetType: TargetType;
  targetTitle: string;
  isRead: boolean;
  createdAt: Timestamp;
}

export interface Comment {
  id: string;
  name: string;
  userId: string;
  content: string;
  createdAt: Timestamp;
}

export interface Follow {
  id: string;
  followerId: string;
  followingId: string;
  createdAt: Timestamp;
}
