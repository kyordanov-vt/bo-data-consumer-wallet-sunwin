const config = require('../../config');
const _ = require('lodash');
const esClient = require('../../lib/elastic').getESClient();
const indicesNameService = require('../indices-name-service');
const telegram = require('../../lib/telegram');
const logger = require('../../lib/logger');
const moment = require('moment-timezone');
const { TIME_FRAME_FORMAT } = require('../../source/subscribe-constants');
const listPlayerLog = [];

let funcCommitMessage;
let isThreadProcessDataRunning;
let totalRunning = 0;
let forceProcess = false;

const CHESS_SERVICE_ID = [
  '7994'
];

const CHESS_TOP_WINNER_INDEX_PREFIX = 'chess-top-winner-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.MONTH;

const MYSQL_MAX_RUNNING_CONNECTION = config.TOP_WINNER_MAX_CONNECTION || 1;
const NB_PROCESS_MSG = config.TOP_WINNER_NB_PROCESS_MSG || 50;

const processData = (message, rawMsg) => {
  _collectTopWinner(message, rawMsg);
  _startThreadProcessData();
}

function stop(cb) {
  forceProcess = true;
  _startThreadProcessData();
  setTimeout(() => { _checkStatusHandler(cb); }, 0);
}

function start() {
  forceProcess = false;
}

function _checkStatusHandler(cb) {
  if (_.isEmpty(listPlayerLog) && totalRunning === 0) {
    logger.logInfo('Top winner handler stopped');
    if (_.isFunction(cb)) {
      cb();
    }
  } else {
    logger.logInfo(`Remaining data [length=%s]`, listPlayerLog.length);
    setTimeout(() => { _checkStatusHandler(cb); }, 2000);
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
  start,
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

    while (!_.isEmpty(listPlayerLog) && (listPlayerLog.length >= NB_PROCESS_MSG || forceProcess) && totalRunning < MYSQL_MAX_RUNNING_CONNECTION) {
      let listInsertPlayerlog = listPlayerLog.splice(0, NB_PROCESS_MSG);

      let groupByType = _.groupBy(listInsertPlayerlog, function (playerLog) {
        return playerLog.msg.logType;
      });

      totalRunning++;

      try {
        const failChessDataList = await functionInsertChessTopWinner(groupByType.chess);

        if (failChessDataList && failChessDataList.length > 0) {
          listPlayerLog.unshift(...failChessDataList);
        }

        funcCommitMessage(listInsertPlayerlog[listInsertPlayerlog.length - 1].rawMsg);
      } catch (err) {
        listPlayerLog.unshift(...listInsertPlayerlog);
        logger.logError(err);
      }

      totalRunning--;
    }

    isThreadProcessDataRunning = false;
  }

  return true;
}

function _collectTopWinner(message, rawMsg) {
  if (message.category === 'chess' || CHESS_SERVICE_ID.includes(message.serviceId)) {
    let playerLogChess = collectTopWinnerChess(message, rawMsg);
    listPlayerLog.push(playerLogChess);
  }
}

function collectTopWinnerChess(message = {}, rawMsg) {
  let playerLogChess = {};

  if (message) {
    const defaultTaxDetail = {
      win: 0,
      pieces: 0,
      theco: 0,
      total: 0,
    };

    const taxDetailVal = _.get(message, 'metaData.playerMoney.tax', null);
    const {
      serviceId = '',
      userId = '',
      userBrand = '',
      userType = '',
      totalBetAmount = 0,
      totalWinAmount = 0,
      totalWinloss = 0,
      tableType = '',
      displayName = '',
      sessionDurationTime = 0,
      sessionEndTime = 0,
      sessionStatus = '',
    } = message;

    const dt = moment(sessionEndTime).tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD');

    let taxDetail;
    if (!taxDetailVal) {
      let taxMoney = message.taxMoney|| 0;

      taxDetail = {
        ...defaultTaxDetail,
        total: Math.abs(taxMoney),
      };
    } else {
      taxDetail = {
        ...defaultTaxDetail,
        ...taxDetailVal,
      };
    }

    let countWin = 0;
    let countDraw = 0;
    let countLose = 0;

    if (sessionStatus === 'win') {
      countWin++;
    }

    if (sessionStatus === 'draw') {
      countDraw++;
    }

    if (sessionStatus === 'lose') {
      countLose++;
    }

    playerLogChess = {
      rawMsg,
      msg: {
        serviceId,
        userId,
        userBrand,
        userType,
        dt,
        totalBet: totalBetAmount,
        totalWin: totalWinAmount,
        totalWinLoss: totalWinloss,
        tableType,
        countWin,
        countDraw,
        countLose,
        displayName,
        lastUpdatedAt: sessionEndTime,
        timeLength: sessionDurationTime,
        logType: 'chess',
        taxDetail,
      }
    };
  }

  return playerLogChess;
}

async function functionInsertChessTopWinner(chessData) {
  if (chessData) {
    try {
      let buildChessData = buildChessESBulkData(chessData);
      let body = buildChessData.flatMap((data) => {
        return buildChessBulkCommand(data);
      });
      let response = await esClient.bulk({
        index: '',
        type: 'log',
        body,
      });

      const failDataList = handleBulkESReponse(response, chessData);
      return failDataList;
    } catch (err) {
      logger.logError('functionInsertChessTopWinner has error: %s', err.message);
      logger.logDebug('functionInsertChessTopWinner has error: %s', err);

      return chessData;
    }
  }
}

function handleBulkESReponse(response, collectDataList) {
  const failDataList = [];

  if (response.body.errors) {
    let errorList = [];

    response.body.items.forEach((item, idx) => { // item = { index : {status, error : {type, reason}}}
      let command = item.index || item.update;

      if (command && command.error) {
        if (command.error.type == 'es_rejected_execution_exception') { // over queue capacity, retry message
          failDataList.push(collectDataList[idx]);
        } else {
          errorList.push(command.error);
        }
      }
    });

    if (errorList.length > 0) {
      console.log(JSON.stringify(errorList));
      // telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Top winner migrate: Error bulk request ${JSON.stringify(errorList)}`);
    }
  }

  return failDataList;
}

function buildChessESBulkData(collectDataList) {
  let buildListBulkData = [];
  const script = `
            ctx._source.userBrand = params.userBrand;
            ctx._source.totalBet = (double) ctx._source.totalBet + (double) params.totalBet; 
            ctx._source.totalWin = (double) ctx._source.totalWin + (double) params.totalWin; 
            ctx._source.totalWinLoss = (double) ctx._source.totalWinLoss + (double) params.totalWinLoss; 
            ctx._source.count += 1; 
            ctx._source.countWin += params.countWin;
            ctx._source.countLose += params.countLose; 
            ctx._source.countDraw += params.countDraw; 
            ctx._source.sessionCount += 1;
            ctx._source.timeLength += params.sessionTimeLength;
            ctx._source.lastUpdatedAt = params.lastUpdatedAt;
            ctx._source.taxDetail.pieces += params.taxDetail.pieces;
            ctx._source.taxDetail.win += params.taxDetail.win;
            ctx._source.taxDetail.theco += params.taxDetail.theco;
            ctx._source.taxDetail.total += params.taxDetail.total;
        `;

  collectDataList.forEach(collectData => {
    collectData = collectData.msg;
    buildListBulkData.push({
      script: {
        source: script,
        lang: 'painless',
        params: {
          userBrand: collectData.userBrand,
          totalBet: collectData.totalBet,
          totalWin: collectData.totalWin,
          totalWinLoss: collectData.totalWinLoss,
          count: collectData.count,
          countWin: collectData.countWin,
          countLose: collectData.countLose,
          countDraw: collectData.countDraw,
          lastUpdatedAt: collectData.lastUpdatedAt,
          sessionTimeLength: collectData.timeLength,
          taxDetail: collectData.taxDetail,
        },
      },
      upsert: {
        serviceId: collectData.serviceId,
        userId: collectData.userId,
        userBrand: collectData.userBrand,
        userType: !collectData.userType ? 'user' : collectData.userType.toLowerCase(),
        dt: collectData.dt,
        totalBet: collectData.totalBet,
        totalWin: collectData.totalWin,
        totalWinLoss: collectData.totalWinLoss,
        tableType: collectData.tableType,
        count: 1,
        countWin: collectData.countWin,
        countLose: collectData.countLose,
        countDraw: collectData.countDraw,
        displayName: collectData.displayName,
        lastUpdatedAt: collectData.lastUpdatedAt,
        sessionCount: 1,
        timeLength: collectData.timeLength,
        taxDetail: collectData.taxDetail,
      }
    });
  });

  return buildListBulkData;
}

function buildChessBulkCommand(data) {
  const lastUpdatedAt = _.get(data, 'upsert.lastUpdatedAt', 0) || 0;
  const serviceId = _.get(data, 'upsert.serviceId', '') || '';
  const tableType = _.get(data, 'upsert.tableType', '') || '';
  const userId = _.get(data, 'upsert.userId', '') || '';

  let index = indicesNameService.buildIndexName(CHESS_TOP_WINNER_INDEX_PREFIX, lastUpdatedAt, INDEX_TIME_FRAME_FORMAT);
  let id = `${serviceId}-${tableType}-${userId}`;

  return [
    {
      update: {
        _index: index,
        _id: id,
      }
    },
    data,
  ];
}
