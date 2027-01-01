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

// Self-service: the logged-in user picks their own cabinet (no userId in the
// body — the controller takes it from the session). A concrete type is
// required, so it cannot be cleared to null from here.
export class SelfAccountTypeDto {
  @IsString()
  @IsIn(ACCOUNT_TYPES)
  accountType: AccountTypeValue;
}
