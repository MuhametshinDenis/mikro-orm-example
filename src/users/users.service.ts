import { Injectable, NotFoundException } from '@nestjs/common';
import { EntityManager, EntityRepository, wrap } from '@mikro-orm/postgresql';
import { User } from './entity/user.entity';
import { InjectRepository } from '@mikro-orm/nestjs';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersRepository } from './users.repository';

export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: UsersRepository,
  ) {}

  public async create(createUserDto: CreateUserDto): Promise<User> {
    return this.usersRepository.createAndSave(createUserDto);
  }

  public async findAll(): Promise<User[]> {
    return this.usersRepository.findAll();
  }

  public async findById(userId: number): Promise<User> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new NotFoundException(`User with ID: ${userId} not found`);
    }

    return user;
  }

  public async update(
    updateUserDto: UpdateUserDto,
    userId: number,
  ): Promise<User> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new NotFoundException(`User with ID: ${userId} not found`);
    }

    return this.usersRepository.updateAndFlush(user, updateUserDto);
  }

  public async delete(userId: number) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new NotFoundException(`User with ID: ${userId} not found`);
    }

    await this.usersRepository.deleteAndFlush(user);

    return {
      message: 'User deleted successfully',
    };
  }
}
