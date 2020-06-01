const express = require('express');
const app = express();

module.exports = ({ serverPort, subscribeLog }) => {
  app.get('/reload', (req, res) => {
    console.error('Stopping consumer & tracking game result');

    subscribeLog.stop(() => {
      console.error('Successfully reload app.');
      res.send('Successfully reload app.');
      process.exit();
    });
  })

  app.listen(serverPort, () => {
    console.log(`Server running on port ${serverPort}`);
  });
};
