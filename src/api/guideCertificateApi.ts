import apiClient from '@/api/apiClient';
import type { Certificate } from '@/types/Certificate'
import type { AddCertificateResponse } from '@/types/AddCertificateResponse'
import type { GetCertificateResponse } from '@/types/GetCertificateResponse'
import type { AxiosResponse } from 'axios'

class GuideCertificateApi {
  async getGuideCertificates() {
    const response = await apiClient.get<Certificate>(`/guides/certificates`)
    return response.data
  }

  async getGuideCertificate(certificateId: number) {
      const response = await apiClient.get<Certificate>(`/guides/certificates/${certificateId}`)
      return response.data
    }

  async addGuideCertificate(data: Partial<Record<keyof Certificate, string | number | boolean | null | undefined>>): Promise<void> {
      if (Object.keys(data).length === 0) return
      const response = await apiClient.post(`/guides/certificates`, data)
      if (response.status === 201) {
        // created
      }
    }

  async patchGuideCertificate(certificateId: number, patchData: Partial<Record<keyof Certificate, string | number | boolean | null | undefined>>): Promise<void> {
    if (Object.keys(patchData).length === 0) return
    const response = await apiClient.patch(`/guides/certificates/${certificateId}`, patchData)
    if (response.status === 204) {
      // success
    }
  }

  async deleteGuideCertificate(certificateId: number): Promise<void> {
      const response = await apiClient.delete(`/guides/certificates/${certificateId}`)
    }
}

export default new GuideCertificateApi()

