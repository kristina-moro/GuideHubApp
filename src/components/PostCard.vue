<template>
  <v-card class="post-card pa-5 rounded-xl text-text_color" variant="flat">
  <v-divider class="my-4" />
    <div :class="{ 'clickable-post-content': post.authorId === currentUserInfo?.id }"
           @click="post.authorId === currentUserInfo?.id && onEdit()">
      <div class="header-grid">
        <GuideAvatar class="avatar" :id="post.authorId" size="2.5rem" :image="post.authorAvatar" />
        <div>
          <p class="author-name">{{ post.authorName }}</p>
          <p class="date">{{ post.postedAt }}</p>
        </div>
      </div>

      <div class="content-section">
        <h4 class="title" :class="{ 'editable-title': post.authorId === currentUserInfo?.id }"
                 @click.prevent="post.authorId === currentUserInfo?.id && onEdit()">
            {{ post.title }}
        </h4>

        <p class="body">{{ post.content }}</p>
      </div>
    </div>

    <div v-if="post.pictures?.length" class="photo-gallery">
      <div
        v-for="(pic, idx) in post.pictures"
        :key="idx"
        class="photo-item"
        @click="onPictureClick(idx)"
      >
        <img
          class="gallery-img cursor-pointer"
          :src="`data:image/jpeg;base64,${pic.data}`"
          alt="Post photo"
        />
      </div>
    </div>
  </v-card>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import type { Post } from '@/types/Post'
import { useAuth } from '@/composables/useAuth'

export default defineComponent({
  name: 'PostCard',
  props: {
    post: {
      type: Object as () => Post,
      required: true,
    },
    isEditable: {
       type: Boolean,
       default: false,
    },
  },
  setup() {
      const { currentUserInfo, checkAuth } = useAuth()

      onMounted(async () => {
        await checkAuth()
      })

      return {
        currentUserInfo,
      }
    },
  emits: [ 'show-carousel', 'edit-post' ],
  methods: {
    onPictureClick(pictureIndex: number) {
       this.$emit('show-carousel', this.post.id,  pictureIndex)
    },
    onEdit() {
      this.$emit('edit-post', this.post)
    }
  }
})
</script>

<style scoped lang="scss">
@use '@/styles/settings';

.header-grid {
  display: grid;
  grid-template-columns: 4rem auto 4rem;
  align-items: center;
}

.author-name {
  font-size: 0.75rem;
  font-weight: 500;
  color: #333;
  margin: 0;
}

.date {
  font-size: 0.7rem;
  color: gray;
  margin-top: 0.3rem;
}

.post-card {
  position: relative;
  flex: 1 1 45%;
  max-width: 100%;
  min-width: 300px;
  min-height: 150px;
  box-sizing: border-box;
}

.content-section {
  margin: 1rem 0;
}

.title {
  font-weight: bold;
  font-size: larger;
  margin-bottom: 4px;
}

.editable-title {
  cursor: pointer;
}

.editable-title:hover {
  color: #0a75df;
  transform: translateY(-2px);
}

.body {
  font-weight: normal;
  width: 80%;
}

.photo-gallery {
  display: grid;
  grid-gap: 8px;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  margin-top: 1rem;
}

.photo-item {
  overflow: hidden;
  border-radius: 5%;
}

.gallery-img {
  width: 100%;
  height: 6.5rem;
  object-fit: cover;
  display: block;
}

@include settings.mobile {
  .photo-gallery {
    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  }
}

.edit-link {
  text-decoration: underline;
  cursor: pointer;
  font-size: 0.95rem;
  color: black;
  background: none;
  border: none;
  padding: 0;
  &:hover {
    text-decoration: none;
  }
}

.clickable-post-content {
  cursor: pointer;
  transition: background-color 0.2s ease;
}
.clickable-post-content:hover {
  background-color: rgba(0, 0, 0, 0.03);
}
.editable-title {
  transition: color 0.2s ease, transform 0.2s ease;
}
.clickable-post-content:hover .editable-title {
  color: #1976d2;
  transform: translateY(-2px);
}

</style>
