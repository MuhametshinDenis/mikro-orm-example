import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  public async create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  public async findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  public async findById(@Param('id') userId: number) {
    return this.usersService.findById(userId);
  }

  @Patch(':id')
  public async update(
    @Body() updateUserDto: UpdateUserDto,
    @Param('id') userId: number,
  ) {
    return this.usersService.update(updateUserDto, userId);
  }

  @Delete(':id')
  public async delete(@Param('id') userId: number) {
    return this.usersService.delete(userId);
  }
}
