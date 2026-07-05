<template>
  <div
    class="bg-gradient-to-b from-surface-container-low to-surface text-on-background font-body-md text-body-md selection:bg-secondary-container selection:text-on-secondary-container flex-1 relative">
    <!-- Loading Overlay -->
    <div v-if="isPublishing || isUploadingMedia"
      class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <div class="bg-surface-container-lowest rounded-2xl p-8 shadow-2xl flex flex-col items-center gap-4">
        <svg class="animate-spin h-10 w-10 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
          </path>
        </svg>
        <span class="text-on-surface font-body-md">{{ isUploadingMedia ? '文件上传中...' : '发布中...' }}</span>
      </div>
    </div>

    <!-- Image Preview -->
    <el-image-viewer v-if="previewImageUrl" :url-list="[previewImageUrl]" :initial-index="0" @close="previewImageUrl = ''"
      :z-index="3000" teleported />

    <!-- Video Player -->
    <VideoPlayer :visible="videoPlayerVisible" :src="videoPlayerSrc" @close="videoPlayerVisible = false" />

    <main class="pt-16 pb-stack-xl max-w-[1400px] mx-auto px-gutter md:px-0">
      <!-- Editor Column -->
      <section class="flex-1 flex flex-col items-center py-stack-lg">
        <div class="w-full max-w-[800px] flex flex-col gap-stack-md">
          <!-- Toolbar -->
          <div class="bg-surface-container-lowest border border-outline-variant/20 rounded-2xl p-3 shadow-sm">
            <div class="flex flex-wrap gap-1">
              <button @click="editor?.chain().focus().toggleBold().run()"
                :disabled="!editor?.can().chain().focus().toggleBold().run()"
                :class="{ 'bg-surface-container': editor?.isActive('bold') }"
                class="p-2 rounded-lg hover:bg-surface-container transition-colors disabled:opacity-50"
                title="加粗 (Ctrl+B)">
                <span class="material-symbols-outlined">format_bold</span>
              </button>
              <button @click="editor?.chain().focus().toggleItalic().run()"
                :disabled="!editor?.can().chain().focus().toggleItalic().run()"
                :class="{ 'bg-surface-container': editor?.isActive('italic') }"
                class="p-2 rounded-lg hover:bg-surface-container transition-colors disabled:opacity-50"
                title="斜体 (Ctrl+I)">
                <span class="material-symbols-outlined">format_italic</span>
              </button>
              <button @click="editor?.chain().focus().toggleStrike().run()"
                :disabled="!editor?.can().chain().focus().toggleStrike().run()"
                :class="{ 'bg-surface-container': editor?.isActive('strike') }"
                class="p-2 rounded-lg hover:bg-surface-container transition-colors disabled:opacity-50" title="删除线">
                <span class="material-symbols-outlined">strikethrough_s</span>
              </button>
              <button @click="editor?.chain().focus().toggleCodeBlock().run()"
                :class="{ 'bg-surface-container-low': editor?.isActive('codeBlock') }"
                class="p-2 rounded hover:bg-surface-container-low transition-colors" title="代码块">
                <span class="material-symbols-outlined">code</span>
              </button>

              <!-- 媒体上传组件 -->
              <MediaUploader ref="mediaUploader" :editor="editor" @success="handleUploadSuccess"
                @error="handleUploadError" @uploading="handleUploading" />

              <button @click="editor?.chain().focus()?.setHorizontalRule().run()"
                class="p-2 rounded hover:bg-surface-container-low transition-colors" title="分割线">
                <span class="material-symbols-outlined">horizontal_rule</span>
              </button>
              <button @click="editor?.chain().focus().undo().run()"
                :disabled="!editor?.can().chain().focus().undo().run()"
                class="p-2 rounded hover:bg-surface-container-low transition-colors disabled:opacity-50" title="撤销">
                <span class="material-symbols-outlined">undo</span>
              </button>
              <button @click="editor?.chain().focus().redo().run()"
                :disabled="!editor?.can().chain().focus().redo().run()"
                class="p-2 rounded hover:bg-surface-container-low transition-colors disabled:opacity-50" title="重做">
                <span class="material-symbols-outlined">redo</span>
              </button>
            </div>
          </div>

          <input v-model="title"
            class="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-xl p-3 font-headline-md text-headline-md placeholder:text-outline-variant outline-none focus:border-primary transition-colors shadow-sm"
            placeholder="在此输入文章标题..." type="text" />

          <!-- TipTap Editor -->
          <article
            class="bg-surface-container-lowest rounded-2xl min-h-[200px] shadow-sm border border-outline-variant/20 overflow-hidden">
            <EditorContent :editor="editor" class="prose prose-lg max-w-none p-4 focus:outline-none" />
          </article>

          <!-- Publish Section -->
          <div class="bg-surface-container-lowest border border-outline-variant/20 rounded-2xl p-4 shadow-sm">
            <div class="flex items-center gap-4">
              <div class="flex gap-2">
                <button @click="postType = 'blog'" :disabled="isPublishing"
                  :class="[
                    'px-4 py-2 rounded-lg font-body-sm transition-all border',
                    postType === 'blog'
                      ? 'bg-primary text-on-primary border-primary shadow-sm'
                      : 'bg-surface-container text-on-surface-variant border-outline hover:border-primary'
                  ]">
                  博客文章
                </button>
                <button @click="postType = 'daily'" :disabled="isPublishing"
                  :class="[
                    'px-4 py-2 rounded-lg font-body-sm transition-all border',
                    postType === 'daily'
                      ? 'bg-primary text-on-primary border-primary shadow-sm'
                      : 'bg-surface-container text-on-surface-variant border-outline hover:border-primary'
                  ]">
                  日常分享
                </button>
              </div>

              <button @click="publishPost" :disabled="isPublishing || !isValidPost"
                class="ml-auto px-6 py-2 bg-primary text-on-primary font-body-md rounded-lg hover:bg-primary/90 transition-all active:scale-[0.98] shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed">
                发布{{ postType === 'blog' ? '文章' : '日常' }}
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { common, createLowlight } from 'lowlight';
import { useAuthStore } from '../stores/auth';
import { ElImageViewer, ElMessage } from 'element-plus';
import MediaUploader from '../components/MediaUploader.vue';
import VideoPlayer from '../components/VideoPlayer.vue';
import { Video, Audio } from '../extensions/MediaExtensions';

const lowlight = createLowlight(common);

const router = useRouter();
const authStore = useAuthStore();

const title = ref('');
const postType = ref<'blog' | 'daily'>('blog');
const isPublishing = ref(false);
const isUploadingMedia = ref(false);
const previewImageUrl = ref('');
const videoPlayerSrc = ref('');
const videoPlayerVisible = ref(false);
const mediaUploader = ref<InstanceType<typeof MediaUploader> | null>(null);

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// TipTap Editor
const editor = useEditor({
  content: '',
  extensions: [
    StarterKit.configure({
      codeBlock: false,
      link: false,
    }),
    Placeholder.configure({
      placeholder: '开始你的创作.. 支持 Markdown 语法',
    }),
    Link.configure({
      openOnClick: false,
      autolink: false,
      linkOnPaste: true,
      HTMLAttributes: {
        class: 'text-primary underline cursor-pointer',
        target: '_blank',
        rel: 'noopener noreferrer',
      },
    }),
    Image.configure({
      HTMLAttributes: {
        class: 'max-w-[200px] rounded-lg h-auto cursor-zoom-in',
        loading: 'lazy',
        decoding: 'async',
      },
    }),
    Video.configure({
      HTMLAttributes: {
        class: 'video-thumbnail',
      },
    }),
    Audio.configure({
      HTMLAttributes: {
        controls: '',
        class: 'w-full',
      },
    }),
    CodeBlockLowlight.configure({
      lowlight,
      HTMLAttributes: {
        class: 'bg-surface-container-high rounded-lg p-4 font-code-sm',
      },
    }),
  ],
  editorProps: {
    attributes: {
      class: 'focus:outline-none min-h-[150px]',
    },
    handlePaste: (_view, event, _slice) => {
      const items = (event.clipboardData || (event as any).originalEvent?.clipboardData)?.items;
      if (!items) return false;

      const mediaFiles: File[] = [];
      for (const item of items) {
        if (item.type.startsWith('image/') || item.type.startsWith('video/') || item.type.startsWith('audio/')) {
          const file = item.getAsFile();
          if (file) mediaFiles.push(file);
        }
      }

      if (mediaFiles.length === 0) return false;

      event.preventDefault();

      mediaFiles.forEach((file) => {
        mediaUploader.value?.uploadFile(file);
      });
      return true;
    },
    handleDrop: (_view, event, _slice) => {
      const files = event.dataTransfer?.files;
      if (!files || files.length === 0) return false;

      const mediaFiles: File[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files.item(i);
        if (file && (file.type.startsWith('image/') || file.type.startsWith('video/') || file.type.startsWith('audio/'))) {
          mediaFiles.push(file);
        }
      }

      if (mediaFiles.length === 0) return false;

      event.preventDefault();

      mediaFiles.forEach((file) => {
        mediaUploader.value?.uploadFile(file);
      });
      return true;
    },
  },
});

const isValidPost = computed(() => {
  if (!title.value.trim()) return false;
  if (!editor.value) return false;

  const content = editor.value.getHTML();
  const hasText = editor.value.getText().trim().length > 0;
  const hasMedia = content.includes('<img') || content.includes('<video') || content.includes('<audio');

  return hasText || hasMedia;
});

// Media uploader event handlers
const handleUploadSuccess = (_message: string) => {
};

const handleUploadError = (_message: string) => {
};

const handleUploading = (uploading: boolean) => {
  isUploadingMedia.value = uploading;
};

// Publish post
const publishPost = async () => {
  if (!isValidPost.value) {
    ElMessage.warning('请填写标题和内容');
    return;
  }

  isPublishing.value = true;

  try {
    const content = editor.value?.getHTML() || '';
    const text = editor.value?.getText().substring(0, 200) || '';

    const timeoutController = new AbortController();
    const timeoutId = setTimeout(() => {
      timeoutController.abort();
    }, 10000);

    if (postType.value === 'blog') {
      const response = await fetch(`${API_BASE_URL}/blog/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authStore.token}`
        },
        body: JSON.stringify({
          title: title.value,
          content,
          excerpt: text,
          status: 'published'
        }),
        signal: timeoutController.signal
      });

      clearTimeout(timeoutId);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.details || '发布失败');
      }

      ElMessage.success('文章发布成功');

      setTimeout(() => {
        title.value = '';
        editor.value?.commands.setContent('');
        router.push('/');
      }, 1500);
    } else {
      const response = await fetch(`${API_BASE_URL}/daily`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authStore.token}`
        },
        body: JSON.stringify({
          content: content || title.value,
          type: 'text',
          metadata: JSON.stringify({
            title: title.value,
            html: content
          })
        }),
        signal: timeoutController.signal
      });

      clearTimeout(timeoutId);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '发布失败');
      }

      ElMessage.success('日常分享发布成功');

      setTimeout(() => {
        title.value = '';
        editor.value?.commands.setContent('');
        router.push('/daily');
      }, 1500);
    }
  } catch (error: any) {
    if (error.name === 'AbortError') {
      ElMessage.error('发布超时，请重试');
    } else {
      ElMessage.error(error.message || '发布失败，请稍后重试');
    }
  } finally {
    isPublishing.value = false;
  }
};

onBeforeUnmount(() => {
  editor.value?.destroy();
});

const handleMediaClick = (event: Event) => {
  const target = event.target as HTMLElement;
  if (target.tagName === 'IMG') {
    event.preventDefault();
    previewImageUrl.value = (target as HTMLImageElement).src;
  } else if (target.tagName === 'VIDEO') {
    event.preventDefault();
    videoPlayerSrc.value = (target as HTMLVideoElement).src;
    videoPlayerVisible.value = true;
  }
};

onMounted(() => {
  const editorElement = document.querySelector('.prose');
  if (editorElement) {
    editorElement.addEventListener('click', handleMediaClick);
  }
});

onUnmounted(() => {
  const editorElement = document.querySelector('.prose');
  if (editorElement) {
    editorElement.removeEventListener('click', handleMediaClick);
  }
});
</script>

<style scoped>
.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
  display: inline-block;
  vertical-align: middle;
}

/* TipTap Editor Styles */
.prose {
  color: var(--color-on-surface);
}

.prose h2 {
  color: var(--color-on-surface);
  font-size: 1.5em;
  font-weight: 700;
  margin-top: 1.5em;
  margin-bottom: 0.5em;
}

.prose h3 {
  color: var(--color-on-surface);
  font-size: 1.25em;
  font-weight: 600;
  margin-top: 1.25em;
  margin-bottom: 0.5em;
}

.prose p {
  margin-bottom: 1em;
  line-height: 1.75;
}

.prose ul,
.prose ol {
  padding-left: 1.5em;
  margin-bottom: 1em;
}

.prose li {
  margin-bottom: 0.25em;
}

.prose blockquote {
  border-left: 3px solid var(--color-primary);
  padding-left: 1em;
  color: var(--color-on-surface-variant);
  font-style: italic;
}

.prose code {
  background: var(--color-surface-container-high);
  padding: 0.2em 0.4em;
  border-radius: 0.25em;
  font-size: 0.9em;
}

.prose pre {
  background: var(--color-surface-container-high);
  padding: 1em;
  border-radius: 0.5em;
  overflow-x: auto;
}

.prose pre code {
  background: transparent;
  padding: 0;
}

.prose a {
  color: var(--color-primary);
  text-decoration: underline;
}

.prose img {
  max-width: 200px !important;
  max-height: 200px;
  border-radius: 0.5em;
  margin: 1em 0;
  cursor: zoom-in;
  object-fit: contain;
}

.prose .video-wrapper {
  position: relative;
  display: inline-block;
  max-width: 300px;
  margin: 1em 0;
  cursor: pointer;
}

.prose .video-wrapper video {
  max-width: 300px;
  max-height: 200px;
  border-radius: 0.5em;
  object-fit: cover;
  background: var(--color-surface-container-high);
  display: block;
}

.prose .video-play-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  border-radius: 0.5em;
}

.prose .video-play-icon {
  font-size: 2.5em;
  color: white;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.6);
}

.prose audio {
  width: 100%;
  margin: 1em 0;
}

.prose hr {
  border: none;
  border-top: 1px solid var(--color-outline-variant);
  margin: 2em 0;
}

/* Placeholder */
.prose p.is-editor-empty:first-child::before {
  color: var(--color-outline);
  content: attr(data-placeholder);
  float: left;
  height: 0;
  pointer-events: none;
}
</style>
