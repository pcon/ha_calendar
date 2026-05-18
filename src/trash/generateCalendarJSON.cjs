const { program, Option } = require('commander');
const moment = require('moment');
const { writeFileSync } = require('jsonfile');

const TRASH = 'Trash';
const RECYCLING = 'Trash & Recycling';
const A_DAY = 'A';
const B_DAY = 'B';

program
    .addOption(new Option('-y, --year <year>').default(moment().year()))
    .addOption(
        new Option('-d, --day <dayOfWeek>')
            .choices([
                'Sunday',
                'Monday',
                'Tuesday',
                'Wednesday',
                'Thursday',
                'Friday',
                'Saturday'
            ])
            .default(0)
    )
    .requiredOption('-f, --file <file>')
    .addOption(
        new Option('-s, --starting <A|B>')
            .choices([A_DAY, B_DAY])
            .default(A_DAY)
    )
    .addOption(
        new Option('-w, --week <A|B>').choices([A_DAY, B_DAY]).default(A_DAY)
    )
    .addOption(new Option('-t, --time <time>').default('06:00:00'));

program.parse();

const opts = program.opts();
const year = opts.year;
const dayOfWeek = opts.day;
const week = opts.week;
const outputFile = opts.file;
const time = opts.time;

let current_day = opts.starting;

let current = moment(`${year}-01-01 ${time}`);
let start = moment(current).day(dayOfWeek);

if (start.isBefore(current)) {
    current = moment(start.add(1, 'week'));
    current_day = current_day === A_DAY ? B_DAY : A_DAY;
}

const schedule = { schedule: {} };

do {
    schedule.schedule[current.format('YYYY-MM-DD HH:mm:ss')] =
        current_day === week ? RECYCLING : TRASH;

    current.add(1, 'week');
    current_day = current_day === A_DAY ? B_DAY : A_DAY;
} while (start.isSame(current, 'year'));

const json_opts = { spaces: 2 };
writeFileSync(outputFile, schedule, json_opts);
