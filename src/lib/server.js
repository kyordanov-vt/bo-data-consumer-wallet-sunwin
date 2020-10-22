const express = require('express');
const app = express();

module.exports = (serverPort) => {
  const listSubscribeLog = [];
  
    app.get('/reload', async (req, res) => {
      console.error('Stopping consumer & tracking game result');
      
      await Promise.all(
        listSubscribeLog.map( (subscribeLog) => {
          return new Promise( (resolve) => {
            subscribeLog.stop(resolve);
          })
        })
      )

      res.send("OK\n");
      setTimeout(() => {
        process.exit();
      }, 2000);
    })
  
    app.listen(serverPort, () => {
      console.log(`Server running on port ${serverPort}`);
    });
  
    return {
      addHandler : (subscribeLog) => {
        listSubscribeLog.push(subscribeLog);
      }
  }
}
