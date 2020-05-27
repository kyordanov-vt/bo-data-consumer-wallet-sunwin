const _ = require('lodash');
const slotHandler = require('./slot-handler');
const rngHandler = require('./rng-handler');
const fishHandler = require('./fish-handler');

const SERVICE_HANDLERS = [
  { prefix: 'kts_9',      handler: slotHandler.processData },
  { prefix: 'ktmn_5999',  handler: slotHandler.processData },
  { prefix: 'ktrng_3',    handler: rngHandler.processData  },
  { prefix: 'ktmn_5998',  handler: rngHandler.processData  },
  { prefix: 'ktf_1',      handler: fishHandler.processData },
];

/**
 * This method will be invoked when there is a new game result data from kafka
 *
 * @param gameresult {Object} The gameresult object
 */
const processData = (gameresult) => {
  const handler = _getHandlerByService(gameresult.service);

  if (_.isFunction(handler)) {
    handler(gameresult);
  } else {
    // console.error(`Unsupported handler gameresult [service=${gameresult.service}]`);
  }
}

const stop = (cb) => {
  let isSlotStopped = false;
  let isRNGStopped = false;
  let isFishStopped = false;

  const checkStatusHandlers = () => {
    if (isSlotStopped && isRNGStopped && isFishStopped && _.isFunction(cb)) {
      cb();
    }
  };

  slotHandler.stop(() => { isSlotStopped = true; checkStatusHandlers(); });
  rngHandler.stop(() => { isRNGStopped = true; checkStatusHandlers(); });
  fishHandler.stop(() => { isFishStopped = true; checkStatusHandlers(); });
};

module.exports = {
  processData,
  stop,
};

/**
 * @param service {String} The service id with prefix: kts_ | krng_ | ktf_ | ktmn_
 */
function _getHandlerByService(service = '') {
  const serviceHandler = SERVICE_HANDLERS.find(sh => service.startsWith(sh.prefix));
  return serviceHandler ? serviceHandler.handler : null;
}
