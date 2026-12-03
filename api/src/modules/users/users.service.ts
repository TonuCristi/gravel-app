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
    const passwordHash = await bcrypt.hash(input.password, 10);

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

  public async findByEmail(email: string) {
    return await this.prisma.user.findUnique({ where: { email } });
  }

  public async findById(id: number) {
    return await this.prisma.user.findUnique({
      where: { id },
      omit: { password: true, refreshTokenHash: true },
    });
  }

  public async findRefreshTokenHash(userId: number) {
    const foundUserData = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        refreshTokenHash: true,
      },
    });

    return foundUserData?.refreshTokenHash ?? null;
  }

  public async update(userId: number, input: UpdateUserInput) {
    try {
      const updatedUser = await this.prisma.user.update({
        data: {
          ...input,
        },
        where: {
          id: userId,
        },
        omit: { password: true, refreshTokenHash: true },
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
}
