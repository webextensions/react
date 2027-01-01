import { globalIgnores } from 'eslint/config';
import eslintConfigIronplateNode from 'eslint-config-ironplate/node.js';
import globals from 'globals';

const eslintConfig = [
    globalIgnores([
        // 'node_modules/**' is ignored by default

        'components/**',
        'hooks/**',

        // Ignore extracted output directory of `$ npm pack`. eg: "/owner-package-1.0.0/" extracted from "/owner-package-1.0.0.tgz"
        '*-*.*.*/'
    ]),

    ...eslintConfigIronplateNode,

    {
        languageOptions: {
            globals: {
                ...globals.nodeBuiltin
            }
        }
    },

    {
        files: ['**/*.cjs'],
        languageOptions: {
            globals: {
                ...globals.node
            }
        }
    }
];

// eslint-disable-next-line import-x/no-default-export
export default eslintConfig;
