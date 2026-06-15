import { LessonRepository } from '@/repositories/lesson.repository';
import type { Lesson } from '@/types/database.types';
import type { CreateLessonInput, UpdateLessonInput } from '@/lib/validations/lesson.schema';

export class LessonService {
  private repository: LessonRepository;

  constructor() {
    this.repository = new LessonRepository();
  }

  async getLessonById(id: string): Promise<Lesson | null> {
    return this.repository.findById(id);
  }

  async getLessonsByModule(moduleId: string): Promise<Lesson[]> {
    return this.repository.findByModuleId(moduleId);
  }

  async createLesson(input: CreateLessonInput): Promise<Lesson> {
    return this.repository.create(input);
  }

  async updateLesson(id: string, input: UpdateLessonInput): Promise<Lesson> {
    return this.repository.update(id, input);
  }

  async deleteLesson(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}
