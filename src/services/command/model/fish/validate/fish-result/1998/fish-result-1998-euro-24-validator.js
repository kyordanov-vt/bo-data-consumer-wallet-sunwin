const TITLE_ERROR = 'Fish1998EuroMessageKafkaValidator Error: ';
class Fish1998EuroMessageKafkaValidator {
    static validate(messageKafka) {
        if (!messageKafka) {
          return false;
        }
        if (messageKafka.requestType == 'ExchangeRewards1998Euro24') {
          // check exit info
          if (!messageKafka.logInfo.result.eventInfo.info) {
            return false;
          }
          messageKafka.logInfo.result.eventInfo.info.forEach(info => {
            // check exit each field
            if (!info.id) {
              throw new Error(TITLE_ERROR + 'fish.log.result.eventInfo.info[].id is required');
            }
            if (!info.count) {
              throw new Error(TITLE_ERROR + 'fish.log.result.eventInfo.info[].count is required');
            }
            if (!info.amount) {
              throw new Error(TITLE_ERROR + 'fish.log.result.eventInfo.info[].amount is required');
            }
            // item empty is error
            if (!info.items) {
              throw new Error(TITLE_ERROR + 'fish.log.result.eventInfo.info[].items is required');
            } else {
              if (info.items.length == 0) {
                throw new Error(TITLE_ERROR + 'fish.log.result.eventInfo.info[].items is empty');
              }
            }
      
          });
          let sumReduce = messageKafka.logInfo.result.eventInfo.info.reduce((acc, info) => acc + info.amount, 0);
          if (sumReduce != messageKafka.logInfo.result.winAmount) {
            return false;
          }
          return true;
        }
        if(messageKafka.requestType == '1998EuroCommand') {
          if (!messageKafka.logInfo.result.eventInfo) {
            return false;
          }
          if (!messageKafka.logInfo.result.eventInfo.eventId) {
            return false;
          }
          if (!messageKafka.logInfo.result.eventInfo.itemId) {
            return false;
          }
          if (!messageKafka.logInfo.result.eventInfo.level) {
            return false;
          }

          return true;

        }
      return true;
      
    }
}


module.exports = Fish1998EuroMessageKafkaValidator;