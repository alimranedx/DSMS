import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './modules/prisma/prisma.module';
import { AuditModule } from './modules/audit/audit.module';
import { RbacModule } from './modules/rbac/rbac.module';
import { AuthModule } from './modules/auth/auth.module';
import { StudentPortalModule } from './modules/student-portal/student-portal.module';
import { HealthModule } from './modules/health/health.module';
import { PublicModule } from './modules/public/public.module';
import { AdmissionsCmsModule } from './modules/admissions-cms/admissions-cms.module';
import { SchoolErpModule } from './modules/school-erp/school-erp.module';
import { Batch2Module } from './modules/batch2/batch2.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { ProfileModule } from './modules/profile/profile.module';
import { CacheModule } from './common/cache/cache.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { PermissionsGuard } from './common/guards/permissions.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    CacheModule,
    PrismaModule,
    AuditModule,
    RbacModule,
    AuthModule,
    StudentPortalModule,
    AdmissionsCmsModule,
    SchoolErpModule,
    Batch2Module,
    UploadsModule,
    ProfileModule,
    PublicModule,
    HealthModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionsGuard,
    },
  ],
})
export class AppModule {}
