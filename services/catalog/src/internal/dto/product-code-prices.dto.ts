import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsString,
  ValidateNested,
} from 'class-validator';

export class ProductCodeRefDto {
  @IsString()
  productId!: string;

  @IsString()
  code!: string;
}

export class ProductCodePricesQueryDto {
  @IsArray()
  @ArrayMinSize(1)
  // Bounded so a single request can never ask for an unbounded table scan.
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => ProductCodeRefDto)
  items!: ProductCodeRefDto[];
}
