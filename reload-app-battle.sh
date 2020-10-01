#!/bin/bash

# stop consumer & tracking game result
# then pm2 auto reload app
# config file .env BATTLE_SERVER_PORT
curl http://localhost:3070/reload
