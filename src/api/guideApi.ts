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


class GuideApi {
  async getTopGuides(): Promise<Array<GuideProfile>> {
    const response = await apiClient.get<Array<GuideProfile>>(`/guides/top`)
    return response.data
  }

  async getGuides(): Promise<Array<GuideProfile>> {
    const response = await apiClient.get<Array<GuideProfile>>('/guides')
    return response.data
  }

  async getGuide(guideId: string) {
    const response = await apiClient.get<GuideProfile>(`/guides/${guideId}`)
    return response.data
  }

  async getGuideTreks(guideId: string) {
    const response = await apiClient.get<TrekResponse>(`/guides/${guideId}/treks`)
    return response.data
  }

  async getGuideReviews(guideId: string) {
    const response = await apiClient.get<GuideReviewResponse>(`/guides/${guideId}/reviews`)
    return response.data
  }

  async getGuideReviewPhotos(reviewId: number) {
    const response = await apiClient.get<Array<ReviewPhoto>>(`/guide-reviews/${reviewId}/photos`)
    return response.data
  }

  async getGuideCertificates(guideId: string) {
    const response = await apiClient.get<GetCertificateResponse>(`/guides/${guideId}/certificates`)
    return response.data
  }

  async getGuideCalendar(guideId: string) {
    const response = await apiClient.get<Array<CalendarEvent>>(`/guides/${guideId}/calendar`)
    return response.data
  }

  async getGuideImageIds(guideId: string) {
    const response = await apiClient.get<Array<string>>(`/guides/${guideId}/images-ids`)
    return response.data
  }

  async deleteTrekFromFavourites(id: string, note?: string) {
    const response = await apiClient.delete(`/hikers/favourites/trek`, { data: { id, note } })
    return response.data
  }

  async addGuideInFavourites(id: string, note?: string) {
    const body = { id, note }
    const response = await apiClient.post(`/hikers/favourites/guide`, body)
    return response.data
  }

  async deleteGuideFromFavourites(id: string, note?: string) {
    const response = await apiClient.delete(`/hikers/favourites/guide`, { data: { id, note } })
    return response.data
  }

}

export default new GuideApi()
