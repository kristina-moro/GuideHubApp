import apiClient from '@/api/apiClient'
import type { UserInfo } from '@/types/UserInfo'

class UserApi {

  async getUser() {
    const response = await apiClient.get<UserInfo>(`/users`)
    return response.data
  }

  async setType(type: string) {
      const body = { type }
      const response = await apiClient.patch(`/users`, body)
      return response.data
    }

}

export default new UserApi()
