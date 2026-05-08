import type { StorybookConfig } from '@storybook/react-vite';

const proxyTarget = process.env.STORYBOOK_PROXY_TARGET ?? 'https://example.com';

const config: StorybookConfig = {
  "stories": [
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-onboarding"
  ],
  "framework": "@storybook/react-vite",
  async viteFinal(config) {
    config.server ??= {};
    config.server.proxy ??= {};
    config.server.proxy['/__proxy'] = {
      target: proxyTarget,
      changeOrigin: true,
      secure: true,
      rewrite: (path) => path.replace(/^\/__proxy/, ''),
    };
    return config;
  },
};
export default config;