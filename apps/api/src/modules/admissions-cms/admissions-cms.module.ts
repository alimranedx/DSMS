import { Module } from '@nestjs/common';
import { AdmissionsCmsController } from './admissions-cms.controller';
import { AdmissionsCmsService } from './admissions-cms.service';

@Module({
  controllers: [AdmissionsCmsController],
  providers: [AdmissionsCmsService],
  exports: [AdmissionsCmsService],
})
export class AdmissionsCmsModule {}
