import { IsBoolean, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';
import { ProductFilterDto } from './product-filter.dto';

const toBoolean = (value: unknown) => value === true || value === 'true';

export class ProductAdminFilterDto extends ProductFilterDto {
  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  isActive?: boolean;
}
