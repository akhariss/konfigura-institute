import { EnrollmentRepository } from '@/repositories/enrollment.repository';
import type { Enrollment, EnrollmentStatus } from '@/types/database.types';
import type { CreateEnrollmentInput } from '@/lib/validations/enrollment.schema';

export class EnrollmentService {
  private repository: EnrollmentRepository;

  constructor() {
    this.repository = new EnrollmentRepository();
  }

  async getEnrollmentsByUser(userId: string): Promise<Enrollment[]> {
    return this.repository.findByUserId(userId);
  }

  async getEnrollmentsByCourse(courseId: string): Promise<Enrollment[]> {
    return this.repository.findByCourseId(courseId);
  }

  async enroll(input: CreateEnrollmentInput): Promise<Enrollment> {
    return this.repository.create(input);
  }

  async updateEnrollmentStatus(id: string, status: EnrollmentStatus): Promise<Enrollment> {
    return this.repository.updateStatus(id, status);
  }
}
