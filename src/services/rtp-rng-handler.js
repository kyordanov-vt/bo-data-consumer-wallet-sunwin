/**
 * Note: This file was not used due to use top winner to calculate RTP RNG.
 */
const config = require("../config");
const logger = require("../lib/logger");

const TABLE_NAME = "rtp_rng_report";
const mysqlPool = require("../lib/mysql-top-winner-pool-client");

const listPlayerLog = [];
let funcCommitMessage;
let isThreadProcessDataRunning;
let totalRunning = 0;
let forceProcess = false;

const MYSQL_MAX_RUNNING_CONNECTION = config.RNG_RTP_MAX_CONNECTION || 1;
const NB_PROCESS_MSG = config.RNG_RTP_NB_PROCESS_MSG || 50;

const processData = (message, rawMsg) => {
  logger.logDebug(`Received new rngResult %j`, message);
  _collectRTP_RNG(message, rawMsg);
  _startThreadProcessData();
};

function stop(cb) {
  forceProcess = true;
  _startThreadProcessData();
  setTimeout(() => {
    _checkStatusHandler(cb);
  }, 0);
}
function _checkStatusHandler(cb) {
  if (_.isEmpty(listPlayerLog) && totalRunning === 0) {
    logger.logInfo("RNG rtp handler stopped");
    if (_.isFunction(cb)) {
      cb();
    }
  } else {
    logger.logInfo(`Remaining data [length=%s]`, listPlayerLog.length);
    setTimeout(() => {
      _checkStatusHandler(cb);
    }, 2000);
  }
}
function getNbOfMessages() {
  return listPlayerLog.length;
}

function setCommitMessage(func) {
  funcCommitMessage = func;
}

function setEmitErrorMessage(func) {
  funcEmitErrorMessage = func;
}

module.exports = {
  processData,
  stop,
  getNbOfMessages,
  setCommitMessage,
  setEmitErrorMessage,
};

/**
 * Start a thread to process data
 */
async function _startThreadProcessData() {
  if (!isThreadProcessDataRunning) {
    isThreadProcessDataRunning = true;

    while (
      !_.isEmpty(listPlayerLog) &&
      (listPlayerLog.length >= NB_PROCESS_MSG || forceProcess) &&
      totalRunning < MYSQL_MAX_RUNNING_CONNECTION
    ) {
      let listInsertPlayerlog = listPlayerLog.splice(0, NB_PROCESS_MSG);

      let helper = {};
      for (let i = 0; i < listInsertPlayerlog.length; i++) {
        const betInfo = listInsertPlayerlog[i].msg;
        let key = `${betInfo.serviceId}-${betInfo.userType}-${betInfo.gateId}`;

        if (!helper[key]) {
          helper[key] = Object.assign({}, betInfo);
        } else {
          helper[key].totalBet += betInfo.totalBet;
          helper[key].totalWin += betInfo.totalWin;
          helper[key].users += betInfo.users;
          helper[key].userWin += betInfo.userWin;
          helper[key].userLost += betInfo.userLost;
        }
      }

      let playerListQuery = [];

      Object.keys(helper).forEach((key) => {
        const data = helper[key];
        playerListQuery.push(
          `('${data.serviceId}','${data.exServiceId}','${data.userType}','${data.gateId}','${data.totalBet}','${data.totalWin}','${data.users}','${data.userWin}','${data.userLost}')`
        );
      });

      totalRunning++;

      mysqlPool.getConnection((error, connection) => {
        if (error) {
          totalRunning--;
          listPlayerLog.push(...listInsertPlayerlog);
          console.error(error);
          connection.release();
          _startThreadProcessData();
        } else {
          try {
            const query = `insert into ${TABLE_NAME} (service_id,ex_service_id,user_type,gate_id,total_bet,total_win,users,user_win,user_lost) Values${playerListQuery.join(
              ","
            )} ON DUPLICATE KEY UPDATE total_bet = values(total_bet)+ total_bet, total_win = values(total_win) + total_win, users = values(users) + users, user_win = values(user_win) + user_win, user_lost = values(user_lost) + user_lost`;

            logger.logInfo(query);

            connection.query(query, function (error, results, fields) {
              if (error) throw error;
            });

            logger.logInfo("Insert or update successfully.");
            funcCommitMessage(
              listInsertPlayerlog[listInsertPlayerlog.length - 1].rawMsg
            );
          } catch (err) {
            listPlayerLog.push(...listInsertPlayerlog);
            console.log(err);
          } finally {
            connection.release();
            totalRunning--;
            _startThreadProcessData();
          }
        }
      });
    }

    isThreadProcessDataRunning = false;
  }

  return true;
}

function _collectRTP_RNG(message, rawMsg) {
  if (
    message.logInfo &&
    message.logInfo.result &&
    message.logInfo.result.playerLogs &&
    Array.isArray(message.logInfo.result.playerLogs) &&
    message.logInfo.result.playerLogs.length > 0
  ) {
    const { playerLogs } = message.logInfo.result;

    for (let i = 0; i < playerLogs.length; i++) {
      if (
        playerLogs[i].betInfos &&
        Array.isArray(playerLogs[i].betInfos) &&
        playerLogs[i].betInfos.length > 0
      ) {
        const { betInfos } = playerLogs[i];

        for (let j = 0; j < betInfos.length; j++) {
          const isWin = betInfos[j].moneyWin > 0;
          listPlayerLog.push({
            rawMsg,
            msg: {
              exServiceId: message.service,
              serviceId: message.internal,
              userType:
                (playerLogs[i].playerType &&
                  playerLogs[i].playerType.toLowerCase()) ||
                "user",
              gateId: betInfos[j].gate,
              totalBet: betInfos[j].moneyBet,
              totalWin: betInfos[j].moneyWin,
              users: 1,
              userWin: isWin ? 1 : 0,
              userLost: isWin ? 0 : 1,
            },
          });
        }
      }
    }
  }
}
