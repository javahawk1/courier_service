const express = require("express")
const cors = require("cors")
const config = require("config")
const sequelize = require("./config/db")
const cookieParser = require("cookie-parser");
const logger = require("./services/logger.service")

const app = express()

app.use(express.json())
app.use(cors())
app.use(cookieParser());

const mainRouter = require("./routes")
const errorHandling = require("./middlewares/error/error.handling")

app.get("/", (req, res) => {
  res.send({"message": "server ishlayapti"})
})

app.use("/api", mainRouter)

app.use(errorHandling)

const PORT = config.get("port") || 3001

async function start() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });

    app.listen(PORT, () => {
      logger.info(`Server started at port: ${PORT}`);
    })
  } catch (err) {
    logger.error('Unable to start server:', {
      error: err.message,
      stack: err.stack
    });
    process.exit(1);
  }
}

start()
