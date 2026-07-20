const { program } = require('commander');
const moment = require('moment');
const { readFileSync, writeFileSync } = require('jsonfile');

const A_DAY = 'A';
const B_DAY = 'B';

let current_day = A_DAY;

function isWeekend(m) {
    return m.day() == 0 || m.day() == 6;
}

function isDateInList(list, m) {
    return list.includes(m.format('YYYY-MM-DD'));
}

function isTrackoutGeneral(trackouts, m) {
    let isInTrackout = false;

    trackouts.forEach((trackout) => {
        const start = moment(trackout.start);
        const end = moment(trackout.end);

        if (m.isSameOrAfter(start) && m.isSameOrBefore(end)) {
            isInTrackout = true;
        }
    });

    return isInTrackout;
}

program
    .requiredOption('-s, --start <date>')
    .requiredOption('-e, --end <date>')
    .requiredOption('-f, --file <file>')
    .option('-c, --current <A|B>');

program.parse();

const opts = program.opts();
const start = moment(opts.start);
const end = moment(opts.end);
const current = moment(start);
current_day = opts.current ?? current_day;

const schedule = readFileSync(opts.file);
const isTrackout = isTrackoutGeneral.bind(null, schedule.trackout);
const isHoliday = isDateInList.bind(null, schedule.holidays);
const isWorkday = isDateInList.bind(null, schedule.workdays);
const isVacation = isDateInList.bind(null, schedule.vacations);

do {
    if (isTrackout(current)) {
        current_day = current_day === A_DAY ? B_DAY : A_DAY;
    } else if (
        !isWeekend(current) &&
        !isWorkday(current) &&
        !isHoliday(current) &&
        !isVacation(current)
    ) {
        schedule.schedule[current.format('YYYY-MM-DD')] = current_day;
        current_day = current_day === A_DAY ? B_DAY : A_DAY;
    }

    current.add(1, 'days');
} while (current.isBefore(end));

writeFileSync(opts.file, schedule);
