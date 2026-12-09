import { Module } from '@nestjs/common';
import { PlaylistsController } from './playlists.controller.js';
import { PlaylistsService } from './playlists.service.js';
import { SequelizeModule } from '@nestjs/sequelize'
import { Playlist } from './playlists.model.js'
import { User } from '../users/users.model.js'
import { Music } from '../music/music.model.js'
import { Video } from '../videos/videos.model.js'

@Module({
  imports: [
    SequelizeModule.forFeature([Playlist, User, Music, Video])
  ],
  controllers: [PlaylistsController],
  providers: [PlaylistsService]
})
export class PlaylistsModule {}
