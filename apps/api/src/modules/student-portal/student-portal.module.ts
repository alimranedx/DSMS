import { Module } from '@nestjs/common';
import { StudentPortalController } from './student-portal.controller';

@Module({
  controllers: [StudentPortalController],
})
export class StudentPortalModule {}
