import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Validate,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

export enum CollaboratorRoleDto {
  VIEWER = 'viewer',
  EDITOR = 'editor',
}

@ValidatorConstraint({ name: 'EmailOrUsername', async: false })
class EmailOrUsernameConstraint implements ValidatorConstraintInterface {
  validate(_value: unknown, args: ValidationArguments): boolean {
    const object = args.object as InviteCollaboratorDto;
    return Boolean(object.email || object.username);
  }

  defaultMessage(): string {
    return 'Either email or username must be provided';
  }
}

export class InviteCollaboratorDto {
  @ApiPropertyOptional({
    description: 'Invitee email',
    example: 'collaborator@example.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: 'Invitee username (name)',
    example: 'Jane Doe',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  username?: string;

  @ApiProperty({
    description: 'Collaborator role',
    enum: CollaboratorRoleDto,
    example: CollaboratorRoleDto.VIEWER,
  })
  @IsEnum(CollaboratorRoleDto)
  role!: CollaboratorRoleDto;

  @Validate(EmailOrUsernameConstraint)
  private readonly _emailOrUsername!: boolean;
}

export class AcceptCollaborationDto {
  @ApiProperty({
    description: 'Todo ID to accept invitation for',
    example: 'uuid',
  })
  @IsString()
  @IsNotEmpty()
  todoId!: string;
}
