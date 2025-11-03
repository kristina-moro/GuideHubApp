<template>
    <div v-if="loading" class="d-flex justify-center my-10">
      <v-progress-circular indeterminate />
   </div>

    <v-container v-if="!loading" fluid>
        <div class="blog-list">
          <BlogCard class="blog-card"
            v-for="blog in blogs"
            :key="blog.id"
            :blog="blog"
            @show-carousel="handleShowCarouselAction"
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
import blogApi from '@/api/blogApi'
import type { Blog } from '@/types/Blog'
import type { Picture } from '@/types/Picture'


export default defineComponent({
  name: 'BlogsPage',
  components: {
  },
  setup() {
    const blogs = ref<Array<Blog> | null>(null)
    const loading = ref(true);
    const showCarousel = ref(false)
    const currentPictureIndex = ref(0)
    const picturesMap = ref<Map<string, Picture[]>>(new Map()) // blogId to pictures
    const currentPictures = ref<Picture[] | null | undefined>(null)

    const fetchBlogs = async () => {
      try {
        blogs.value = await blogApi.getBlogs()
      } finally {
        loading.value = false
      }
    };

    onMounted(() => {
      fetchBlogs()
    })

    const handleShowCarouselAction = async (blogId: string, pictureIdx: number) => {
        currentPictures.value = picturesMap.value.get(blogId)
        if (currentPictures.value == null) {
           const pictures = await blogApi.getBlogPictures(blogId)
           picturesMap.value.set(blogId, pictures)
           currentPictures.value = pictures ? pictures : []
        }

        currentPictureIndex.value = pictureIdx
        showCarousel.value = true
    }

    return {
      blogs,
      loading,
      showCarousel,
      currentPictures,
      currentPictureIndex,
      handleShowCarouselAction,
    }
  }
});
</script>



<style scoped lang="scss">
@use '@/styles/settings';

.blog-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
}

.blog-card {
  flex: 1 90%;
  min-width: 600px;
  box-sizing: border-box;
}

@media (max-width: 768px) {
  .blog-card {
    flex: 1 100%;
    max-width: 100%;
  }
}

</style>
