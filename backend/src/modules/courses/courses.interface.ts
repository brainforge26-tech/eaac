import { CourseLevel, CourseType } from '@prisma/client';

export interface ICourse {
  title: string;
  slug?: string;
  category: string;
  courseType?: CourseType;
  thumbnail?: string | null;
  description: string;
  duration: string;
  price: number;
  level: CourseLevel;
  icon?: string;
  seats: number;
  rating?: number;
  popular?: boolean;
  teacherId?: string | null;
}

export interface ICourseFilters {
  searchTerm?: string;
  category?: string;
  courseType?: CourseType;
  level?: CourseLevel;
  popular?: boolean;
}


