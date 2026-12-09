import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common'

import { PlaylistCreationDto } from './dto/playlist-creation.dto.js'
import { PlaylistsService } from './playlists.service.js'
import { AddMusicToPlaylistDto } from './dto/add-music.dto.js'
import { CurrentUser } from '../auth/decorators/current-user/current-user.decorator.js'
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard.js'
import { AddVideoToPlaylistDto } from './dto/add-video.dto.js'

@Controller('playlists')
export class PlaylistsController {
	constructor(private readonly playlistsService: PlaylistsService) {}

	@Post()
  @UseGuards(JwtAuthGuard)
	createPlaylist(
    @Body() dto: PlaylistCreationDto,
    @CurrentUser('id') userId: string
) {
		return this.playlistsService.createPlaylist(dto, userId)
	}

  @Post('/:id/music')
  @UseGuards(JwtAuthGuard)
  addMusicToPlaylist(
    @Param('id') id: string,
    @Body() dto: AddMusicToPlaylistDto 
  ) {
    return this.playlistsService.addMusicToPlaylist(id, dto.musicId)
  }

  @Post('/:id/videos')
  @UseGuards(JwtAuthGuard)
  addVideoToPlaylist(
    @Param('id') id: string,
    @Body() dto: AddVideoToPlaylistDto
  ) {
    return this.playlistsService.addVideoToPlaylist(id, dto.videoId)
  }

	@Get()
	getAllPlaylists() {
		return this.playlistsService.getAllPlaylists()
	}

	@Get(':id')
	getPlaylistById(@Param('id') id: string) {
		return this.playlistsService.getPlaylistById(id)
	}
}
