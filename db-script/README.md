

# Create scripts

Fish: fish-by-month.sql
RNG: rng-by-month.sql
Slot: slot-by-month.sql and slot-detail-by-month.sql

# Create trigger function insert/update
https://www.postgresql.org/docs/9.2/plpgsql-trigger.html
https://stackoverflow.com/questions/7019831/bulk-batch-update-upsert-in-postgresql

# Automatically create table partition
https://read.acloud.guru/how-to-partition-dynamically-in-postgresql-ce3acbaef66c
A diff point is we are using timestamp as integer (e.g. 1590969600000), so your query must be
`
 select * from table_primary
 where timestamp::double precision between 1590969600000 AND 1593561599999
`