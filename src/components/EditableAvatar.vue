<template>
  <div v-bind="$attrs" class="avatar mb-1">
    <v-avatar
      :size="size"
      class="profile-photo"
      style="cursor: pointer;"
    >
      <v-img
        v-if="hasValue(avatar)"
        :src="avatar"
        cover
      />
      <default-avatar-icon v-else  />
    </v-avatar>

    <v-btn @click="openFileInput" class="edit-button" size="x-small" color="white">
      <edit-icon />
    </v-btn>

    <input
      type="file"
      ref="fileInput"
      @change="handleFileUpload"
      accept="image/jpeg, image/png"
      style="display: none;"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue'
import type { PropType } from 'vue'
import profileApi from '@/api/profileApi'
import editIcon from '@/components/svgs/editIcon.vue'
import defaultAvatarIcon from '@/components/svgs/defaultAvatarIcon.vue'
import { readFileAsDataURL } from '@/utils/FileUtils'
import { toast } from 'vue-sonner'
import { hasValue } from '@/utils/ObjectUtils'

export default defineComponent({
  name: 'EditableAvatar',
  components: { defaultAvatarIcon, editIcon },
  props: {
    image: {
      type: String as PropType<string | null>,
      default: null,
    },
    size: {
      type: [String, Number] as PropType<string | number>,
      default: 120,
    },
    profileType: {
      type: String as PropType<'hiker' | 'guide'>,
      required: true,
    },
  },
  emits: ['update:image'],
  setup(props, { emit }) {
    const fileInput = ref<HTMLInputElement | null>(null)

    const avatar = ref<string | null>(
      hasValue(props.image)
        ? `data:image/jpeg;base64,${props.image}`
        : null
    )

    watch(
      () => props.image,
      (image) => {
        avatar.value = hasValue(image)
          ? `data:image/jpeg;base64,${image}`
          : null
      }
    )

    const openFileInput = (): void => {
      fileInput.value?.click()
    }

    const handleFileUpload = async (event: Event): Promise<void> => {
      const file = (event.target as HTMLInputElement).files?.[0]
      if (!file) return

      if (!['image/jpeg', 'image/png'].includes(file.type)) {
        toast.error('Only JPG/PNG images are allowed')
        return
      }
      if (file.size > 7 * 1024 * 1024) {
        toast.error('Max size: 2MB')
        return
      }

      try {
        const newImage = await readFileAsDataURL(file)
        await profileApi.uploadAvatar(file, props.profileType)
        avatar.value = newImage
        emit('update:image', newImage)
        toast.success('Avatar updated successfully!')
      } catch (err) {
        console.error(err)
        toast.error('Failed to update avatar')
      }
    }

    return {
      fileInput,
      openFileInput,
      handleFileUpload,
      size: props.size,
      avatar,
      hasValue,
    }
  },
})
</script>

<style scoped lang="scss">
.avatar {
  position: relative;
}

.edit-button {
  position: absolute;
  bottom: -10px;
  right: 43px;
  background-color: white !important;
  border: 2px solid white;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition: all 0.2s ease;

  &:hover {
    transform: scale(1.1);
    background-color: #f5f5f5 !important;
  }

  &:active {
    transform: scale(0.95);
  }
}
</style>
