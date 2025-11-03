<template>
  <v-dialog v-model="modelValue" max-width="800px">
    <v-card>
      <v-card-title class="text-h6 font-weight-bold">
        {{ isEditMode ? 'Edit blog' : 'New blog' }}
      </v-card-title>

      <v-card-text>
        <p style="font-weight: 650; font-size: 20px;">
            A clear title for your trek blog
        </p>
        <p style="font-weight: 500; font-size: small;">
            Include the name of the trek and the start date, so travelers can easily identify the group
        </p>
        <v-textarea v-model="form.title" variant="outlined" required rows="3"
            placeholder="Everest Base Camp – 30 March 2025"
            persistent-placeholder />

        <p style="font-weight: 650; font-size: 20px;">
            Share the spirit of your journey
        </p>
        <p style="font-weight: 500; font-size: small;">
            Introduce your group, your goals, and the story behind this adventure. What inspired this trek? What are you most excited about? Write something personal — this is the first page of your expedition diary
        </p>
        <v-textarea v-model="form.content" variant="outlined" auto-grow rows="10"
            placeholder="This spring, I’m guiding an amazing group of friends through the Annapurna Circuit. Some are first-timers in the Himalayas, others are seasoned hikers — but we’re all here for something more than just mountains. Welcome to our trail"
            persistent-placeholder/>

      </v-card-text>

      <v-card-actions class="justify-end">
        <v-btn text @click="onCancel">Cancel</v-btn>
        <v-btn color="primary" @click="onSubmit" :loading="isSubmitting">
          {{ isEditMode ? 'Save' : 'Create' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { defineComponent, ref, watch, computed } from 'vue';
import type { PropType } from 'vue';
import type { Blog } from '@/types/Blog';
import blogApi from '@/api/blogApi';

export default defineComponent({
  name: 'BlogDialog',
  props: {
    modelValue: { type: Boolean, required: true },
    initial:    { type: Object as PropType<Partial<Blog>>, default: () => ({ id: 'undefined', title: '', content: '' }) },
  },
  emits: ['update:modelValue', 'blog-created', 'blog-updated'],
  setup(props, { emit }) {
    const form = ref({ title: '', content: '' });
    const isSubmitting = ref(false);
    const isEditMode = computed(() => !!props.initial && typeof props.initial.id !== 'undefined');

    watch(
      () => props.modelValue,
      (open) => {
        if (open) {
          form.value.title = props.initial.title || '';
          form.value.content = props.initial.content || '';
        }
      }
    );

    function onCancel() {
      emit('update:modelValue', false);
    }

    async function onSubmit() {
      isSubmitting.value = true;
      try {
         if (isEditMode.value) {
             const updated = await blogApi.patchBlog(props.initial.id || '', { title: form.value.title, content: form.value.content });
             emit('blog-updated', updated);
         } else {
             const newBlog = await blogApi.addBlog({ title: form.value.title, content: form.value.content });
             emit('blog-created', newBlog);
         }
      } finally {
        isSubmitting.value = false;
      }
    }

    return { form, isSubmitting, onCancel, onSubmit, isEditMode };
  }
});
</script>



<style scoped>

</style>
