# Consumer

This consumer is to receiving data from kafka, then analyze it before storing to postgres.

Version: 1.0.0

Latest date: 2020-06-06

#### Requirements

* Postgres server version 11+

#### POSTGRES

Please create table parition by these following scripts (directory `/db-script`):

* fish-by-month.sql
* rng-by-month.sql
* slot-by-month.sql
* slot-detail-by-month.sql

#### Start consumers

* Install package dependencies: `npm i` or `yarn`
* Create and update your environment variables: `cp dist.env .env`
* Start all consumers by command: `sh start-pm2.sh`

#### Reload consumer

You shall run the following script to reload app.
The 'Successfully reload app.' message will be printed until these remaining messages are handled.

* `sh reload-app-fish.sh`
* `sh reload-app-rng.sh`
* `sh reload-app-slot.sh`

#### Stop consumer

* Please reload consumer before stopping it (make sure these remaining messages are handled)
* `pm2 stop tracking-fish-result`
