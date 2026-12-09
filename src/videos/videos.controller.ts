import {
	Body,
	Controller,
	Get,
	NotFoundException,
	Param,
	Post,
	Query,
	Res,
	UploadedFiles,
	UseGuards,
	UseInterceptors
} from '@nestjs/common'

import { FileFieldsInterceptor } from '@nestjs/platform-express'

import { VideoCreationDto } from './dto/video-creation.dto.js'
import { VideosService } from './videos.service.js'

import { createUploadOptions } from '../files/files.multer.js'

import type { Response } from 'express'
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard.js'
import { CurrentUser } from '../auth/decorators/current-user/current-user.decorator.js'

@Controller('videos')
export class VideosController {
	constructor(private readonly videosService: VideosService) {}

	@Post()
	@UseInterceptors(
		FileFieldsInterceptor(
			[
				{ name: 'video', maxCount: 1 },
				{ name: 'image', maxCount: 1 }
			],
			createUploadOptions({
				video: 'video',
				image: 'image'
			})
		)
	)
	@UseGuards(JwtAuthGuard)
	createVideo(
		@Body() dto: VideoCreationDto,
		@UploadedFiles()
		files: {
			video?: Express.Multer.File[]
			image?: Express.Multer.File[]
		},
		@CurrentUser('id') userId: string
	) {
		return this.videosService.createVideo(dto, files, userId)
	}

	@Get()
	getAllVideos() {
		return this.videosService.getAllVideos()
	}

  @Get('search')
  search(
    @Query('q') query: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10
  ) {
    return this.videosService.searchVideos(query, page, limit)
  }

	@Get(':id/stream')
	async streamVideo(@Param('id') id: string, @Res() response: Response) {
		const filePath = await this.videosService.getVideoPath(id)

		response.sendFile(filePath, err => {
      if (err && !response.headersSent) {
        response.status(404).json({ message: 'Файл не найден.' })
      }
    })
	}

	@Get(':id/preview')
	async previewVideo(@Param('id') id: string, @Res() response: Response) {
		const previewPath = await this.videosService.getPreviewPath(id)

		if (!previewPath) {
			throw new NotFoundException('Превью не было найдено.')
		}

		response.sendFile(previewPath, err => {
			if (err && !response.headersSent) {
				response.status(404).json({ message: 'Файл не найден.' })
			}
		})
	}
}
