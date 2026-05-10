import { 
  IsEmail, 
  IsString, 
  MinLength, 
  MaxLength, 
  IsOptional, 
  Matches 
} from 'class-validator';

export class RegisterDto {
  @IsString({ message: 'Tên phải là chuỗi ký tự' })
  @MinLength(2, { message: 'Tên phải có ít nhất 2 ký tự' })
  @MaxLength(50, { message: 'Tên không được vượt quá 50 ký tự' })
  name!: string;

  @IsEmail({}, { message: 'Email không hợp lệ' })
  @MaxLength(100, { message: 'Email không được vượt quá 100 ký tự' })
  email!: string;

  @IsString()
  @MinLength(8, { message: 'Mật khẩu phải có ít nhất 8 ký tự' })
  @MaxLength(64, { message: 'Mật khẩu không được vượt quá 64 ký tự' })
  @Matches(
    /((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/,
    { message: 'Mật khẩu quá yếu: cần ít nhất 1 chữ hoa, 1 chữ thường và 1 số hoặc ký tự đặc biệt' }
  )
  password!: string;

  @IsOptional()
  @IsString()
  @Matches(/^(0|\+84)[0-9]{9}$/, { message: 'Số điện thoại Việt Nam không hợp lệ (9-10 số)' })
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200, { message: 'Địa chỉ không được vượt quá 200 ký tự' })
  address?: string;
}
