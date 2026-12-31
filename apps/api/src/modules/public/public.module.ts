import { Module } from '@nestjs/common';
import { PublicController } from './public.controller';
import { AdmissionsCmsModule } from '../admissions-cms/admissions-cms.module';
import { Batch2Module } from '../batch2/batch2.module';

@Module({
  imports: [AdmissionsCmsModule, Batch2Module],
  controllers: [PublicController],
})
export class PublicModule {}
