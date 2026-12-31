import { Global, Module } from '@nestjs/common';
import { RbacService } from './rbac.service';
import { ScopeService } from './scope.service';
import { RbacController } from './rbac.controller';

@Global()
@Module({
  controllers: [RbacController],
  providers: [RbacService, ScopeService],
  exports: [RbacService, ScopeService],
})
export class RbacModule {}
