import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({ example: 'Looking good, will review tomorrow.' })
  @IsString()
  @MinLength(1)
  body: string;
}
