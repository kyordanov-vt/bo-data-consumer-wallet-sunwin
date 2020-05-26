#!/bin/bash

# stop consumer & tracking game result
# then pm2 auto reload app
# the port 3000 is exposed in src/index.js
curl http://localhost:3000/reload
