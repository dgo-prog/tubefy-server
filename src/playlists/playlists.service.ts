import { HttpException, HttpStatus, Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/sequelize'
import { PlaylistCreationDto } from './dto/playlist-creation.dto.js'
import { Playlist } from './playlists.model.js'
import { User } from '../users/users.model.js'
import { Music } from '../music/music.model.js'
import { Video } from '../videos/videos.model.js'

@Injectable()
export class PlaylistsService {
	constructor(
		@InjectModel(Playlist) private readonly playlistRepository: typeof Playlist,
    @InjectModel(User) private readonly userRepository: typeof User,
    @InjectModel(Music) private readonly musicRepository: typeof Music,
    @InjectModel(Video) private readonly videoRepository: typeof Video
	) {}

	async createPlaylist(dto: PlaylistCreationDto, userId: string) {
    const checkPlaylist = await this.playlistRepository.findOne({
      where: {
        name: dto.name,
        userId: userId
      }
    })

    if (checkPlaylist) {
      throw new Error(`Плейлист с именем ${dto.name} уже существует`)
    }

    const user = await this.userRepository.findByPk(userId)

    if (!user) {
      throw new Error(`Пользователя с id ${userId} не существует`)
    }

		const playlist = await this.playlistRepository.create({
      name: dto.name,
      userId: user.id
    })
		return playlist
	}

  async addMusicToPlaylist(playlistId: string, musicId: string) {
    const playlist = await this.playlistRepository.findByPk(playlistId)

    if (!playlist) {
      throw new HttpException(`Плейлиста с id ${playlistId} не существует`, HttpStatus.NOT_FOUND)
    }

    const music = await this.musicRepository.findByPk(musicId)

    if (!music) {
      throw new HttpException(`Музыки с id ${musicId} не существует`, HttpStatus.NOT_FOUND)
    }

    await playlist.$add('music', music)
    return this.getPlaylistById(playlistId)
  }

  async addVideoToPlaylist(playlistId: string, videoId: string) {
    const playlist = await this.playlistRepository.findByPk(playlistId)

    if (!playlist) {
      throw new HttpException(`Плейлиста с id ${playlistId} не существует`, HttpStatus.NOT_FOUND)
    }

    const video = await this.videoRepository.findByPk(videoId)

    if (!video) {
      throw new HttpException(`Видео с id ${videoId} не существует`, HttpStatus.NOT_FOUND)
    }

    await playlist.$add('videos', video)
    return this.getPlaylistById(playlistId)
  }

	async getAllPlaylists() {
		return this.playlistRepository.findAll({
      include: [
        {
          all: true
        }
      ]
    })
	}

	async getPlaylistById(id: string) {
		const playlist = await this.playlistRepository.findByPk(id, {
      include: [
        {
          all: true
        }
      ]
    })

		if (!playlist) {
			throw new Error(`Плейлиста с id ${id} не существует`)
		}

		return playlist
	}
}
