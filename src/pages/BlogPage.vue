<template>
    <v-container v-if="blog" fluid>
       <v-card class="blog-card pa-5 rounded-xl text-text_color" variant="flat" color="tertiary">
           <div style="margin-bottom: 1rem;"
                     :class="{ 'clickable-post-content': blog.authorId === currentUserInfo?.id }"
                     @click="blog.authorId === currentUserInfo?.id && onShowBlogDialog()">
               <h1 class="d-flex align-center blog-title" :class="{ 'editable-title': blog.authorId === currentUserInfo?.id }">
                 {{ blog.title }}
               </h1>
             <h2 style="font-weight: normal; width: 80%;">{{ blog.content }}</h2>
           </div>

           <div class="blog-author">
             <GuideAvatar class="avatar" :id="blog.authorId" size="4rem" :image="blog.authorAvatar" />
             <p class="author-name">{{ blog.authorName }}</p>
             <p class="date" style="margin-top: 0.3rem;">{{ blog.createdAt }}</p>
           </div>
       </v-card>

       <div class="d-flex justify-end" style="margin-top:3%; gap: 1%;">
          <BlogDialog
              v-model="showBlogDialog"
              :initial="blog"
              @blog-updated="onBlogUpdated"
          />

          <v-btn v-if="blog.authorId == currentUserInfo?.id && posts?.length == 0"
              class="add-post-button text-none rounded-lg"
              height="3rem"
              style="width: fit-content;"
              color="primary"
              variant="flat"
              @click="deleteBlog()"
             >
               Delete
          </v-btn>

          <v-btn v-if="isAuthenticated"
              class="add-post-button text-none rounded-lg"
              height="3rem"
              style="width: fit-content;"
              color="primary"
              variant="flat"
              @click="openAddPostDialog()"
            >
              Add post
          </v-btn>

          <PostDialog
              v-model="showPostDialog"
              :blog-id="blogId"
              :initial-post="selectedPost"
              @post-created="onPostCreated"
              @post-updated="onPostUpdated"
              @post-deleted="onPostDeleted"
          />
       </div>

       <div class="post-list">
         <PostCard
           v-for="post in posts"
           :key="post.id"
           :post="post"
           class="post-card"
           @show-carousel="handleShowCarouselAction"
           @edit-post="openEditPostDialog"
         />
       </div>

       <FullscreenCarousel v-if="currentPictures != null && currentPictures.length > 0"
          :images="currentPictures.map(pic => pic.data)"
          v-model:show-full-screen="showCarousel"
          v-model:current-index="currentPictureIndex"
          :raw="true"/>
    </v-container>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import { useAuth } from '@/composables/useAuth'
import router from '@/router'
import { useRouter } from 'vue-router';
import blogApi from '@/api/blogApi'
import PostDialog from '@/components/PostDialog.vue';
import type { Blog } from '@/types/Blog'
import type { Post } from '@/types/Post'
import type { Picture } from '@/types/Picture'
import { toast } from 'vue-sonner'


export default defineComponent({
  name: 'BlogPage',
  components: { PostDialog },
  setup() {
   const { isAuthenticated, currentUserInfo, checkAuth } = useAuth()

    const showBlogDialog = ref(false);
    const showPostDialog = ref(false);
    const showCarousel = ref(false)
    const currentPictures = ref<Picture[] | null | undefined>(null)
    const currentPictureIndex = ref(0)
    const picturesMap = ref<Map<number, Picture[]>>(new Map()) // postId to pictures

    const blogId = (router.currentRoute.value.params as any).id
    const blog = ref<Blog | null>(null)
    const posts = ref<Array<Post> | null>(null)
    const selectedPost = ref<Post | null>(null)

    const fetchBlog = async () => {
      try {
        blog.value = await blogApi.getBlog(blogId)
        posts.value = await blogApi.getPosts(blogId)
      } catch (err) {
         toast.error('Failed to find blog ' + blogId)
      }
    };

    const onShowBlogDialog = () => {
       showBlogDialog.value = true
    }

    const onBlogUpdated = async (updatedBlog: Blog) => {
        toast.message('Blog updated')
        try {
            blog.value = updatedBlog
            await router.replace({ name: '/BlogPage', params: { id: updatedBlog.id } });
          } catch (err) {
             console.error('Failed to fetch blog', err)
           }
         showBlogDialog.value = false
    };

    const openAddPostDialog = () => {
      selectedPost.value = null
      showPostDialog.value = true
    }

    const openEditPostDialog = (post: Post) => {
       selectedPost.value = { ...post }
       showPostDialog.value = true
     }

    const onPostCreated = async (newPostId: number) => {
        toast.message('Post created')
        try {
            const newPost = await blogApi.getPost(newPostId)
            posts.value = [ newPost, ...(posts.value ?? []) ]
          } catch (err) {
            console.error('Failed to fetch new post', err)
          }
        showPostDialog.value = false
    };

    const onPostUpdated = async (postId: number) => {
      if (posts?.value == null || posts?.value == undefined) return
      toast.success('Post updated')
      const idx = posts.value.findIndex(p => p.id === postId)
      const updatedPost = await blogApi.getPost(postId)
      if (idx !== -1) posts.value.splice(idx, 1, updatedPost)
      showPostDialog.value = false
      selectedPost.value = null
    }

    const onPostDeleted = async (postId: number) => {
       if (!posts?.value) return
       posts.value = posts.value.filter(p => p.id !== postId)
    }

    onMounted( async () => {
      await checkAuth()
      fetchBlog()
    })

    const handleShowCarouselAction = async (postId: number, pictureIdx: number) => {
        currentPictures.value = picturesMap.value.get(postId)
        if (currentPictures.value == null) {
           const pictures = await blogApi.getPostPictures(postId)
           picturesMap.value.set(postId, pictures)
           currentPictures.value = pictures ? pictures : []
        }

        currentPictureIndex.value = pictureIdx
        showCarousel.value = true
    }

    const deleteBlog = async () => {
        if (!blog?.value?.id) return
        const result = await blogApi.deleteBlog(blog?.value?.id)
        toast.success('Blog deleted')
        router.back()
    }

    return {
      currentUserInfo, isAuthenticated,
      blogId,
      blog,
      posts,
      deleteBlog,
      showBlogDialog,
      openAddPostDialog,
      openEditPostDialog,
      selectedPost,
      showPostDialog,
      onPostDeleted,
      handleShowCarouselAction,
      showCarousel,
      currentPictures,
      currentPictureIndex,
      onBlogUpdated,
      onPostCreated,
      onPostUpdated,
      onShowBlogDialog,
    }
  }
});
</script>


<style scoped lang="scss">
@use '@/styles/settings';

.blog-card {
  position: relative;
  flex: 1 1 45%;
  max-width: 100%;
  min-width: 300px;
  min-height: 150px;
  box-sizing: border-box;
  padding: 2rem;
  justify-content: space-between;
}

.blog-author {
  position: absolute;
  right: 1rem;
  bottom: 1rem;
  text-align: right;

  .avatar {
    margin-top: 0.5rem;
  }

  .author-name {
      font-size: 0.85rem;
      font-weight: 500;
      color: #333;
      margin: 0;
    }

  .date {
    font-size: 0.75rem;
    color: gray;
  }
}

.editable-title {
  cursor: pointer;
  transition: color 0.3s, transform 0.2s;
}

.editable-title:hover {
  color: #1976d2; /* например, синий акцент */
  transform: translateY(-1px);
  text-decoration: underline;
}

</style>
