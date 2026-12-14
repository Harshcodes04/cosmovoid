const astronomy = require("astronomy-engine");
const calendar = import("../../../shared/sky.mjs").then(({ createCalendar }) => createCalendar(astronomy));

exports.getSkyEvents = async (now) => (await calendar)(now);
