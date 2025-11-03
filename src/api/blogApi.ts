import { apiClient, uploadClient } from '@/api/apiClient'
import type { Blog } from '@/types/Blog'
import type { AddBlogRequest } from '@/types/AddBlogRequest'
import type { Post } from '@/types/Post'
import type { Picture } from '@/types/Picture'
import type { AxiosResponse } from 'axios'

class BlogApi {

  async getTopBlogs(limit: number): Promise<Array<Blog>> {
    const response = await apiClient.get<Array<Blog>>(`/blogs`, {
      params: { sort: 'top', limit },
    })
    return response.data
  }

  async getBlog(id: string): Promise<Blog> {
    const response = await apiClient.get<Blog>(`/blogs/${id}`)
    return response.data
  }

  async getBlogs(): Promise<Array<Blog>> {
    const response = await apiClient.get<Array<Blog>>('/blogs')
    return response.data
  }

  async getGuideBlogs(guideId: string): Promise<Array<Blog>> {
      const response = await apiClient.get<Array<Blog>>(`/blogs?guide=${guideId}`)
      return response.data
    }

  async getCurrentUserBlogs(): Promise<Array<Blog>> {
      const response = await apiClient.get<Array<Blog>>('/guides/blogs')
      return response.data
  }

  async getBlogPictures(blogId: string): Promise<Array<Picture>> {
        const response = await apiClient.get<Array<Picture>>(`/blogs/${blogId}/pictures`)
        return response.data
    }

  async getPostPictures(postId: number): Promise<Array<Picture>> {
      const response = await apiClient.get<Array<Picture>>(`/posts/${postId}/pictures`)
      return response.data
  }

  /* *************************************************** */

  async addBlog(params: { title: string; content?: string, groupId?: number, regionId?: number }): Promise<Blog> {
    const response = await apiClient.post('/blogs', params)
    if (response.status === 201) {
      return response.data
    }
    throw new Error('Blog creation failed')
  }

  async patchBlog(id: string, patchData: Partial<Record<keyof Blog, string | number | boolean | null | undefined>>): Promise<Blog> {
    if (Object.keys(patchData).length === 0) { return await this.getBlog(id) }
    const response = await apiClient.patch(`/blogs/${id}`, patchData)
    return response.data
  }

  async deleteBlog(id: string) {
    const response = await apiClient.delete(`/blogs/${id}`)
    return response.data
  }

  /* *************************************************** */

  async getPosts(blogId: string): Promise<Array<Post>> {
    const response = await apiClient.get<Array<Post>>(`/blogs/${blogId}/posts`)
    return response.data
  }

  async getPost(id: number): Promise<Post> {
      const response = await apiClient.get<Post>(`/posts/${id}`)
      return response.data
  }

  async addPost(blogId: string, title: string, content?: string): Promise<number> {
    const body = { title, content }
    const response = await apiClient.post(`/blogs/${blogId}/posts`, body)
    if (response.status === 201) {
      return response.data
    }
    throw new Error('Post creation failed')
  }

  async patchPost(id: number, patchData: Partial<Record<keyof Post, string | number | boolean | null | undefined>>): Promise<void> {
    if (Object.keys(patchData).length === 0) return
    const response = await apiClient.patch(`/posts/${id}`, patchData)
    if (response.status === 204) {
      // success
    }
  }

  async deletePost(id: number) {
    const response = await apiClient.delete(`/posts/${id}`)
    return response.data
  }

  /* *************************************************** */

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

//   async addPicture(postId: number, file: File): Promise<number> {
//     if (!file.type.match(/^image\/(jpe?g|png)$/)) {
//       throw new Error('Only JPG, JPEG and PNG images are supported');
//     }
//     const formData = new FormData();
//     formData.append('file', file);
//
//     const response = await apiClient.post(
//       `/posts/${postId}/pictures`,
//       formData,
//       { headers: { 'Content-Type': 'multipart/form-data' } }
//     );
//
//     if (response.status !== 201) {
//       throw new Error('Picture upload failed');
//     }
//     return response.data;
//   }

  async deletePicture(postId: number, pictureId: number): Promise<void> {
    const response = await apiClient.delete(`/posts/${postId}/pictures/${pictureId}`)
    return
  }

}

export default new BlogApi()

