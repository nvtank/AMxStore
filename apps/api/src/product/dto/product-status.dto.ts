import { IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';

const toBoolean = (value: unknown) => value === true || value === 'true';

export class ProductStatusDto {
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  is_active!: boolean;
}
