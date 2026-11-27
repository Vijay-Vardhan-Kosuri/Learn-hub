export type RoleName = 'ADMIN' | 'INSTRUCTOR' | 'STUDENT';

export type DifficultyLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export type CourseStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'PUBLISHED' | 'REJECTED' | 'ARCHIVED';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  headline?: string | null;
  bio?: string | null;
  role: RoleName;
  isActive: boolean;
  isSuspended: boolean;
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon: string;
  courseCount?: number;
}

export interface Lesson {
  id: string;
  sectionId: string;
  title: string;
  description?: string | null;
  videoUrl: string | null;
  durationSeconds: number;
  resourceUrl?: string | null;
  resourceTitle?: string | null;
  orderIndex: number;
  isMandatory: boolean;
  isFreePreview: boolean;
  watchedSeconds?: number;
  completed?: boolean;
  lastWatchedAt?: string | null;
}

export interface CourseSection {
  id: string;
  courseId: string;
  title: string;
  description?: string | null;
  orderIndex: number;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  description: string;
  thumbnailUrl?: string | null;
  difficulty: DifficultyLevel;
  durationMinutes: number;
  learningObjectives?: string[];
  prerequisites?: string[];
  status?: CourseStatus;
  rejectionReason?: string | null;
  isFeatured?: boolean;
  ratingAvg: number;
  passingGradePercent?: number;
  publishedAt?: string | null;
  category: Category;
  instructor: {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl?: string | null;
    headline?: string | null;
    bio?: string | null;
    email?: string;
  };
  enrollmentCount?: number;
  enrollmentsCount?: number;
  lessonCount?: number;
  lessonsCount?: number;
  quizCount?: number;
  quizzesCount?: number;
  isEnrolled?: boolean;
  sections?: CourseSection[];
  quizzes?: QuizSummary[];
  announcements?: CourseAnnouncement[];
}

export interface QuizSummary {
  id: string;
  courseId: string;
  title: string;
  description?: string | null;
  timeLimitMinutes: number;
  totalMarks: number;
  passingPercentage: number;
  maxAttempts?: number;
  isRequiredForCertificate?: boolean;
  _count?: { questions: number };
  attempts?: QuizAttempt[];
}

export interface Question {
  id: string;
  prompt: string;
  type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE';
  marks: number;
  orderIndex: number;
  explanation?: string | null;
  options: Array<{
    id: string;
    text: string;
    orderIndex: number;
    isCorrect?: boolean;
  }>;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  attemptNumber: number;
  score: number;
  totalMarks: number;
  percentage: number;
  passed: boolean;
  submittedAt: string;
}

export interface Certificate {
  id: string;
  certificateCode: string;
  userId: string;
  courseId: string;
  studentName: string;
  courseTitle: string;
  instructorName: string;
  completionPercentage: number;
  issuedAt: string;
  course?: {
    id: string;
    title: string;
    difficulty: DifficultyLevel;
    category?: { name: string };
  };
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface CourseAnnouncement {
  id: string;
  courseId: string;
  title: string;
  message: string;
  createdAt: string;
}
