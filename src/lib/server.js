const express = require('express');
const bodyParser = require('body-parser');
const app = express();

app.use(bodyParser.json());
app.use(express.json({ limit: '10mb' }));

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

    app.post('/sendMessage', async (req, res) => {
      const listMessage = req.body;
      console.log('Manual process message:', JSON.stringify(listMessage));

      if(listMessage && listMessage.length > 0) {
        listMessage.forEach(message => {
            listSubscribeLog.forEach( (subscribeLog) => {
              if (subscribeLog.sendMessage) {
                subscribeLog.sendMessage(message);
              }
            })
        });
      }
      res.send("OK\n");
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
