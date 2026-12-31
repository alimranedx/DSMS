import { Module } from '@nestjs/common';
import { PublicController } from './public.controller';
import { AdmissionsCmsModule } from '../admissions-cms/admissions-cms.module';

@Module({
  imports: [AdmissionsCmsModule],
  controllers: [PublicController],
})
export class PublicModule {}
