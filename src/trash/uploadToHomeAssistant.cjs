const { program, Option } = require('commander');
const { readFileSync } = require('jsonfile');
const request = require('sync-request');
const moment = require('moment');

function getEvent(calendar, start_time, type) {
    const end_time = moment(start_time).add(30, 'minutes');

    return {
        entity_id: calendar,
        summary: type,
        start_date_time: start_time,
        end_date_time: end_time.format('YYYY-MM-DD HH:mm:ss')
    };
}

function createEvent(server, token, event) {
    const res = request(
        'POST',
        `${server}/api/services/calendar/create_event`,
        {
            json: event,
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    if (res.statusCode >= 300) {
        console.log(res.getBody());
    }
}

program
    .requiredOption('-f, --file <file>')
    .requiredOption('-c, --calendar <calendar>')
    .addOption(new Option('-s, --server <url>').env('HA_SERVER'))
    .addOption(new Option('-t, --token <token>').env('HA_TOKEN'));

program.parse();

const opts = program.opts();
const schedule = readFileSync(opts.file);
const calendar = opts.calendar;
const server = opts.server;
const token = opts.token;

const getEvent_bound = getEvent.bind(null, calendar);
const createEvent_bound = createEvent.bind(null, server, token);

Object.keys(schedule.schedule).forEach((day) => {
    const type = schedule.schedule[day];
    const event = getEvent_bound(day, type);
    createEvent_bound(event);
});
