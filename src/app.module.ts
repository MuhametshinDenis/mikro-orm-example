import { Module } from '@nestjs/common';
import { UsersModule } from './users/users.module';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import databaseConfig from './config/database.config';
import mikroOrmConfig from '../mikro-orm.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
    }),
    MikroOrmModule.forRoot(mikroOrmConfig),
    UsersModule,
  ],
})
export class AppModule {}
