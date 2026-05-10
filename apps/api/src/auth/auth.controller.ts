import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,
  Put,
  Patch,
  Param,
  UnauthorizedException,
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('check-email')
  async checkEmail(@Body('email') email: string) {
    const user = await this.authService.getProfileByEmail(email);
    if (!user) throw new BadRequestException('Email không tồn tại trên hệ thống');
    return { exists: true, name: user.name };
  }

  @Post('request-reset-password')
  async requestResetPassword(@Body('email') email: string) {
    return this.authService.requestResetCode(email);
  }

  @Post('reset-password')
  async resetPassword(@Body() data: ResetPasswordDto) {
    return this.authService.resetPasswordWithCode(data);
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password,
    );
    if (!user) throw new UnauthorizedException();
    return this.authService.login(user);
  }

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('refresh')
  async refresh(@Body('refresh_token') refreshToken: string) {
    return this.authService.refreshToken(refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(@Request() req: any) {
    return this.authService.logout(req.user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req: any) {
    return this.authService.getProfile(req.user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Put('profile')
  updateProfile(@Request() req: any, @Body() updateDto: any) {
    return this.authService.updateProfile(req.user.sub, updateDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('users')
  getAllUsers(@Request() req: any) {
    if (req.user.role !== 'ADMIN')
      throw new UnauthorizedException('Không có quyền truy cập');
    return this.authService.getAllUsers();
  }

  @UseGuards(JwtAuthGuard)
  @Patch('users/:id/role')
  updateUserRole(
    @Request() req: any,
    @Param('id') id: string,
    @Body('role') role: string,
  ) {
    if (req.user.role !== 'ADMIN')
      throw new UnauthorizedException('Không có quyền truy cập');
    return this.authService.updateUserRole(id, role);
  }

  @Post('change-password')
  async changePassword(@Body() data: ChangePasswordDto) {
    return this.authService.changePassword(data);
  }
}
