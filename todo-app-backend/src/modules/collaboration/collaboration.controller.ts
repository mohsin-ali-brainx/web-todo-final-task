import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthUser } from '../../common/types/auth-user.type';
import { CollaborationService } from './collaboration.service';
import {
  PendingCollaborationDto,
  CollaboratorResponseDto,
} from './dto/collaborator-response.dto';
import {
  AcceptCollaborationDto,
  InviteCollaboratorDto,
} from './dto/invite-collaborator.dto';

@ApiTags('collaboration')
@ApiBearerAuth()
@Controller()
export class CollaborationController {
  constructor(private readonly collaborationService: CollaborationService) {}

  @Get('collaboration/pending')
  @ApiOperation({ summary: 'List pending collaboration invitations' })
  @ApiResponse({ status: 200, description: 'Pending invitations retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getPending(
    @CurrentUser() user: AuthUser,
  ): Promise<PendingCollaborationDto[]> {
    return this.collaborationService.getPendingInvitations(user.id);
  }

  @Get('todos/:todoId/collaborators')
  @ApiOperation({ summary: 'List collaborators for a todo' })
  @ApiResponse({ status: 200, description: 'Collaborators retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Todo not found' })
  async listCollaborators(
    @CurrentUser() user: AuthUser,
    @Param('todoId', ParseUUIDPipe) todoId: string,
  ): Promise<CollaboratorResponseDto[]> {
    return this.collaborationService.listCollaborators(user.id, todoId);
  }

  @Post('todos/:todoId/collaborators/invite')
  @ApiOperation({ summary: 'Invite a collaborator to a todo' })
  @ApiResponse({ status: 201, description: 'Invitation sent' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Todo or user not found' })
  async invite(
    @CurrentUser() user: AuthUser,
    @Param('todoId', ParseUUIDPipe) todoId: string,
    @Body() dto: InviteCollaboratorDto,
  ): Promise<CollaboratorResponseDto> {
    return this.collaborationService.invite(user.id, todoId, dto);
  }

  @Post('todos/:todoId/collaborators/decline')
  @ApiOperation({ summary: 'Decline a collaboration invitation' })
  @ApiResponse({ status: 200, description: 'Invitation declined' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Invitation not found' })
  async decline(
    @CurrentUser() user: AuthUser,
    @Param('todoId') todoId: string,
  ): Promise<{ todoId: string }> {
    return this.collaborationService.decline(user.id, todoId);
  }

  @Post('todos/:todoId/collaborators/accept')
  @ApiOperation({ summary: 'Accept a collaboration invitation' })
  @ApiResponse({ status: 200, description: 'Invitation accepted' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Invitation not found' })
  async accept(
    @CurrentUser() user: AuthUser,
    @Param('todoId', ParseUUIDPipe) todoId: string,
    @Body() dto: AcceptCollaborationDto,
  ): Promise<CollaboratorResponseDto> {
    return this.collaborationService.accept(user.id, todoId, dto);
  }

  @Delete('todos/:todoId/collaborators/:userId')
  @ApiOperation({ summary: 'Remove a collaborator from a todo' })
  @ApiResponse({ status: 200, description: 'Collaborator removed' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Collaborator not found' })
  async remove(
    @CurrentUser() user: AuthUser,
    @Param('todoId', ParseUUIDPipe) todoId: string,
    @Param('userId', ParseUUIDPipe) targetUserId: string,
  ): Promise<{ todoId: string; userId: string }> {
    return this.collaborationService.remove(user.id, todoId, targetUserId);
  }
}
