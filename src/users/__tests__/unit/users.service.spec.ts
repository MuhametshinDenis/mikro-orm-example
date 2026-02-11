import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from '../../users.service';
import { UsersRepository } from '../../users.repository';
import { User } from '../../entity/user.entity';
import { CreateUserDto } from '../../dto/create-user.dto';
import { UpdateUserDto } from '../../dto/update-user.dto';
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@mikro-orm/nestjs';

describe('UsersService', () => {
  let service: UsersService;
  let usersRepository: jest.Mocked<UsersRepository>;

  const usersRepositoryMock = {
    createAndSave: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    findOne: jest.fn(),
    updateAndFlush: jest.fn(),
    deleteAndFlush: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: usersRepositoryMock,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    usersRepository = module.get(getRepositoryToken(User));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create and return user', async () => {
      const dto: CreateUserDto = {
        email: 'test@test.com',
        password: 'password',
      };

      const user = { id: 1, ...dto } as User;

      usersRepository.createAndSave.mockResolvedValue(user);

      const result = await service.create(dto);

      expect(usersRepository.createAndSave).toHaveBeenCalledWith(dto);
      expect(result).toBe(user);
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const users = [
        { id: 1, email: 'a@test.com', password: 'pass' },
      ] as User[];

      usersRepository.findAll.mockResolvedValue(users);

      const result = await service.findAll();

      expect(usersRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(users);
    });
  });

  describe('findById', () => {
    it('should return user if exists', async () => {
      const user = {
        id: 1,
        email: 'a@test.com',
        password: 'pass',
      } as User;

      usersRepository.findById.mockResolvedValue(user);

      const result = await service.findById(1);

      expect(usersRepository.findById).toHaveBeenCalledWith(1);
      expect(result).toBe(user);
    });

    it('should throw NotFoundException if not found', async () => {
      usersRepository.findById.mockResolvedValue(null);

      await expect(service.findById(1)).rejects.toThrow(NotFoundException);

      expect(usersRepository.findById).toHaveBeenCalledWith(1);
    });
  });

  describe('update', () => {
    it('should update and return user', async () => {
      const user: User = {
        id: 1,
        email: 'a@test.com',
        password: 'old',
      };

      const dto: UpdateUserDto = { password: 'new' };

      usersRepository.findById.mockResolvedValue(user);
      usersRepository.updateAndFlush.mockResolvedValue({
        ...user,
        ...dto,
      });

      const result = await service.update(dto, 1);

      expect(usersRepository.findById).toHaveBeenCalledWith(1);
      expect(usersRepository.updateAndFlush).toHaveBeenCalledWith(user, dto);
      expect(result.password).toBe('new');
    });

    it('should throw NotFoundException if user not found', async () => {
      usersRepository.findById.mockResolvedValue(null);

      await expect(service.update({ password: 'new' }, 1)).rejects.toThrow(
        NotFoundException,
      );

      expect(usersRepository.deleteAndFlush).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should delete user', async () => {
      const user: User = {
        id: 1,
        email: 'example@example.com',
        password: 'password',
      };

      usersRepository.findById.mockResolvedValue(user);

      const result = await service.delete(1);

      expect(usersRepository.findById).toHaveBeenCalledWith(1);
      expect(usersRepository.deleteAndFlush).toHaveBeenCalledWith(user);
      expect(result).toEqual({
        message: 'User deleted successfully',
      });
    });

    it('should throw NotFoundException if user not found', async () => {
      usersRepository.findById.mockResolvedValue(null);

      await expect(service.delete(1)).rejects.toThrow(NotFoundException);

      expect(usersRepository.deleteAndFlush).not.toHaveBeenCalled();
    });
  });
});
