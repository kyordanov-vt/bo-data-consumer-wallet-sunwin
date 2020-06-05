# Consumer

This consumer is to receiving data from kafka, then analyze it before storing to postgres.

Version: 1.0.0

Latest date: 2020-06-06

#### POSTGRES

Create table parition by these following scripts:

* fish-by-month.sql
* rng-by-month.sql
* slot-by-month.sql
* slot-detail-by-month.sql

#### Start consumers

* Install package dependencies: `npm i` or `yarn`
* Create and your environment variables: `cp dist.env .env`
* Start consumers:
 * `pm2 start src/index-fish.js --name tracking-fish-result`
 * `pm2 start src/index-rng.js --name tracking-rng-result`
 * `pm2 start src/index-slot.js --name tracking-slot-result`

#### Reload consumer

Only run the following script to reload app.
The 'Successfully reload app.' message will be printed until these remaining messages are handled.

* `sh reload-app-fish.sh`
* `sh reload-app-rng.sh`
* `sh reload-app-slot.sh`

#### Stop consumer

* Please reload consumer before stopping it (make sure these remaining messages are handled)
* `pm2 stop tracking-fish-result`
