<template>
  <Teleport to="body">
    <Transition name="video-fade">
      <div v-if="visible" class="fixed inset-0 z-[3000] flex items-center justify-center bg-black/80 backdrop-blur-sm"
        @click.self="close">
        <!-- 关闭按钮 -->
        <button @click="close"
          class="absolute top-4 right-4 z-10 p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors">
          <span class="material-symbols-outlined text-3xl">close</span>
        </button>

        <!-- 视频容器 -->
        <div class="relative max-w-[90vw] max-h-[90vh] rounded-2xl overflow-hidden shadow-2xl"
          @click.self="close">
          <video ref="videoEl" :src="src" :poster="poster" autoplay controls
            class="max-w-[90vw] max-h-[90vh] object-contain" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue';

const props = defineProps<{
  visible: boolean;
  src: string;
  poster?: string;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const videoEl = ref<HTMLVideoElement | null>(null);

const close = () => {
  if (videoEl.value) {
    videoEl.value.pause();
  }
  emit('close');
};

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.visible) {
    close();
  }
};

watch(
  () => props.visible,
  (val) => {
    if (val) {
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeydown);
    } else {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeydown);
    }
  }
);

onUnmounted(() => {
  document.body.style.overflow = '';
  document.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
  display: inline-block;
  vertical-align: middle;
}

.video-fade-enter-active,
.video-fade-leave-active {
  transition: opacity 0.2s ease;
}

.video-fade-enter-from,
.video-fade-leave-to {
  opacity: 0;
}
</style>
