import { ModuleRepository } from '@/repositories/module.repository';
import type { Module } from '@/types/database.types';
import type { CreateModuleInput, UpdateModuleInput } from '@/lib/validations/module.schema';

export class ModuleService {
  private repository: ModuleRepository;

  constructor() {
    this.repository = new ModuleRepository();
  }

  async getModuleById(id: string): Promise<Module | null> {
    return this.repository.findById(id);
  }

  async getModulesByCourse(courseId: string): Promise<Module[]> {
    return this.repository.findByCourseId(courseId);
  }

  async createModule(input: CreateModuleInput): Promise<Module> {
    return this.repository.create(input);
  }

  async updateModule(id: string, input: UpdateModuleInput): Promise<Module> {
    return this.repository.update(id, input);
  }

  async deleteModule(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}
