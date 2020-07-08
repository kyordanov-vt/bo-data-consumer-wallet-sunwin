#!/bin/bash

pm2 start src/index-fish.js --name tracking-fish-result
pm2 start src/index-rng.js --name tracking-rng-result
pm2 start src/index-slot.js --name tracking-slot-result
pm2 start src/index-wallet.js --name tracking-wallet-ticket
pm2 start src/index-scheduler.js --name tracking-scheduler
pm2 start src/index-dealer.js --name tracking-dealer-result
