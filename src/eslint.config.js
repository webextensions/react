import eslintConfigIronplateReact from 'eslint-config-ironplate/react.js';
import globals from 'globals';

const eslintConfig = [
    ...eslintConfigIronplateReact,

    {
        languageOptions: {
            globals: {
                ...globals.browser
            }
        }
    }
];

// eslint-disable-next-line import-x/no-default-export
export default eslintConfig;
