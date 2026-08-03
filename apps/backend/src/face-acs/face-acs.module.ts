import { Module } from '@nestjs/common';
import { FaceAcsService } from './face-acs.service';
import { FaceAcsController } from './face-acs.controller';

@Module({
  controllers: [FaceAcsController],
  providers: [FaceAcsService],
  exports: [FaceAcsService],
})
export class FaceAcsModule {}
