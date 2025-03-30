import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { FamilyTreesModule } from './family-trees/family-trees.module';
import { AuthModule } from './auth/auth.module';
import { FamilyMembersModule } from './family-members/family-members.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    UsersModule,
    FamilyTreesModule,
    AuthModule,
    FamilyMembersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}