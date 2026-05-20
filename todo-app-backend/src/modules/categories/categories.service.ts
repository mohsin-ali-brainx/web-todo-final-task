import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Category } from '@prisma/client';
import { DEFAULT_CATEGORIES, ERROR_MESSAGES } from '../../common/constants';
import { PrismaService } from '../../config/prisma/prisma.service';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from './dto/create-category.dto';
import { CategoryResponseDto } from './dto/category-response.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async ensureDefaultCategories(userId: string): Promise<void> {
    const count = await this.prisma.category.count({ where: { userId } });
    if (count > 0) {
      return;
    }

    await this.prisma.category.createMany({
      data: DEFAULT_CATEGORIES.map((category) => ({
        name: category.name,
        color: category.color,
        userId,
      })),
    });
  }

  async findAll(userId: string): Promise<CategoryResponseDto[]> {
    await this.ensureDefaultCategories(userId);
    return this.prisma.category.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(
    userId: string,
    dto: CreateCategoryDto,
  ): Promise<CategoryResponseDto> {
    return this.prisma.category.create({
      data: {
        name: dto.name.trim(),
        color: dto.color,
        userId,
      },
    });
  }

  async update(
    userId: string,
    categoryId: string,
    dto: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    const category = await this.findOwnedCategory(userId, categoryId);

    return this.prisma.category.update({
      where: { id: category.id },
      data: {
        name: dto.name.trim(),
        color: dto.color,
      },
    });
  }

  async delete(
    userId: string,
    categoryId: string,
  ): Promise<CategoryResponseDto> {
    const category = await this.findOwnedCategory(userId, categoryId);

    await this.prisma.$transaction([
      this.prisma.todo.updateMany({
        where: { categoryId: category.id },
        data: { categoryId: null },
      }),
      this.prisma.category.delete({
        where: { id: category.id },
      }),
    ]);

    return category;
  }

  private async findOwnedCategory(
    userId: string,
    categoryId: string,
  ): Promise<Category> {
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      throw new NotFoundException(ERROR_MESSAGES.CATEGORY_NOT_FOUND);
    }

    if (category.userId !== userId) {
      throw new ForbiddenException(ERROR_MESSAGES.CATEGORY_ACCESS_DENIED);
    }

    return category;
  }
}
