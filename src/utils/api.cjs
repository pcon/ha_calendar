const request = require('sync-request');
const { URL } = require('url');

function headers(ha_config, data) {
    const headers = {
        headers: {
            Authorization: `Bearer ${ha_config.token}`
        }
    };

    if (data) {
        headers.json = data;
    }

    return headers;
}

function get(ha_config, uri, parameters) {
    const get_url = new URL(`${ha_config.server}${uri}`);
    get_url.search = parameters;

    const res = request('GET', get_url.toString(), headers(ha_config));

    if (res.statusCode >= 300) {
        console.log(res.getBody());
        throw 'Unable to get URL';
    }

    return JSON.parse(res.getBody('utf8'));
}

function post(ha_config, uri, data) {}

module.exports = {
    get: get,
    post: post
};
