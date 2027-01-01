// https://babeljs.io/docs/en/babel-preset-env
const presets = [
    '@babel/preset-react',
    [
        '@babel/preset-env',
        {
            // https://babeljs.io/docs/en/babel-preset-env#targets
            targets: {
                chrome: '92',
                firefox: '91',
                safari: '14'
            }
        }
    ]
];

const plugins = [
    '@babel/plugin-transform-runtime' // Required for the configuration `babelHelpers: 'runtime'` in rollup.config.mjs
];

module.exports = { presets, plugins };
