import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { getRepositoryToken } from '@mikro-orm/nestjs';
import { User } from './entity/user.entity';
import { EntityManager, EntityRepository } from '@mikro-orm/postgresql';
import { CreateUserDto } from './dto/create-user.dto';
import { NotFoundException } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';

describe('UsersService', () => {
  let service: UsersService;
  let usersRepository: jest.Mocked<EntityRepository<User>>;
  let em: jest.Mocked<EntityManager>;

  const usersRepositoryMock: jest.Mocked<
    Pick<EntityRepository<User>, 'create' | 'findAll' | 'findOne' | 'assign'>
  > = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    assign: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: usersRepositoryMock,
        },
        {
          provide: EntityManager,
          useValue: {
            persist: jest.fn().mockReturnThis(),
            flush: jest.fn(),
            remove: jest.fn().mockReturnThis(),
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    usersRepository = module.get(getRepositoryToken(User));
    em = module.get(EntityManager);
  });

  describe('create', () => {
    it('should crete and return user', async () => {
      // Arrange
      const createUserDto: CreateUserDto = {
        email: 'example@example.com',
        password: 'password',
      };
      const user: User = {
        id: 1,
        ...createUserDto,
      };

      usersRepository.create.mockReturnValue(user);

      // Act
      const result = await service.create(createUserDto);

      // Assert
      expect(usersRepository.create).toHaveBeenCalledWith(createUserDto);
      expect(em.persist).toHaveBeenCalledWith(user);
      expect(em.flush).toHaveBeenCalled();
      expect(result).toBe(user);
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      // Arrange
      const users: User[] = [
        {
          id: 1,
          email: 'example@example.com',
          password: 'password',
        },
        {
          id: 2,
          email: 'example1@example.com',
          password: 'password',
        },
        {
          id: 3,
          email: 'example3@example.com',
          password: 'password',
        },
      ];

      usersRepository.findAll.mockResolvedValue(users);

      // Act
      const result = await service.findAll();

      // Assert
      expect(usersRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(users);
    });
  });

  describe('findById', () => {
    it('should return user with given id', async () => {
      // Arrange
      const user: User = {
        id: 1,
        email: 'example@example.com',
        password: 'password',
      };

      usersRepository.findOne.mockResolvedValue(user);

      // Act
      const result = await service.findById(1);

      // Assert
      expect(usersRepository.findOne).toHaveBeenCalledWith({ id: 1 });
      expect(result).toEqual(user);
    });

    it('should throw NotFoundException if user does not exist', async () => {
      // Arrange
      usersRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.findById(1)).rejects.toThrow(NotFoundException);
      expect(usersRepository.findOne).toHaveBeenCalledWith({ id: 1 });
    });
  });

  describe('update', () => {
    it("should update user's data and return updated user", async () => {
      // Arrange
      const user: User = {
        id: 1,
        email: 'example@example.com',
        password: 'password',
      };
      const updateUserDto: UpdateUserDto = {
        password: 'password1',
      };

      usersRepository.findOne.mockResolvedValue(user);
      (usersRepository.assign as jest.Mock).mockImplementation(
        (target, dto) => {
          return Object.assign(target, dto);
        },
      );
      em.flush.mockResolvedValue(undefined);

      // Act
      const result = await service.update(updateUserDto, 1);

      // Assert
      expect(usersRepository.findOne).toHaveBeenCalledWith({ id: 1 });
      expect(usersRepository.assign).toHaveBeenCalledWith(user, updateUserDto, {
        ignoreUndefined: true,
      });
      expect(em.flush).toHaveBeenCalled();
      expect(result.password).toBe(updateUserDto.password);
      expect(result).toBe(user);
    });

    it('should throw NotFoundException if user does not exist', async () => {
      usersRepository.findOne.mockResolvedValue(null);

      usersRepository.assign.mockClear();

      await expect(service.update({ password: 'password' }, 1)).rejects.toThrow(
        NotFoundException,
      );
      expect(usersRepository.findOne).toHaveBeenCalledWith({ id: 1 });
      expect(usersRepository.assign).toHaveBeenCalledTimes(0);
      expect(em.flush).toHaveBeenCalledTimes(0);
    });
  });
});
