<template>
    <div v-if="loading" class="d-flex justify-center my-10">
      <v-progress-circular indeterminate />
    </div>

    <v-container v-if="!loading" fluid>
       <div class="d-flex justify-end mb-4">
         <v-btn class="add-blog-button text-none rounded-lg" height="3rem" color="primary" variant="flat" @click="openDialog()">
            Add blog
         </v-btn>
       </div>

       <div v-if="!blogs || blogs.length === 0" style="text-align: center;  color: $gray-600; margin: 3rem 0;">
          <h3>Time to start your first adventure!</h3>
          <p>Create your first blog and share your experiences with the world</p>
       </div>

       <div class="blog-list">
          <BlogCard class="blog-card"
            v-for="blog in blogs"
            :key="blog.id"
            :blog="blog"
            :profile="profile"
            @edit="openDialog(blog)"
          />
       </div>

       <BlogDialog
         v-model="showBlogDialog"
         :initial="selectedBlog"
         @blog-created="handleBlogCreated"
       />
    </v-container>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue';
import BlogDialog from '@/components/BlogDialog.vue';
import BlogCard from '@/components/BlogCard.vue';
import blogApi from '@/api/blogApi';
import profileApi from '@/api/profileApi';
import type { Blog } from '@/types/Blog';
import type { GuideProfile } from '@/types/GuideProfile';

export default defineComponent({
  name: 'MyBlogPage',
  components: { BlogDialog, BlogCard },
  setup() {
    const blogs = ref<Blog[] | null>([]);
    const loading = ref(true);
    const profile = ref<GuideProfile | null>(null);
    const showBlogDialog = ref(false);
    const selectedBlog = ref<Partial<Blog>>({});

    const fetchBlogs = async () => {
      try {
        blogs.value = await blogApi.getCurrentUserBlogs()
      } finally {
        loading.value = false
      }
    };
    const fetchProfile = async () => {
      profile.value = await profileApi.getGuideProfile();
    };

    function openDialog(blog?: Blog) {
      if (blog) selectedBlog.value = { ...blog };
      else selectedBlog.value = {};
      showBlogDialog.value = true;
    }

    async function handleBlogCreated(newBlog: Blog) {
      blogs.value = [ newBlog, ...(blogs.value ?? []) ]
      showBlogDialog.value = false;
    }

    onMounted(async () => {
      await fetchProfile();
      await fetchBlogs();
    });

    return {
      blogs,
      profile,
      loading,
      showBlogDialog,
      selectedBlog,
      openDialog,
      handleBlogCreated
    };
  }
});
</script>

<style scoped lang="scss">
.blog-list {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  margin: 1.4rem;
  justify-content: center;
  padding: 2rem;
}

.blog-card {
  flex: 1 1 45%;
  min-width: 600px;
  box-sizing: border-box;
}

@media (max-width: 768px) {
  .blog-card {
    flex: 1 1 100%;
    max-width: 100%;
  }
}

.add-blog-button {
  justify-self: end;
  align-self: end;
}

</style>
