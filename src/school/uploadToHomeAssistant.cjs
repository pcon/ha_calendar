const { program } = require('commander');
const { readFileSync } = require('jsonfile');
const request = require('sync-request');
const moment = require('moment');

function getMultiDayEvent(calendar, start_day, end_day, type) {
    return {
        entity_id: calendar,
        summary: type,
        start_date: start_day,
        end_date: end_day
    };
}

function getSingleDayEvent(calendar, day, type) {
    const day_next = moment(day).add(1, 'day');

    return getMultiDayEvent(calendar, day, day_next.format('YYYY-MM-DD'), type);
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
    .requiredOption('-s, --server <url>')
    .requiredOption('-t, --token <token>');

program.parse();

const opts = program.opts();
const schedule = readFileSync(opts.file);
const calendar = opts.calendar;
const server = opts.server;
const token = opts.token;

const getSingleDayEvent_bound = getSingleDayEvent.bind(null, calendar);
const getMultiDayEvent_bound = getMultiDayEvent.bind(null, calendar);
const createEvent_bound = createEvent.bind(null, server, token);

Object.keys(schedule.schedule).forEach((day) => {
    const type = schedule.schedule[day];
    const event = getSingleDayEvent_bound(day, type);
    createEvent_bound(event);
});

schedule.workdays.forEach((day) => {
    const type = 'Track Out';
    const event = getSingleDayEvent_bound(day, type);
    createEvent_bound(event);
});

schedule.holidays.forEach((day) => {
    const type = 'Track Out';
    const event = getSingleDayEvent_bound(day, type);
    createEvent_bound(event);
});

schedule.trackout.forEach((trackout) => {
    const type = 'Track Out';
    const start = trackout.start;
    const end = moment(trackout.end).add(1, 'day').format('YYYY-MM-DD');
    const event = getMultiDayEvent_bound(start, end, type);
    createEvent_bound(event);
});
