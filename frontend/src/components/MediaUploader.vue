<template>
  <div class="flex items-center gap-1">
    <!-- 图片上传 -->
    <button @click="triggerUpload('image')" :disabled="isUploading"
      class="p-2 rounded hover:bg-surface-container-low transition-colors disabled:opacity-50" title="上传图片">
      <span class="material-symbols-outlined" :class="{ 'animate-spin': isUploading && currentType === 'image' }">
        {{ isUploading && currentType === 'image' ? 'sync' : 'image' }}
      </span>
    </button>

    <!-- 视频上传 -->
    <button @click="triggerUpload('video')" :disabled="isUploading"
      class="p-2 rounded hover:bg-surface-container-low transition-colors disabled:opacity-50" title="上传视频">
      <span class="material-symbols-outlined" :class="{ 'animate-spin': isUploading && currentType === 'video' }">
        {{ isUploading && currentType === 'video' ? 'sync' : 'movie' }}
      </span>
    </button>

    <!-- 音频上传 -->
    <button @click="triggerUpload('audio')" :disabled="isUploading"
      class="p-2 rounded hover:bg-surface-container-low transition-colors disabled:opacity-50" title="上传音频">
      <span class="material-symbols-outlined" :class="{ 'animate-spin': isUploading && currentType === 'audio' }">
        {{ isUploading && currentType === 'audio' ? 'sync' : 'music_note' }}
      </span>
    </button>

    <!-- 隐藏的文件输入 - 每种类型一个 -->
    <input type="file" ref="imageInput" @change="(e) => handleFileUpload(e, 'image')" accept="image/*"
      style="position: absolute; width: 0; height: 0; opacity: 0; overflow: hidden;" />
    <input type="file" ref="videoInput" @change="(e) => handleFileUpload(e, 'video')"
      accept="video/mp4,video/webm,video/*"
      style="position: absolute; width: 0; height: 0; opacity: 0; overflow: hidden;" />
    <input type="file" ref="audioInput" @change="(e) => handleFileUpload(e, 'audio')"
      accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/*"
      style="position: absolute; width: 0; height: 0; opacity: 0; overflow: hidden;" />

    <!-- 上传状态指示 -->
    <span v-if="isUploading" class="flex items-center gap-1 px-2 text-on-surface-variant font-label-xs">
      <span class="material-symbols-outlined text-[18px] animate-spin">sync</span>
      <span>上传中..</span>
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import type { Editor } from '@tiptap/vue-3';
import { useAuthStore } from '../stores/auth';

const props = defineProps<{
  editor: Editor | undefined;
}>();

const emit = defineEmits<{
  (e: 'success', message: string): void;
  (e: 'error', message: string): void;
  (e: 'uploading', isUploading: boolean): void;
}>();

const authStore = useAuthStore();
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const imageInput = ref<HTMLInputElement | null>(null);
const videoInput = ref<HTMLInputElement | null>(null);
const audioInput = ref<HTMLInputElement | null>(null);
const isUploading = ref(false);
const currentType = ref<'image' | 'video' | 'audio'>('image');

const triggerUpload = (type: 'image' | 'video' | 'audio') => {
  currentType.value = type;
  if (type === 'image') {
    imageInput.value?.click();
  } else if (type === 'video') {
    videoInput.value?.click();
  } else {
    audioInput.value?.click();
  }
};

const getMediaType = (file: File): 'image' | 'video' | 'audio' | null => {
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('audio/')) return 'audio';
  return null;
};

const getMaxSize = (type: 'image' | 'video' | 'audio') => {
  return type === 'image' ? 5 * 1024 * 1024 : 100 * 1024 * 1024;
};

const uploadFile = async (file: File) => {
  const mediaType = getMediaType(file);
  if (!mediaType) {
    ElMessage.error('不支持的文件类型');
    emit('error', '不支持的文件类型');
    return;
  }

  const maxSize = getMaxSize(mediaType);
  if (file.size > maxSize) {
    const sizeMB = Math.round(maxSize / 1024 / 1024);
    ElMessage.error(`${mediaType === 'image' ? '图片' : mediaType === 'video' ? '视频' : '音频'}大小不能超过 ${sizeMB}MB`);
    emit('error', `${mediaType === 'image' ? '图片' : mediaType === 'video' ? '视频' : '音频'}大小不能超过 ${sizeMB}MB`);
    return;
  }

  isUploading.value = true;
  currentType.value = mediaType;
  emit('uploading', true);

  try {
    const formData = new FormData();
    formData.append('file', file);

    const timeoutController = new AbortController();
    const timeoutId = setTimeout(() => {
      timeoutController.abort();
    }, 60000);

    const response = await fetch(`${API_BASE_URL}/upload/media`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authStore.token}`,
      },
      body: formData,
      signal: timeoutController.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || '上传失败');
    }

    const data = await response.json();
    const fileUrl = data.url;

    if (fileUrl && props.editor) {
      switch (mediaType) {
        case 'image':
          props.editor.chain().focus().setImage({ src: fileUrl }).focus().run();
          break;
        case 'video':
          props.editor.chain().focus().insertContent({
            type: 'video',
            attrs: { src: fileUrl },
          }).focus().run();
          break;
        case 'audio':
          props.editor.chain().focus().insertContent({
            type: 'audio',
            attrs: { src: fileUrl },
          }).focus().run();
          break;
      }
      ElMessage.success(`${mediaType === 'image' ? '图片' : mediaType === 'video' ? '视频' : '音频'}上传成功`);
      emit('success', `${mediaType === 'image' ? '图片' : mediaType === 'video' ? '视频' : '音频'}上传成功`);
    }
  } catch (error: any) {
    if (error.name === 'AbortError') {
      ElMessage.error('上传超时，请重试');
      emit('error', '上传超时，请重试');
    } else {
      ElMessage.error(error.message || '上传失败');
      emit('error', error.message || '上传失败');
    }
  } finally {
    isUploading.value = false;
    emit('uploading', false);
  }
};

const handleFileUpload = async (event: Event, _type: 'image' | 'video' | 'audio') => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  await uploadFile(file);
  input.value = '';
};

// 暴露方法供父组件调用（用于粘贴/拖拽）
defineExpose({
  uploadFile,
  getMediaType,
  isUploading,
});
</script>

<style scoped>
.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
  display: inline-block;
  vertical-align: middle;
}
</style>
