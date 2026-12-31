import { IsBoolean, IsIn, IsOptional, IsString } from 'class-validator';

export const ACCOUNT_TYPES = ['ADVERTISER', 'BLOGGER'] as const;
export type AccountTypeValue = (typeof ACCOUNT_TYPES)[number];

export class SetVerifiedDto {
  @IsString()
  userId: string;

  @IsBoolean()
  verified: boolean;
}

export class SetBlockedDto {
  @IsString()
  userId: string;

  @IsBoolean()
  blocked: boolean;
}

export class SetAccountTypeDto {
  @IsString()
  userId: string;

  // null clears the type; otherwise it must be one of the known account types.
  @IsOptional()
  @IsIn(ACCOUNT_TYPES)
  accountType: AccountTypeValue | null;
}
