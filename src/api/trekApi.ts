import type { IPaginated } from '@/types/IPaginated'
import apiClient from '@/api/apiClient'
import type { Trek } from '@/types/Trek'
import type { GuideProfile } from '@/types/GuideProfile'
import type { TrekResponse } from '@/types/TrekResponse'
import type { GuideReviewResponse } from '@/types/GuideReviewResponse'
import type { ReviewPhoto } from '@/types/ReviewPhoto'
import type { GetCertificateResponse } from '@/types/GetCertificateResponse'
import type { CalendarEvent } from '@/types/CalendarEvent'
import type { UserInfo } from '@/types/UserInfo'


class TrekApi {
  async getTopTreks(): Promise<Array<Trek>> {
    const response = await apiClient.get<Array<Trek>>(`/treks/top`)
    return response.data
  }

  async getTreks() {
    const response = await apiClient.get<IPaginated<Trek>>(`/treks`)
    return response.data
  }

  async getTrek(trekId: number) {
    const response = await apiClient.get<Trek>(`/treks/${trekId}`)
    return response.data
  }

  async getGuideTreks(guideId: string) {
    const response = await apiClient.get<TrekResponse>(`/guides/${guideId}/treks`)
    return response.data
  }

  async addTrekInFavourites(id: string, note?: string) {
    const body = { id, note }
    const response = await apiClient.post(`/hikers/favourites/trek`, body)
    return response.data
  }

  async deleteTrekFromFavourites(id: string, note?: string) {
    const response = await apiClient.delete(`/hikers/favourites/trek`, { data: { id, note } })
    return response.data
  }

}

export default new TrekApi()
