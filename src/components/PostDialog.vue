<template>
  <v-dialog v-model="dialog" max-width="800px">
    <input
      ref="fileInput"
      type="file"
      multiple
      accept="image/png, image/jpeg"
      style="display: none"
      @change="onFilesAdded"
    />

    <v-card>
      <v-toolbar flat>
        <v-toolbar-title>{{ isEditMode ? 'Edit Post' : 'New Post' }}</v-toolbar-title>
        <v-spacer />
        <v-btn icon @click="close()">
          <v-icon>$close</v-icon>
        </v-btn>
      </v-toolbar>

      <v-form @submit.prevent="submit" ref="formRef">
        <v-card-text>
          <p style="font-weight: 650; font-size: 20px;">
              A short title about today's highlight or location
          </p>
          <p style="font-weight: 500; font-size: small;">
              It can be the place you reached, something special that happened, or just the day of the trek
          </p>
          <v-text-field
            v-model="title"
            placeholder="Day 3: Namche Bazaar or First sunset in the Himalayas or Crossing Thorong La Pass"
            persistent-placeholder
            :rules="[v => !!v || 'Title is required']"
            required
          />

          <p style="font-weight: 650; font-size: 20px;">
              Write about today’s experience
          </p>
          <p style="font-weight: 500; font-size: small;">
              What did you see, feel, or learn? Was there a challenge, a beautiful moment, or a funny story to remember?
          </p>
          <v-textarea
            v-model="content"
            placeholder="We started early today from Pisang and the views of Annapurna II were incredible. Everyone’s feeling strong despite the altitude..."
            persistent-placeholder
            auto-grow
            rows="6"
          />

          <!-- Thumbnails Previews with remove button -->
          <v-row class="mt-4" dense>
            <v-col
              v-for="(picture, index) in filePreviews"
              :key="index"
              cols="4"
            >
              <div class="preview-wrapper">
                <v-img :src="picture.data" aspect-ratio="1" cover />
                <closeIcon
                  class="remove-btn"
                  @click.stop="removeFile(index)"
                />
              </div>
            </v-col>
            <v-col cols="4">
              <div
                class="preview-wrapper add-placeholder"
                @click="triggerAdd()"
              >
                <pictureIcon />
              </div>
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            class="text-none rounded-lg"
            height="2.5rem"
            style="width: fit-content;"
            color="black"
            variant="flat"
            @click="deletePost()"
          >
            Delete
          </v-btn>
          <v-btn
            class="text-none rounded-lg"
            height="2.5rem"
            style="width: fit-content;"
            color="primary"
            variant="flat"
            type="submit"
            :loading="isSubmitting"
            :disabled="!title || isSubmitting"
          >
            {{ isEditMode ? 'Save' : 'Post' }}
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { defineComponent, ref, watch, computed } from 'vue'
import type { PropType } from 'vue'
import blogApi from '@/api/blogApi'
import type { Post } from '@/types/Post'
import type { Picture } from '@/types/Picture'
import pictureIcon from '@/components/svgs/pictureIcon.vue'
import closeIcon from '@/components/svgs/closeIcon.vue'
import { toast } from 'vue-sonner'

export default defineComponent({
  name: 'PostDialog',
  components: { pictureIcon, closeIcon },
  props: {
    modelValue: { type: Boolean, required: true },
    blogId: { type: String, required: true },
    initialPost: { type: Object as PropType<Post | null>, default: null }
  },
  emits: ['update:modelValue', 'post-created', 'post-updated', 'post-deleted'],
  setup(props, { emit }) {
    const dialog = ref(props.modelValue)
    const title = ref('')
    const content = ref('')
    const files = ref<File[]>([])
    const filePreviews = ref<Picture[]>([])
    const existingPictures = ref<Picture[]>([])
    const deletedPictureIds = ref<number[]>([])
    const isSubmitting = ref(false)
    const formRef = ref()
    const fileInput = ref<HTMLInputElement | null>(null)

    const isEditMode = computed(() => !!props.initialPost)

    // Initialize form and previews
    watch(
      () => props.initialPost,
      (post) => {
        title.value = post?.title || ''
        content.value = post?.content || ''
        existingPictures.value = post?.pictures ? [...post.pictures] : []
        //filePreviews.value = existingPictures.value.map(p => ({ ...p }))
        filePreviews.value = existingPictures.value.map(p => ({
          id: p.id,
          data: `data:image/jpeg;base64,${p.data}`
        }))
        files.value = []
        deletedPictureIds.value = []
      },
      { immediate: true }
    )

    watch(
      () => props.modelValue,
      (val) => (dialog.value = val)
    )
    watch(dialog, (val) => emit('update:modelValue', val))

    function triggerAdd() {
      fileInput.value?.click()
    }

    function onFilesAdded(event: Event) {
      const input = event.target as HTMLInputElement
      if (!input.files) return
      Array.from(input.files).forEach(file => {
        files.value.push(file)
        const url = URL.createObjectURL(file)
        filePreviews.value.push({ id: 0, data: url })
      })
      input.value = ''
    }

    function removeFile(idx: number) {
      const pic = filePreviews.value[idx]
      if (idx < existingPictures.value.length) {
        deletedPictureIds.value.push(pic.id)
        existingPictures.value.splice(idx, 1)
      } else {
        URL.revokeObjectURL(pic.data)
        const newIdx = idx - existingPictures.value.length
        files.value.splice(newIdx, 1)
      }
      filePreviews.value.splice(idx, 1)
    }

    async function deletePost() {
      if (!props.initialPost?.id) return
      await blogApi.deletePost(props.initialPost.id)
      emit('post-deleted', props.initialPost.id)
      toast.success('Post deleted')
      close()
    }

    function close() {
      if (!isSubmitting.value) {
        dialog.value = false
        title.value = ''
        content.value = ''
        files.value = []
        filePreviews.value.forEach(p => URL.revokeObjectURL(p.data))
        filePreviews.value = []
        existingPictures.value = []
        deletedPictureIds.value = []
      }
    }

    async function submit() {
      isSubmitting.value = true
      try {
        let postId = props.initialPost?.id
        if (!postId) {
          postId = await blogApi.addPost(props.blogId, title.value, content.value)
        } else {
          await blogApi.patchPost(postId, { title: title.value, content: content.value })
        }

        // add new files
        for (const file of files.value) {
          await blogApi.addPicture(postId, file)
        }
        // delete removed pics
        for (const id of deletedPictureIds.value) {
          await blogApi.deletePicture(postId, id)
        }

        if (!props.initialPost?.id) {
          emit('post-created', postId)
        } else {
          emit('post-updated', postId)
        }

        close()
      } catch (e: any) {
        toast.error(e.message || 'Something went wrong')
      } finally {
        isSubmitting.value = false
      }
    }

    return {
      dialog,
      title,
      content,
      files,
      filePreviews,
      existingPictures,
      deletedPictureIds,
      isEditMode,
      isSubmitting,
      formRef,
      fileInput,
      triggerAdd,
      onFilesAdded,
      removeFile,
      deletePost,
      close,
      submit
    }
  }
})
</script>

<style scoped>
.preview-wrapper {
  position: relative;
}
.remove-btn {
  position: absolute;
  top: 2px;
  right: 2px;
  background-color: rgba(255,255,255,0.9);
  border-radius: 50%;
}

.preview-wrapper.add-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  border: 2px dashed #ccc;
  cursor: pointer;
  width: 100%;
  aspect-ratio: 1 / 1;
}
.preview-wrapper.add-placeholder:hover {
  background: #e0e0e0;
}
</style>
