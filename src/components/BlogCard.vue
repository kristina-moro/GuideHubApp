<template>
  <router-link :to="{ name: '/BlogPage', params: { id: blog.id } }" class="no-link-style">
  <v-card class="blog-card pa-5 rounded-xl text-text_color" variant="flat" color="tertiary">
    <div style="margin-bottom: 1rem;">
      <router-link :to="{ name: '/BlogPage', params: { id: blog.id } }"
             class="d-flex align-center text-h5 font-weight-bold text-decoration-none blog-title-link">
        <div class="d-flex align-center blog-title">
             {{ blog.title }}
        </div>
      </router-link>
      <p style="font-weight: normal; width: 80%;">{{ blog.content }}</p>
    </div>

    <div v-if="blog.pictures?.length" class="photo-gallery">
      <div v-for="(pic, idx) in blog.pictures.slice(0, 4)" :key="idx" class="photo-item" @click="onPictureClick(idx)">
        <img cover class="cursor-pointer" :src="pic && `data:image/jpeg;base64,${pic.data}`" alt="Blog photo"/>
      </div>

      <div v-if="false && blog.pictures.length > 4" class="photo-item overlay">
        <img :src="blog.pictures[3].data" alt="Blog photo" />
        <div class="more-overlay">+{{ blog.pictures.length - 3 }}</div>
      </div>
    </div>

    <div class="blog-author">
      <div>
      <GuideAvatar class="avatar" :id="blog.authorId ? blog.authorId : (profile?.id || ``)" size="4rem" :image="blog.authorAvatar ? blog.authorAvatar : profile?.avatar" />
      <p class="author-name">{{ blog.authorName }}</p>
      <p class="date" style="margin-top: 0.3rem;">{{ blog.createdAt }}</p>
      </div>

    </div>

  </v-card>
  </router-link>
</template>


<script lang="ts">
import { defineComponent } from 'vue'
import type { Blog } from '@/types/Blog'
import type { GuideProfile } from '@/types/GuideProfile'
import arrowPic from '@/assets/arrow-right-bottom.svg'

export default defineComponent({
    name: 'BlogCard',
    props: {
        blog: {
            type: Object as () => Blog,
            required: true,
        },
        profile: {
            type: Object as () => GuideProfile | null,
            required: false
        },
        maxLength: {
            type: Number,
            default: 225
        }
    },
    emits: ['show-carousel'],
    data() {
            return {
              arrowImage: arrowPic,
            }
          },
    computed: {
    },
    methods: {
        onPictureClick(pictureIndex: number) {
            this.$emit('show-carousel', this.blog.id, pictureIndex)
        }
    },
})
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
  padding: 1rem;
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

.show-blog-button {
  cursor: pointer;
  margin-left: auto;
}

@media (max-width: 768px) {
  .blog-card {
    flex: 1 1 100%;
  }
}


/* 3. Галерея фото */
.photo-gallery {
  display: grid;
  grid-gap: 8px;
  margin-bottom: 12px;
}

.photo-item {
  position: relative;
  overflow: hidden;
}

.photo-item img {
  object-fit: cover;
  display: block;
  border-radius: 5%;
  height: 6.5rem;
  width: 6.5rem;
}

.more-overlay {
  position: absolute;
  top: 0; left: 0;
  width: 100%; height: 100%;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  font-size: 1.5rem;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* Подстройка сетки в зависимости от числа картинок */
.photo-gallery {
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
}

@media (max-width: 576px) {
  .photo-gallery {
    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  }
}

/* Вариант: если нужно, чтобы при 1 фото было 1 колонка, при 2—2, 3—3, 4—2×2 */
.photo-gallery[data-count='1'] {
  grid-template-columns: 1fr;
}
.photo-gallery[data-count='2'] {
  grid-template-columns: repeat(2, 1fr);
}
.photo-gallery[data-count='3'] {
  grid-template-columns: repeat(3, 1fr);
}
.photo-gallery[data-count='4'] {
  grid-template-columns: repeat(2, 1fr);
}

@include settings.mobile {

    .blog-card-image {
        border-radius: 5%;
        height: auto;
    }
}


.text-decoration-none {
  text-decoration: none;
}
.text-decoration-none:hover {
  text-decoration: underline;
}

.no-link-style {
  text-decoration: none;
  color: inherit;
  display: block;
}

.no-link-style * {
  text-decoration: none !important;
  color: inherit;
}

.blog-title {
  transition: transform 0.2s ease, color 0.3s;
}

.blog-title-link:hover .blog-title {
  transform: translateY(-1px);
  color: #0a75df;
}

</style>
