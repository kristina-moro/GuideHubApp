<template>
  <div v-if="loading" class="d-flex justify-center my-10">
    <v-progress-circular indeterminate />
  </div>

  <v-container v-if="!loading" fluid>
    <div v-if="!blogs || blogs.length === 0" style="text-align: center;  color: $gray-600; margin: 3rem 0;">
      <h3>It looks like the guide hasn’t published anything yet</h3>
      <p>But they’ll soon share their routes and insider tips</p>
      <p>Don’t miss out on new stories—check back here again soon!</p>
    </div>

    <div class="blog-list">
      <BlogCard
        v-for="blog in blogs"
        :key="blog.id"
        :blog="blog"
        class="blog-card"
      />
    </div>
  </v-container>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue';
import BlogDialog from '@/components/BlogDialog.vue';
import BlogCard from '@/components/BlogCard.vue';
import blogApi from '@/api/blogApi';
import type { Blog } from '@/types/Blog';
import router from '@/router'

export default defineComponent({
  name: 'GuideBlogPage',
  components: { BlogDialog, BlogCard },
  setup() {
    const guideId = (router.currentRoute.value.params as any).id

    const blogs = ref<Blog[] | null>([]);
    const loading = ref(true);

    const fetchBlogs = async () => {
      try {
        blogs.value = await blogApi.getGuideBlogs(guideId);
      } finally {
        loading.value = false
      }
    };

    onMounted(async () => {
      await fetchBlogs();
    });

    return {
      blogs,
      loading,
    };
  }
});
</script>

<style scoped lang="scss">
.blog-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  margin: 1.4rem;
  padding: 2rem;
}

.blog-card {
  width: 100%;
  box-sizing: border-box;
  min-width: 600px;
}

@media (max-width: 768px) {
  .blog-list {
    grid-template-columns: 1fr;
  }
}

.add-blog-button {
  justify-self: end;
  align-self: end;
}
</style>
