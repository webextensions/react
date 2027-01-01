import { babel } from '@rollup/plugin-babel';
import { defineConfig } from 'vitest/config'; // eslint-disable-line import/no-unresolved

const vitestConfig = defineConfig({
    plugins: [
        {
            // Compiles the sources like the build does (babel.config.cjs). It has to run before Vite's own transforms,
            // which don't expect JSX in ".js" files.
            ...babel({
                babelHelpers: 'runtime',
                exclude: 'node_modules/**'
            }),
            enforce: 'pre'
        }
    ],
    test: {
        environment: 'jsdom',
        include: ['src/**/*.test.js']
    }
});

// eslint-disable-next-line import/no-default-export
export default vitestConfig;
