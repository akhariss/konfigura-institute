import { UserRepository } from '@/repositories/user.repository';
import type { User, UserRole } from '@/types/database.types';

export class UserService {
  private repository: UserRepository;

  constructor() {
    this.repository = new UserRepository();
  }

  async getUserById(id: string): Promise<User | null> {
    return this.repository.findById(id);
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.repository.findByEmail(email);
  }

  async getAllUsers(options?: {
    page?: number;
    limit?: number;
    role?: UserRole;
  }): Promise<{ data: User[]; count: number }> {
    return this.repository.findAll(options);
  }

  async updateUserRole(id: string, role: UserRole): Promise<User> {
    return this.repository.updateRole(id, role);
  }

  async updateProfile(
    id: string,
    data: { full_name?: string; avatar_url?: string | null }
  ): Promise<User> {
    return this.repository.updateProfile(id, data);
  }

  async deleteUser(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}
