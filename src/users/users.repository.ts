import { EntityRepository } from '@mikro-orm/postgresql';
import { User } from './entity/user.entity';
import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersRepository extends EntityRepository<User> {
  public async createAndSave(data: CreateUserDto): Promise<User> {
    const user = this.create(data);
    await this.em.persist(user).flush();
    return user;
  }

  public async findById(id: number): Promise<User | null> {
    return this.findOne({ id });
  }

  public async updateAndFlush(
    user: User,
    data: { email?: string; password?: string },
  ): Promise<User> {
    this.assign(user, data, {
      ignoreUndefined: true,
    });

    await this.em.flush();

    return user;
  }

  public async deleteAndFlush(user: User) {
    await this.em.remove(user).flush();
  }
}
