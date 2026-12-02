import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsInt, IsObject, IsOptional, IsString, Length, Min } from "class-validator";

export class CreatePaymentIntentDto {
  @ApiProperty({ description: "Amount in the smallest currency unit (cents)", example: 1999 })
  @IsInt()
  @Min(50)
  amount: number;

  @ApiProperty({ example: "usd" })
  @IsString()
  @Length(3, 3)
  currency: string;

  @ApiPropertyOptional({ type: "object", additionalProperties: { type: "string" } })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, string>;
}
