import { IsUUID } from 'class-validator'

export class AddMusicToPlaylistDto {
  @IsUUID()
  declare readonly musicId: string
}