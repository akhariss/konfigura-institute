import { CourseRepository } from '@/repositories/course.repository';
import type { Course, CourseStatus } from '@/types/database.types';
import type { CreateCourseInput, UpdateCourseInput } from '@/lib/validations/course.schema';

export class CourseService {
  private repository: CourseRepository;

  constructor() {
    this.repository = new CourseRepository();
  }

  async getCourseById(id: string): Promise<Course | null> {
    return this.repository.findById(id);
  }

  async getAllCourses(): Promise<Course[]> {
    return this.repository.findAll();
  }

  async getCoursesByStatus(status: CourseStatus): Promise<Course[]> {
    return this.repository.findByStatus(status);
  }

  async createCourse(input: CreateCourseInput & { created_by: string }): Promise<Course> {
    return this.repository.create(input);
  }

  async updateCourse(id: string, input: UpdateCourseInput): Promise<Course> {
    return this.repository.update(id, input);
  }

  async deleteCourse(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}
