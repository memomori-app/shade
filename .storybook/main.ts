import type { StorybookConfig } from '@storybook/react-vite'

const config: StorybookConfig = {
  stories: [
    { directory: '../src/core/components', titlePrefix: 'Core' },
    { directory: '../src/code/components', titlePrefix: 'Code' },
    { directory: '../src/markdown/components', titlePrefix: 'Markdown' },
    { directory: '../src/file/components', titlePrefix: 'File' },
  ],
  framework: '@storybook/react-vite',
}

export default config
