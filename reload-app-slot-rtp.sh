#!/bin/bash

# stop consumer & tracking game result
# then pm2 auto reload app
# config file .env CARD_SERVER_PORT
curl http://localhost:3060/reload
