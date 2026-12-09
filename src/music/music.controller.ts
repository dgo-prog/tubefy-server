import { Body, Controller, Get, Param, Post, Query, Res, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { MusicService } from './music.service.js'
import { MusicCreationDto } from './dto/creation-music.dto.js'
import { FileFieldsInterceptor } from '@nestjs/platform-express'
import { createUploadOptions } from '../files/files.multer.js'
import type { Response } from 'express'
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard.js'
import { CurrentUser } from '../auth/decorators/current-user/current-user.decorator.js'

@Controller('music')
export class MusicController {
  constructor(
    private readonly musicService: MusicService
  ) {}

  @Post()
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'audio', maxCount: 1 },
        { name: 'image', maxCount: 1 },
      ],
      createUploadOptions({
        audio: 'audio',
        image: 'image'
      })
    )
  )
  @UseGuards(JwtAuthGuard)
  createMusic(
    @Body() dto: MusicCreationDto,
    @UploadedFiles()
    files: {
      audio?: Express.Multer.File[]
      image?: Express.Multer.File[]
    },
    @CurrentUser('id') userId: string
  ) {
    return this.musicService.createMusic(dto, files, userId)
  }

  @Get()
  getAllMusic() {
    return this.musicService.getAllMusic()
  }

  @Get('search')
  search(
    @Query('q') query: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10
  ) {
    return this.musicService.searchMusic(query, page, limit)
  }

  @Get('/:id/stream')
  async getMusicById(
    @Param('id') id: string,
    @Res() response: Response
  ) {
    const filePath = await this.musicService.getAudioById(id)

    response.sendFile(filePath)
  }

  @Get('/:id/stream')
  async getAlbumImageById(
    @Param('id') id: string,
    @Res() response: Response
  ) {
    const filePath = await this.musicService.getAlbumImageById(id)

    if (!filePath) {
      return response.status(404).json({ message: 'Файл не найден.' })
    }

    response.sendFile(filePath, err => {
      if (err && !response.headersSent) {
        response.status(404).json({ message: 'Файл не найден.' })
      }
    })
  }
}
