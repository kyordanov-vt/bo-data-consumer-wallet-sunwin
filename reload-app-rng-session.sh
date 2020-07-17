#!/bin/bash

# stop consumer & tracking game result
# then pm2 auto reload app
# config file .env RNG_SESSION_SERVER_PORT
curl http://localhost:3011/reload
