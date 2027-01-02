import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TikStopService } from '@gitroom/nestjs-libraries/tikstop/tikstop.service';
import { CheckChannelDto } from '@gitroom/nestjs-libraries/dtos/tikstop/check.channel.dto';

// "Check my channel" (TikStop) endpoints. Authenticated users only (the auth
// middleware is applied in ApiModule). /status lets the cabinet decide whether
// to show the button; /check proxies a single channel check to TikStop.
@ApiTags('TikStop')
@Controller('/tikstop')
export class TikStopController {
  constructor(private _tikStopService: TikStopService) {}

  @Get('/status')
  async status() {
    return this._tikStopService.status();
  }

  @Post('/check')
  async check(@Body() body: CheckChannelDto) {
    return this._tikStopService.check(body);
  }
}
