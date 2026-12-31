import { HttpException, Injectable } from '@nestjs/common';
import {
  ListUsersParams,
  ModerationRepository,
} from '@gitroom/nestjs-libraries/database/prisma/moderation/moderation.repository';

@Injectable()
export class ModerationService {
  constructor(private _moderationRepository: ModerationRepository) {}

  listUsers(params: ListUsersParams) {
    return this._moderationRepository.listUsers(params);
  }

  private async requireUser(userId: string) {
    const state = await this._moderationRepository.getUserState(userId);
    if (!state) {
      throw new HttpException('User not found', 400);
    }
    return state;
  }

  async setVerified(actorUserId: string, userId: string, verified: boolean) {
    await this.requireUser(userId);
    const updated = await this._moderationRepository.setVerified(
      userId,
      verified
    );
    await this._moderationRepository.addLog(
      actorUserId,
      userId,
      verified ? 'VERIFY' : 'UNVERIFY'
    );
    return updated;
  }

  async setBlocked(actorUserId: string, userId: string, blocked: boolean) {
    const target = await this.requireUser(userId);

    // Anti-lockout guards: a super admin cannot be blocked, and nobody can
    // block their own account.
    if (blocked) {
      if (target.isSuperAdmin) {
        throw new HttpException('Cannot block a super admin', 400);
      }
      if (target.id === actorUserId) {
        throw new HttpException('Cannot block your own account', 400);
      }
    }

    const updated = await this._moderationRepository.setBlocked(userId, blocked);
    await this._moderationRepository.addLog(
      actorUserId,
      userId,
      blocked ? 'BLOCK' : 'UNBLOCK'
    );
    return updated;
  }

  async setAccountType(
    actorUserId: string,
    userId: string,
    accountType: string | null
  ) {
    await this.requireUser(userId);
    const updated = await this._moderationRepository.setAccountType(
      userId,
      accountType || null
    );
    await this._moderationRepository.addLog(
      actorUserId,
      userId,
      accountType ? 'SET_TYPE' : 'CLEAR_TYPE',
      accountType || undefined
    );
    return updated;
  }

  async listLog(params: {
    targetUserId?: string;
    page?: number;
    limit?: number;
  }) {
    const result = await this._moderationRepository.listLog(params);
    const ids = Array.from(
      new Set(
        result.items.flatMap((item) => [item.actorUserId, item.targetUserId])
      )
    );
    const emails = await this._moderationRepository.emailsByIds(ids);
    return {
      ...result,
      items: result.items.map((item) => ({
        ...item,
        actorEmail: emails[item.actorUserId] || null,
        targetEmail: emails[item.targetUserId] || null,
      })),
    };
  }
}
