import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from '../../users.controller';
import { UsersService } from '../../users.service';
import { CreateUserDto } from '../../dto/create-user.dto';
import { User } from '../../entity/user.entity';

describe('UsersController', () => {
  let controller: UsersController;
  let user: User;

  const usersServiceMock = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: usersServiceMock,
        },
      ],
    }).compile();

    user = {
      id: 1,
      email: 'example@example.com',
      password: 'password',
    };

    controller = module.get<UsersController>(UsersController);
  });

  describe('create', () => {
    it('should return created user', async () => {
      const dto: CreateUserDto = {
        email: user.email,
        password: user.password,
      };

      usersServiceMock.create.mockResolvedValue(user);

      const result = await controller.create(dto);

      expect(result).toEqual(user);
      expect(usersServiceMock.create).toHaveBeenCalledWith(dto);
    });
  });
});
