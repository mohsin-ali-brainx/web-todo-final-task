import { ApiProperty } from '@nestjs/swagger';

export class TodoStatsDto {
  @ApiProperty()
  total: number;

  @ApiProperty()
  completed: number;

  @ApiProperty()
  pending: number;

  @ApiProperty()
  highPriority: number;
}
