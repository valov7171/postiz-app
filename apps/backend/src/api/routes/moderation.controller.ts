import {
  Body,
  Controller,
  Get,
  HttpException,
  Post,
  Query,
} from '@nestjs/common';
import { GetUserFromRequest } from '@gitroom/nestjs-libraries/user/user.from.request';
import { User } from '@prisma/client';
import { ApiTags } from '@nestjs/swagger';
import { ModerationService } from '@gitroom/nestjs-libraries/database/prisma/moderation/moderation.service';
import {
  SetAccountTypeDto,
  SetBlockedDto,
  SetVerifiedDto,
} from '@gitroom/nestjs-libraries/dtos/moderation/moderation.dto';

@ApiTags('Admin')
@Controller('/admin/moderation')
export class ModerationController {
  constructor(private _moderationService: ModerationService) {}

  private assertSuperAdmin(user: User) {
    if (!user?.isSuperAdmin) {
      throw new HttpException('Unauthorized', 400);
    }
  }

  @Get('/users')
  async listUsers(
    @GetUserFromRequest() user: User,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('type') type?: string,
    @Query('status') status?: string
  ) {
    this.assertSuperAdmin(user);
    return this._moderationService.listUsers({
      page: page ? parseInt(page, 10) : 0,
      limit: limit ? parseInt(limit, 10) : 20,
      search: search || undefined,
      type: type || undefined,
      status: status || undefined,
    });
  }

  @Post('/verify')
  async setVerified(
    @GetUserFromRequest() user: User,
    @Body() body: SetVerifiedDto
  ) {
    this.assertSuperAdmin(user);
    return this._moderationService.setVerified(
      user.id,
      body.userId,
      body.verified
    );
  }

  @Post('/block')
  async setBlocked(
    @GetUserFromRequest() user: User,
    @Body() body: SetBlockedDto
  ) {
    this.assertSuperAdmin(user);
    return this._moderationService.setBlocked(
      user.id,
      body.userId,
      body.blocked
    );
  }

  @Post('/type')
  async setAccountType(
    @GetUserFromRequest() user: User,
    @Body() body: SetAccountTypeDto
  ) {
    this.assertSuperAdmin(user);
    return this._moderationService.setAccountType(
      user.id,
      body.userId,
      body.accountType ?? null
    );
  }

  @Get('/log')
  async listLog(
    @GetUserFromRequest() user: User,
    @Query('targetUserId') targetUserId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string
  ) {
    this.assertSuperAdmin(user);
    return this._moderationService.listLog({
      targetUserId: targetUserId || undefined,
      page: page ? parseInt(page, 10) : 0,
      limit: limit ? parseInt(limit, 10) : 20,
    });
  }
}
