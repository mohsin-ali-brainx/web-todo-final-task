import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsUUID,
  Matches,
  MinLength,
  Validate,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'MatchResetPassword', async: false })
class MatchResetPasswordConstraint implements ValidatorConstraintInterface {
  validate(confirmPassword: string, args: ValidationArguments): boolean {
    const object = args.object as ResetPasswordDto;
    return confirmPassword === object.password;
  }

  defaultMessage(): string {
    return 'confirmPassword must match password';
  }
}

export class ResetPasswordDto {
  @ApiProperty()
  @IsString({ message: 'token must be a string' })
  @IsNotEmpty({ message: 'token is required' })
  @IsUUID('4', { message: 'token must be a valid UUID' })
  token!: string;

  @ApiProperty({ example: 'NewSecurePass123!' })
  @IsString({ message: 'password must be a string' })
  @IsNotEmpty({ message: 'password is required' })
  @MinLength(8, { message: 'password must be at least 8 characters long' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message:
      'password must contain at least one uppercase letter, one lowercase letter, and one number',
  })
  password!: string;

  @ApiProperty({ example: 'NewSecurePass123!' })
  @IsString({ message: 'confirmPassword must be a string' })
  @IsNotEmpty({ message: 'confirmPassword is required' })
  @Validate(MatchResetPasswordConstraint)
  confirmPassword!: string;
}
