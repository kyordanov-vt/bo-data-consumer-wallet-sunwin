#!/bin/bash

# stop consumer & tracking game result
# then pm2 auto reload app
# config file .env BATTLE_SESSION_SERVER_PORT
curl http://localhost:3080/reload
