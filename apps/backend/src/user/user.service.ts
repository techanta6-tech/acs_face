import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User, UserType, UserStatus } from '@prisma/client';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<User[]> {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async create(data: {
    fullName: string;
    email?: string;
    phoneNumber?: string;
    qrCode?: string;
    userType?: UserType;
    status?: UserStatus;
    avatarUrl?: string;
    deviceUserId?: number;
  }): Promise<User> {
    const qrCode = data.qrCode || 'QR_' + Math.random().toString(36).substring(2, 10).toUpperCase();
    return this.prisma.user.create({
      data: {
        fullName: data.fullName,
        email: data.email,
        phoneNumber: data.phoneNumber,
        qrCode,
        userType: data.userType || UserType.EMPLOYEE,
        status: data.status || UserStatus.ACTIVE,
        avatarUrl: data.avatarUrl,
        deviceUserId: data.deviceUserId,
      },
    });
  }

  async update(id: string, data: Partial<User>): Promise<User> {
    await this.findOne(id);
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async remove(id: string): Promise<User> {
    await this.findOne(id);
    return this.prisma.user.delete({
      where: { id },
    });
  }
}
