const { readFileSync } = require('jsonfile');
const { resolve, dirname } = require('path');

const CONFIG_FILE = 'config.json';

function getDefault() {
    return {
        home_assistant: {
            server: undefined,
            token: undefined
        }
    };
}

function getConfig() {
    try {
        return readFileSync(
            resolve(dirname(require.main.filename), '../../', CONFIG_FILE)
        );
    } catch {
        return getDefault();
    }
}

module.exports = {
    getConfig: getConfig
};
