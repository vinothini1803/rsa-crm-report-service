import { Sequelize } from "sequelize";

//Read data from env file
const mysqlHost = process.env.MYSQL_HOST;
const mysqlDatabase = process.env.MYSQL_DATABASE;
const userDB = process.env.MYSQL_USER_DATABASE;
const caseDB = process.env.MYSQL_CASE_DATABASE;
const masterDB = process.env.MYSQL_MASTER_DATABASE;
const mysqlUsername = process.env.MYSQL_USER;
const mysqlPassword = process.env.MYSQL_PASSWORD;
const mysqlPort =
  typeof process.env.MYSQL_DB_PORT == "number" ? process.env.MYSQL_DB_PORT : 0;

//Database connection with Sequelize;
export const sequelize = new Sequelize(
  `${mysqlDatabase}`,
  `${mysqlUsername}`,
  mysqlPassword,
  {
    host: mysqlHost,
    dialect: "mysql",
    port: mysqlPort,
    logging: false,
    timezone: "+05:30", //For writing to database
  }
);

//USER DATABASE
export const userSequelize = new Sequelize(
  `${userDB}`,
  `${mysqlUsername}`,
  mysqlPassword,
  {
    host: mysqlHost,
    dialect: "mysql",
    port: mysqlPort,
    logging: false,
    timezone: "+05:30", //For writing to database
  }
);

// CASE MANAGEMENT DATABASE
export const caseSequelize = new Sequelize(
  `${caseDB}`,
  `${mysqlUsername}`,
  mysqlPassword,
  {
    host: mysqlHost,
    dialect: "mysql",
    port: mysqlPort,
    logging: false,
    timezone: "+05:30", //For writing to database
  }
);

// MASTER DATABASE
export const masterSequelize = new Sequelize(
  `${masterDB}`,
  `${mysqlUsername}`,
  mysqlPassword,
  {
    host: mysqlHost,
    dialect: "mysql",
    port: mysqlPort,
    logging: false,
    timezone: "+05:30", //For writing to database
  }
);

//Export the Sequelize with database connection;
module.exports = {
  sequelize,
  userSequelize,
  caseSequelize,
  masterSequelize,
};
