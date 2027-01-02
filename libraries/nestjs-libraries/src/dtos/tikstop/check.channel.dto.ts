import { IsOptional, IsString, MaxLength } from 'class-validator';

// Request body for the "Check my channel" button. The frontend passes the
// handle or profile link of the channel the user is looking at (for example
// "@nickname" or a full profile URL); platform/lang are optional hints that
// are forwarded to TikStop as-is.
export class CheckChannelDto {
  @IsString()
  @MaxLength(500)
  url: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  platform?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  lang?: string;
}
