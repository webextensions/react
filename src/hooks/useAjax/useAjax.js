import {
    useEffect,
    useState
} from 'react';

import {
    ERROR,
    LOADED,
    LOADING,
    UNINITIALIZED
} from './readyStates.js';

const useAjax = function ({ ajaxCallAsync, refreshedAt, autoTrigger = false, debug = false }) {
    const [ajaxStatus, setAjaxStatus] = useState({
        readyState: UNINITIALIZED,
        data: null
    });

    const triggerAjaxAsync = async (...args) => {
        if (debug) {
            debugger; // eslint-disable-line no-debugger
        }

        setAjaxStatus({
            readyState: LOADING,
            data: null
        });
        const [err, dataFromAjaxCallAsync] = await ajaxCallAsync(...args);
        if (err) {
            console.log(err);
            setAjaxStatus({
                readyState: ERROR,
                data: dataFromAjaxCallAsync,
                errorData: err
            });
        } else {
            setAjaxStatus({
                readyState: LOADED,
                data: dataFromAjaxCallAsync
            });
        }
        return [err, dataFromAjaxCallAsync];
    };

    const resetStatus = () => {
        setAjaxStatus({
            readyState: UNINITIALIZED,
            data: null
        });
    };

    useEffect(() => {
        if (debug) {
            debugger; // eslint-disable-line no-debugger
        }

        if (autoTrigger) {
            triggerAjaxAsync(); // eslint-disable-line react-hooks/set-state-in-effect
        }

        // `triggerAjaxAsync` is not listed as a dependency: it is a new function in every render, so that would send a
        // request after each of them
    }, [refreshedAt, autoTrigger]); // eslint-disable-line react-hooks/exhaustive-deps

    return [
        ajaxStatus,
        {
            triggerAjaxAsync,
            resetStatus
        }
    ];
};

export { useAjax };

export {
    ERROR,
    LOADED,
    LOADING,
    READYSTATE,
    STATUSCODE,
    UNINITIALIZED
} from './readyStates.js';
