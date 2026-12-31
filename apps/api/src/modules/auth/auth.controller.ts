import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import {
  loginSchema,
  parentChildInfoRegisterSchema,
  parentClaimRegisterSchema,
  registerUserSchema,
  studentPinLoginSchema,
  switchRoleSchema,
  type LoginInput,
  type ParentChildInfoRegisterInput,
  type ParentClaimRegisterInput,
  type RegisterUserInput,
  type StudentPinLoginInput,
  type SwitchRoleInput,
} from '@ais/shared';
import { AuthService } from './auth.service';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@ApiTags('Auth & Registration')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  async login(
    @Body(new ZodValidationPipe(loginSchema)) body: LoginInput,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(body, req.ip, req.headers['user-agent']);
    this.setAuthCookies(res, result.accessToken, result.refreshToken);
    return result;
  }

  @Public()
  @Post('register')
  async register(
    @Body(new ZodValidationPipe(registerUserSchema)) body: RegisterUserInput,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.registerNonAdmin(body, req.ip, req.headers['user-agent']);
    this.setAuthCookies(res, result.accessToken, result.refreshToken);
    return result;
  }

  @Public()
  @Post('register/parent-claim')
  async registerParentClaim(
    @Body(new ZodValidationPipe(parentClaimRegisterSchema)) body: ParentClaimRegisterInput,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.registerParentWithClaimCode(
      body,
      req.ip,
      req.headers['user-agent'],
    );
    this.setAuthCookies(res, result.accessToken, result.refreshToken);
    return result;
  }

  @Public()
  @Post('register/parent-child')
  async registerParentChild(
    @Body(new ZodValidationPipe(parentChildInfoRegisterSchema)) body: ParentChildInfoRegisterInput,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.registerParentWithChildInfo(
      body,
      req.ip,
      req.headers['user-agent'],
    );
    this.setAuthCookies(res, result.accessToken, result.refreshToken);
    return result;
  }

  @Public()
  @Post('login/student-pin')
  async loginStudentPin(
    @Body(new ZodValidationPipe(studentPinLoginSchema)) body: StudentPinLoginInput,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.loginStudentWithPin(
      body,
      req.ip,
      req.headers['user-agent'],
    );
    this.setAuthCookies(res, result.accessToken, result.refreshToken);
    return result;
  }

  @Public()
  @Post('refresh')
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.ais_refresh_token || req.body?.refreshToken;
    const result = await this.authService.refresh(token, req.ip, req.headers['user-agent']);
    this.setAuthCookies(res, result.accessToken, result.refreshToken);
    return result;
  }

  @Post('logout')
  @ApiBearerAuth()
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.ais_refresh_token || req.body?.refreshToken;
    res.clearCookie('ais_access_token');
    res.clearCookie('ais_refresh_token');
    return this.authService.logout(token);
  }

  @Get('me')
  @ApiBearerAuth()
  me(@CurrentUser() user: RequestUser) {
    return this.authService.getMe(user.userId, user.activeRoleCode);
  }

  @Post('switch-role')
  @ApiBearerAuth()
  async switchRole(
    @Body(new ZodValidationPipe(switchRoleSchema)) body: SwitchRoleInput,
    @CurrentUser() user: RequestUser,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.switchRole(
      user.userId,
      body.roleCode,
      req.ip,
      req.headers['user-agent'],
    );
    this.setAuthCookies(res, result.accessToken, result.refreshToken);
    return result;
  }

  private setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
    const secure = process.env.NODE_ENV === 'production';
    res.cookie('ais_access_token', accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure,
      maxAge: 15 * 60 * 1000,
    });
    res.cookie('ais_refresh_token', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure,
      maxAge: 14 * 24 * 60 * 60 * 1000,
    });
  }
}
