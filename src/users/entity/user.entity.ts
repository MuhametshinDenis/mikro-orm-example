import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { UsersRepository } from '../users.repository';

@Entity({ tableName: 'users', repository: () => UsersRepository })
export class User {
  @PrimaryKey()
  id!: number;

  @Property()
  email!: string;

  @Property()
  password!: string;
}
