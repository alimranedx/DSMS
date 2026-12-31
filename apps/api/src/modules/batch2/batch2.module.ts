import { Module } from '@nestjs/common';
import { Batch2Controller } from './batch2.controller';
import { Batch2Service } from './batch2.service';
import { SchoolErpModule } from '../school-erp/school-erp.module';

@Module({
  imports: [SchoolErpModule],
  controllers: [Batch2Controller],
  providers: [Batch2Service],
  exports: [Batch2Service],
})
export class Batch2Module {}
