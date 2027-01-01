// https://babeljs.io/docs/en/babel-preset-env
const presets = [
    [
        '@babel/preset-react',
        {
            runtime: 'automatic'
        }
    ],
    [
        '@babel/preset-env',
        {
            // https://babeljs.io/docs/en/babel-preset-env#targets
            targets: {
                chrome: '120',
                firefox: '121',
                safari: '17.2'
            }
        }
    ]
];

const plugins = [
    '@babel/plugin-transform-runtime' // Required for the configuration `babelHelpers: 'runtime'` in rollup.config.mjs
];

module.exports = { presets, plugins };
