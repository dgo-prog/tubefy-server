import { Module } from '@nestjs/common';
import { MusicController } from './music.controller.js';
import { MusicService } from './music.service.js';
import { SequelizeModule } from '@nestjs/sequelize'
import { Music } from './music.model.js'
import { FilesModule } from '../files/files.module.js'
import { User } from '../users/users.model.js'

@Module({
  imports: [
    SequelizeModule.forFeature([Music, User]),
    FilesModule
  ],
  controllers: [MusicController],
  providers: [MusicService]
})
export class MusicModule {}
