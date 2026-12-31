import { Body, Controller, Get, HttpException, Post } from '@nestjs/common';
import { GetUserFromRequest } from '@gitroom/nestjs-libraries/user/user.from.request';
import { User } from '@prisma/client';
import { ApiTags } from '@nestjs/swagger';
import { SiteSettingsService } from '@gitroom/nestjs-libraries/database/prisma/site-settings/site-settings.service';
import { UpdateSiteSettingsDto } from '@gitroom/nestjs-libraries/dtos/site-settings/update.site.settings.dto';

@ApiTags('Admin')
@Controller('/admin/site-settings')
export class SiteSettingsController {
  constructor(private _siteSettingsService: SiteSettingsService) {}

  private assertSuperAdmin(user: User) {
    if (!user?.isSuperAdmin) {
      throw new HttpException('Unauthorized', 400);
    }
  }

  @Get('/')
  async get(@GetUserFromRequest() user: User) {
    this.assertSuperAdmin(user);
    return this._siteSettingsService.getAdminView();
  }

  @Post('/')
  async update(
    @GetUserFromRequest() user: User,
    @Body() body: UpdateSiteSettingsDto
  ) {
    this.assertSuperAdmin(user);
    return this._siteSettingsService.update(body.settings, user.id);
  }
}
