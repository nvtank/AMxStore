import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { supabaseAdmin, supabase } from '@amstore/database';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  async validateUser(email: string, password: string) {
    // Sử dụng Supabase Auth để xác thực
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !authData.user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Lấy profile từ database
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    return {
      id: authData.user.id,
      email: authData.user.email,
      ...profile,
    };
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user.id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async register(data: any) {
    // 1. Tạo user trong Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
    });

    if (authError) throw new Error(authError.message);

    // 2. Tạo profile
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert({
        id: authData.user!.id,
        email: data.email,
        name: data.name,
        phone: data.phone,
        address: data.address,
        role: 'CUSTOMER',
      })
      .select()
      .single();

    if (profileError) throw new Error(profileError.message);

    // 3. Tạo cart cho user mới
    await supabaseAdmin
      .from('carts')
      .insert({ user_id: authData.user!.id });

    return profile;
  }
}