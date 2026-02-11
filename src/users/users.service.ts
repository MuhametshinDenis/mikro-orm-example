import { Injectable, NotFoundException } from '@nestjs/common';
import { EntityManager, EntityRepository, wrap } from '@mikro-orm/postgresql';
import { User } from './entity/user.entity';
import { InjectRepository } from '@mikro-orm/nestjs';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: EntityRepository<User>,
    private readonly em: EntityManager,
  ) {}

  public async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.usersRepository.create(createUserDto);
    await this.em.persist(user).flush();
    return user;
  }

  public async findAll(): Promise<User[]> {
    return this.usersRepository.findAll();
  }

  public async findById(userId: number): Promise<User> {
    const user = await this.usersRepository.findOne({ id: userId });

    if (!user) {
      throw new NotFoundException(`User with ID: ${userId} not found`);
    }

    return user;
  }

  public async update(
    updateUserDto: UpdateUserDto,
    userId: number,
  ): Promise<User> {
    const user = await this.usersRepository.findOne({ id: userId });

    if (!user) {
      throw new NotFoundException(`User with ID: ${userId} not found`);
    }

    this.usersRepository.assign(user, updateUserDto, {
      ignoreUndefined: true,
    });

    await this.em.flush();

    return user;
  }

  public async delete(userId: number) {
    const user = await this.usersRepository.findOne({ id: userId });

    if (!user) {
      throw new NotFoundException(`User with ID: ${userId} not found`);
    }

    await this.em.remove(user).flush();

    return {
      message: 'User deleted successfully',
    };
  }
}
