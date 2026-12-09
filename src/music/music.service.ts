import { HttpException, HttpStatus, Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/sequelize'
import { FilesService } from '../files/files.service.js'
import { MusicCreationDto } from './dto/creation-music.dto.js'
import { Music } from './music.model.js'
import { User } from '../users/users.model.js'
import { Op } from 'sequelize'

@Injectable()
export class MusicService {
	constructor(
		@InjectModel(Music) private readonly musicRepository: typeof Music,
    @InjectModel(User) private readonly userRepository: typeof User,
		private readonly filesService: FilesService
	) {}

	async createMusic(
		dto: MusicCreationDto,
		files: {
			audio?: Express.Multer.File[]
			image?: Express.Multer.File[]
		},
    userId: string
	) {
		const audioFile = files.audio?.[0]
		const imageFile = files.image?.[0]

    const user = await this.userRepository.findByPk(userId)

    if (!user) {
      await Promise.all([
        this.filesService.removeFile(audioFile?.path),
        this.filesService.removeFile(imageFile?.path)
      ])
      
      throw new HttpException('Пользователя с таким id не существует.', HttpStatus.NOT_FOUND)
    }

		if (!audioFile) {
			await this.filesService.removeFile(imageFile?.path)

			throw new HttpException('Нужен аудио файл.', HttpStatus.BAD_REQUEST)
		}

		try {
			const audio = await this.musicRepository.create({
				name: dto.name,
				description: dto.description,
				audio: audioFile.path,
				albumImage: imageFile?.path ?? null,
				album: dto.album,
        userId: user.id
			})

			return audio
		} catch (error) {
			await Promise.all([
				this.filesService.removeFile(audioFile.path),
				this.filesService.removeFile(imageFile?.path)
			])

			throw error
		}
	}

	async getAllMusic() {
		const audio = await this.musicRepository.findAll({
      include: [
        {
          all: true
        }
      ]
    })
		return audio
	}

	async getAudioById(id: string): Promise<string> {
		const audio = await this.musicRepository.findByPk(id)

		if (!audio) {
			throw new HttpException('Аудио не найдено', HttpStatus.NOT_FOUND)
		}

		return audio.audio
	}

  async getAlbumImageById(id: string): Promise<string | null> {
    const audio = await this.musicRepository.findByPk(id)

    if (!audio) {
      throw new HttpException('Альбомное изображение не найдено', HttpStatus.NOT_FOUND)
    }

    return audio.albumImage
  }

  async searchMusic(query: string, page: number, limit: number) {
    const safeLimit = Math.min(limit, 50)
    const safePage = Math.max(page, 1)

    const offset = (safePage - 1) * safeLimit

    const search = query.trim().replace(/[\\%_]/g, '\\$&')

    const where = search ? {
      [Op.or]: [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ]
    } : {}

    const { rows, count } = await this.musicRepository.findAndCountAll({
      where, 
      limit: safeLimit,
      offset,
      order: [['createdAt', 'DESC']]
    })

    return {
      items: rows,
      total: count,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.ceil(count / safeLimit)
    }
  }
}
