import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { FaceAcsModule } from './face-acs/face-acs.module';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    PrismaModule,
    FaceAcsModule,
    UserModule,
  ],
  controllers: [],
})
export class AppModule {}

