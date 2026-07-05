import { Node, mergeAttributes } from '@tiptap/core';

export interface VideoOptions {
  HTMLAttributes: Record<string, any>;
}

export const Video = Node.create<VideoOptions>({
  name: 'video',

  group: 'block',

  atom: true,

  addOptions() {
    return {
      HTMLAttributes: {
        class: 'video-thumbnail',
      },
    };
  },

  addAttributes() {
    return {
      src: {
        default: null,
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-video-wrapper]',
        getAttrs: (el) => {
          const video = (el as HTMLElement).querySelector('video');
          return video ? { src: video.getAttribute('src') || '' } : false;
        },
      },
      {
        tag: 'video',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const videoAttrs = mergeAttributes(this.options.HTMLAttributes, HTMLAttributes);
    return [
      'div',
      { 'data-video-wrapper': '', class: 'video-wrapper' },
      ['video', videoAttrs],
      ['div', { class: 'video-play-overlay' }, ['span', { class: 'video-play-icon' }, '\u25B6']],
    ];
  },

  addCommands() {
    return {
      setVideo:
        (options: { src: string }) =>
        ({ commands }: any) => {
          return commands.insertContent({
            type: 'video',
            attrs: { src: options.src },
          });
        },
    } as any;
  },
});

export interface AudioOptions {
  HTMLAttributes: Record<string, any>;
}

export const Audio = Node.create<AudioOptions>({
  name: 'audio',

  group: 'block',

  atom: true,

  addOptions() {
    return {
      HTMLAttributes: {
        controls: '',
        class: 'w-full',
      },
    };
  },

  addAttributes() {
    return {
      src: {
        default: null,
      },
      controls: {
        default: true,
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'audio',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['audio', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes)];
  },

  addCommands() {
    return {
      setAudio:
        (options: { src: string }) =>
        ({ commands }: any) => {
          return commands.insertContent({
            type: 'audio',
            attrs: { src: options.src },
          });
        },
    } as any;
  },
});
