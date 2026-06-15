import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@dsz-examaware/core': resolve(__dirname, '../core/src/index.ts')
    }
  },
  test: {
    include: ['__tests__/**/*.test.ts']
  }
});
