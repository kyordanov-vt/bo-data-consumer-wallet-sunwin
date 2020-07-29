#!/bin/bash

# stop consumer & tracking game result
# then pm2 auto reload app
# config file .env TOP_WINNER_SERVER_PORT
curl http://localhost:3050/reload
