import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsString, Length, MaxLength, MinLength } from "class-validator";

export class CreateUserDto {
  @ApiProperty({ example: "Jane Doe" })
  @IsString()
  @Length(2, 100)
  name: string;

  @ApiProperty({ example: "jane@example.com" })
  @IsEmail()
  @MaxLength(255)
  email: string;

  /** bcrypt only uses the first 72 bytes. */
  @ApiProperty({ minLength: 8, maxLength: 72 })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;
}
