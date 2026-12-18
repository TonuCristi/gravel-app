import { BadRequestException, Injectable } from '@nestjs/common';
import bcrypt from 'bcrypt';
import { PrismaService } from '../../core/prisma/prisma.service.js';
import { CreateUserInput } from './types/create-user.input.js';
import { PrismaClientKnownRequestError } from '../../generated/prisma/internal/prismaNamespace.js';
import { UpdateUserInput } from './types/update-user.input.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  public async create(input: CreateUserInput) {
    const passwordHash = await this.hashPassword(input.password);

    try {
      const foundUser = await this.prisma.user.create({
        data: { ...input, password: passwordHash },
        omit: { password: true, refreshTokenHash: true },
      });

      return foundUser;
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new BadRequestException('Email already exists!');
      }

      throw error;
    }
  }

  public async findByEmailWithPassword(email: string) {
    return await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, password: true },
    });
  }

  public async findByEmail(email: string) {
    return await this.prisma.user.findUnique({
      where: { email },
      omit: {
        password: true,
        refreshTokenHash: true,
        resetPasswordTokenHash: true,
        resetPasswordTokenExpiresAt: true,
      },
    });
  }

  public async findById(id: number) {
    return await this.prisma.user.findUnique({
      where: { id },
      omit: {
        password: true,
        refreshTokenHash: true,
        resetPasswordTokenHash: true,
        resetPasswordTokenExpiresAt: true,
      },
    });
  }

  public async updateRefreshTokenHash(
    userId: number,
    oldRefreshTokenHash: string,
    newRefreshTokenHash: string,
  ) {
    try {
      const foundUserData = await this.prisma.user.update({
        where: { id: userId, refreshTokenHash: oldRefreshTokenHash },
        data: { refreshTokenHash: newRefreshTokenHash },
        select: {
          refreshTokenHash: true,
        },
      });

      return foundUserData.refreshTokenHash;
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return null;
      }

      throw error;
    }
  }

  public async resetPasswordByToken(
    resetPasswordTokenHash: string,
    passwordHash: string,
  ) {
    try {
      const updatedUser = await this.prisma.user.update({
        data: {
          password: passwordHash,
          refreshTokenHash: null,
          resetPasswordTokenHash: null,
          resetPasswordTokenExpiresAt: null,
        },
        where: {
          resetPasswordTokenHash,
          resetPasswordTokenExpiresAt: { gt: new Date() },
        },
        select: {
          id: true,
        },
      });

      return updatedUser;
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return null;
      }

      throw error;
    }
  }

  public async update(userId: number, input: UpdateUserInput) {
    try {
      const updatedUser = await this.prisma.user.update({
        data: input,
        where: {
          id: userId,
        },
        omit: {
          password: true,
          refreshTokenHash: true,
          resetPasswordTokenHash: true,
          resetPasswordTokenExpiresAt: true,
        },
      });

      return updatedUser;
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return null;
      }

      throw error;
    }
  }

  public async hashPassword(password: string) {
    return await bcrypt.hash(password, 10);
  }
}
