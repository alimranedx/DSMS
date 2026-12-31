import { Module } from '@nestjs/common';
import { SchoolErpController } from './school-erp.controller';
import { SchoolErpService } from './school-erp.service';

@Module({
  controllers: [SchoolErpController],
  providers: [SchoolErpService],
  exports: [SchoolErpService],
})
export class SchoolErpModule {}
