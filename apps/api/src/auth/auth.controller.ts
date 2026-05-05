import { Controller, Post, Body, UseGuards, Request, Get, Put, Patch, Param, UnauthorizedException, Injectable } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') { }

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Post('login')
    async login(@Body() loginDto: LoginDto) {
        const user = await this.authService.validateUser(loginDto.email, loginDto.password);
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
        return this.authService.logout(req.user._id);
    }

    @UseGuards(JwtAuthGuard)
    @Get('profile')
    getProfile(@Request() req: any) {
        return this.authService.getProfile(req.user._id);
    }

    @UseGuards(JwtAuthGuard)
    @Put('profile')
    updateProfile(@Request() req: any, @Body() updateDto: any) {
        return this.authService.updateProfile(req.user._id, updateDto);
    }

    @UseGuards(JwtAuthGuard, )
    @Get('users')
    getAllUsers(@Request() req: any) {
        if (req.user.role !== 'ADMIN') throw new UnauthorizedException('Không có quyền truy cập');
        return this.authService.getAllUsers();
    }

    @UseGuards(JwtAuthGuard)
    @Patch('users/:id/role')
    updateUserRole(@Request() req: any, @Param('id') id: string, @Body('role') role: string) {
        if (req.user.role !== 'ADMIN') throw new UnauthorizedException('Không có quyền truy cập');
        return this.authService.updateUserRole(id, role);
    }
}
