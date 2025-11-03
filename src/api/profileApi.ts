import apiClient from '@/api/apiClient';
import type { GuideProfile } from '@/types/GuideProfile'
import type { HikerProfile } from '@/types/HikerProfile'
import type { AxiosResponse } from 'axios'

class ProfileApi {
  async getGuideProfile(): Promise<GuideProfile> {
    const response = await apiClient.get<GuideProfile>(`/guides/profile`)
    return response.data
  }

  async patchGuideProfile(patchData: Partial<Record<keyof GuideProfile, string | number | boolean | null | undefined>>): Promise<GuideProfile> {
    const response = await apiClient.patch(`/guides/profile`, patchData)
    if (response.status !== 200) {
          throw new Error('Error while patching guide profile');
    }
    return response.data
  }

  async getHikerProfile(): Promise<HikerProfile> {
    const response = await apiClient.get<HikerProfile>(`/hikers/profile`)
    return response.data
  }

  async patchHikerProfile(patchData: Partial<Record<keyof HikerProfile, string | number | null | undefined>>): Promise<HikerProfile> {
    const response = await apiClient.patch(`/hikers`, patchData)
    if (response.status !== 200) {
      throw new Error('Error while patching hiker profile');
    }
    return response.data
  }

  async uploadAvatar(file: File, type: string): Promise<void> {
    if (!file.type.match(/^image\/(jpe?g|png)$/)) {
        throw new Error('Only JPG, JPEG and PNG images are supported');
      }

    const config = {
      headers: {
        'Content-Type': 'image/jpg'
      },
    };

    const response = await apiClient.patch(
      type.toUpperCase() == "GUIDE" ? '/guides/avatar' : '/hikers/avatar',
      file,
      config
    );
  }

  async isNicknameAvailable(nickname: string): Promise<boolean> {
      const response = await apiClient.post('/guides/profile/getIsNicknameAvailable', { nickname })
      if (response.status === 200) {
        return response.data
      }
      throw new Error('Something went wrong')
    }
}

export default new ProfileApi()

