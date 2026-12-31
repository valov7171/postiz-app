import { Injectable } from '@nestjs/common';
import { PrismaRepository } from '@gitroom/nestjs-libraries/database/prisma/prisma.service';

export interface ListUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  status?: string;
}

// Only non-credential fields ever leave the repository for a user; password,
// tokens and the like are never selected.
const userSelect = {
  id: true,
  email: true,
  name: true,
  lastName: true,
  accountType: true,
  verified: true,
  blocked: true,
  isSuperAdmin: true,
  createdAt: true,
  _count: { select: { organizations: true } },
} as const;

@Injectable()
export class ModerationRepository {
  constructor(
    private _user: PrismaRepository<'user'>,
    private _log: PrismaRepository<'moderationLog'>
  ) {}

  private buildWhere(params: ListUsersParams) {
    const where: any = { deletedAt: null };
    if (params.search) {
      where.OR = [
        { email: { contains: params.search, mode: 'insensitive' } },
        { name: { contains: params.search, mode: 'insensitive' } },
      ];
    }
    if (params.type === 'ADVERTISER' || params.type === 'BLOGGER') {
      where.accountType = params.type;
    }
    if (params.status === 'blocked') {
      where.blocked = true;
    } else if (params.status === 'active') {
      where.blocked = false;
    } else if (params.status === 'verified') {
      where.verified = true;
    } else if (params.status === 'unverified') {
      where.verified = false;
    }
    return where;
  }

  async listUsers(params: ListUsersParams) {
    const page = Math.max(0, params.page || 0);
    const limit = Math.min(Math.max(1, params.limit || 20), 100);
    const skip = page * limit;
    const where = this.buildWhere(params);

    const [items, total] = await Promise.all([
      this._user.model.user.findMany({
        where,
        select: userSelect,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this._user.model.user.count({ where }),
    ]);

    return { items, total, page, limit, hasMore: skip + items.length < total };
  }

  // Current moderation state of one user, for the service's guards.
  getUserState(userId: string) {
    return this._user.model.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: {
        id: true,
        email: true,
        isSuperAdmin: true,
        verified: true,
        blocked: true,
        accountType: true,
      },
    });
  }

  setVerified(userId: string, verified: boolean) {
    return this._user.model.user.update({
      where: { id: userId },
      data: { verified },
      select: { id: true, verified: true },
    });
  }

  setBlocked(userId: string, blocked: boolean) {
    return this._user.model.user.update({
      where: { id: userId },
      data: { blocked },
      select: { id: true, blocked: true },
    });
  }

  setAccountType(userId: string, accountType: string | null) {
    return this._user.model.user.update({
      where: { id: userId },
      data: { accountType: accountType as any },
      select: { id: true, accountType: true },
    });
  }

  addLog(
    actorUserId: string,
    targetUserId: string,
    action: string,
    details?: string
  ) {
    return this._log.model.moderationLog.create({
      data: { actorUserId, targetUserId, action: action as any, details },
      select: { id: true },
    });
  }

  async listLog(params: { targetUserId?: string; page?: number; limit?: number }) {
    const page = Math.max(0, params.page || 0);
    const limit = Math.min(Math.max(1, params.limit || 20), 100);
    const skip = page * limit;
    const where: any = {};
    if (params.targetUserId) {
      where.targetUserId = params.targetUserId;
    }

    const [items, total] = await Promise.all([
      this._log.model.moderationLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this._log.model.moderationLog.count({ where }),
    ]);

    return { items, total, page, limit, hasMore: skip + items.length < total };
  }

  // Resolve id -> email for a set of user ids, to label the log entries.
  async emailsByIds(ids: string[]) {
    if (ids.length === 0) {
      return {} as Record<string, string>;
    }
    const rows = await this._user.model.user.findMany({
      where: { id: { in: ids } },
      select: { id: true, email: true },
    });
    return rows.reduce((all, row) => {
      all[row.id] = row.email;
      return all;
    }, {} as Record<string, string>);
  }
}
