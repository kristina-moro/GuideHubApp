import { apiClient, uploadClient } from '@/api/apiClient'
import type { Region } from '@/types/Region'
import type { RawRoute } from '@/types/RawRoute'
import type { Location } from '@/types/Location'
import type { AxiosResponse } from 'axios'

class MapApi {

  async getRegions(): Promise<Array<Region>> {
      const response = await apiClient.get<Array<Region>>(`/dictionary/regions?countryId=1`)
      return response.data
    }

  async getRawRoutes(regionId: number): Promise<Array<RawRoute>> {
      const response = await apiClient.get<Array<RawRoute>>(`/map/routes-raw?regionId=${regionId}`)
      return response.data
    }

  async addRawRoute(regionId: number, file: File): Promise<RawRoute> {
      const fd = new FormData()
      fd.append('file', file, file.name)

      const response = await uploadClient.post(
        `/map/routes-raw?regionId=${regionId}`,
        fd
      );
      return response.data
  }

  async deleteRawRoute(id: number) {
      const response = await apiClient.delete(`/map/routes-raw/${id}`)
  }

  async getLocationsByRegionId(regionId: number): Promise<Array<Location>> {
      const response = await apiClient.get<Array<Location>>(`/map/locations?regionId=${regionId}`)
      return response.data
    }

  async getLocationsByMapId(mapId: number): Promise<Array<Location>> {
      const response = await apiClient.get<Array<Location>>(`/map/routes-raw/${mapId}/locations`)
      return response.data
    }
  /* *************************************************** */

  async addLocation(params: { regionId: number; name: string; description: string; latitude: number; longitude: number; altitude: number }): Promise<Location> {
    const response = await apiClient.post('/map/locations', params)
    if (response.status === 201) {
      return response.data
    }
    throw new Error('Location creation failed')
  }

  async updateLocation(id: number, putData: Partial<Record<keyof Location, string | number | boolean | null | undefined>>): Promise<Location> {
    //if (Object.keys(patchData).length === 0) { return await this.getBlog(id) }
    const response = await apiClient.put(`/map/locations/${id}`, putData)
    return response.data
  }

  async deleteLocation(id: number) {
    const response = await apiClient.delete(`/map/locations/${id}`)
    return response.data
  }


  /*
  async addPicture(postId: number, file: File): Promise<number> {
    if (!file.type.match(/^image\/(jpe?g|png)$/)) {
        throw new Error('Only JPG, JPEG and PNG images are supported');
      }

    const config = {
      headers: {
        'Content-Type': 'image/jpg'
      },
    };

    const response = await uploadClient.post(`/posts/${postId}/pictures`, file, config);
    return response.data
  }

  async deletePicture(postId: number, pictureId: number): Promise<void> {
    const response = await apiClient.delete(`/posts/${postId}/pictures/${pictureId}`)
    return
  }*/

}

export default new MapApi()

