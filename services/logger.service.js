const { createLogger, format, transports } = require("winston")
const { combine, timestamp, label, printf, prettyPrint } = format

const myFormat = printf(({ level, message, label, timestamp }) => {
  return `${timestamp} [${label}] ${level}: ${message}` // ✅ Fixed: level instead of duplicate label
})

const logger = createLogger({
  format: combine(label({ label: "Courier Service" }), timestamp(), myFormat, prettyPrint()),
  transports: [
    new transports.Console({ level: "debug" }),
    new transports.File({filename: "./log/error.log", level: "error"}),
    new transports.File({filename: "./log/combine.log", level: "info"})
  ]
})

module.exports = logger