#!/bin/bash

pm2 start src/index-fish.js --name tracking-fish-result
pm2 start src/index-rng.js --name tracking-rng-result
pm2 start src/index-rng-session.js --name tracking-rng-session-result
pm2 start src/index-slot.js --name tracking-slot-result
pm2 start src/index-wallet.js --name tracking-wallet-ticket
pm2 start src/index-card.js --name tracking-card-result
pm2 start src/index-slot-rtp.js --name tracking-slot-rtp-result
pm2 start src/index-notify-message.js --name tracking-notify-message-result

