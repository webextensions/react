import React from 'react';

const copy = async function (simpleText) {
    try {
        await navigator.clipboard.writeText(simpleText);
        return true;
    } catch (e) { // eslint-disable-line no-unused-vars
        return false;
    }
};

/*! "ContentCopy" icon: Material Icons by Google, Apache-2.0 (https://www.apache.org/licenses/LICENSE-2.0) */
const CopyIcon = function ({ data }) {
    return (
        // Drawn inline, at the size of the text around it
        <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 24 24"
            style={{
                flexShrink: 0,
                display: 'inline-block',
                width: '1em',
                height: '1em',
                fontSize: 'inherit',
                fill: 'currentColor',
                userSelect: 'none',
                cursor: 'pointer'
            }}
            onClick={() => {
                copy(data);
            }}
        >
            <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2m0 16H8V7h11z" />
        </svg>
    );
};
// CopyIcon.propTypes = {
//     data: PropTypes.string.isRequired
// };

export { CopyIcon };
