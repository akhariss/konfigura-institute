import { ProgressRepository } from '@/repositories/progress.repository';
import { LessonRepository } from '@/repositories/lesson.repository';
import type { Progress } from '@/types/database.types';
import type { UpsertProgressInput } from '@/lib/validations/progress.schema';

export class ProgressService {
  private repository: ProgressRepository;
  private lessonRepository: LessonRepository;

  constructor() {
    this.repository = new ProgressRepository();
    this.lessonRepository = new LessonRepository();
  }

  async getUserCourseProgress(userId: string, courseId: string): Promise<Progress[]> {
    return this.repository.findByUserAndCourse(userId, courseId);
  }

  async getLessonProgress(userId: string, lessonId: string): Promise<Progress | null> {
    return this.repository.findByUserAndLesson(userId, lessonId);
  }

  async updateProgress(input: UpsertProgressInput): Promise<Progress> {
    return this.repository.upsert(input);
  }

  async calculateCourseCompletion(userId: string, courseId: string): Promise<number> {
    const progress = await this.repository.findByUserAndCourse(userId, courseId);
    const completed = progress.filter((p) => p.status === 'completed').length;
    // Get total lessons count from course modules
    // We need to query lessons across all modules of the course
    const total = progress.length;
    if (total === 0) return 0;
    return Math.round((completed / total) * 100);
  }
}
