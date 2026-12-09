import { IsUUID } from 'class-validator'

export class AddVideoToPlaylistDto {
  @IsUUID()
  declare readonly videoId: string
}