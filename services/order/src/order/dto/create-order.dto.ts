// Request body shape and validation rules for creating an order.
import { Type } from 'class-transformer';
import { IsArray, IsNumber, IsString, ValidateNested, IsOptional } from 'class-validator';

export class CreateOrderItemDto {
  @IsString() productId: string;
  @IsString() productName: string;
  @IsString() productImage: string;
  @IsString() code: string;
  @IsNumber() price: number;
  @IsOptional() @IsString() currency?: string;
  @IsNumber() qty: number;
}

export class CreateOrderDto {
  @IsNumber() total: number;
  @IsArray() @ValidateNested({ each: true }) @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];
}
