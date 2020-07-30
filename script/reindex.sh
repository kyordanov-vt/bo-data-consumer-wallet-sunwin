#!/bin/bash

INDEX_SOURCE=$1
INDEX_DESTINATION=bk-$INDEX_SOURCE
echo ""
echo "Run reindex for $INDEX_SOURCE"

curl --location --request PUT "http://localhost:9200/$INDEX_DESTINATION"

curl --location --request PUT "http://localhost:9200/$INDEX_DESTINATION/_mapping/log" \
--header 'Content-Type: application/json' \
--data '{
 "dynamic": "false"
}'

# elasticdump \
#   --input=http://localhost:9200/$INDEX_SOURCE \
#   --output=http://localhost:9200/$INDEX_DESTINATION \
#   --limit=10000 \
#   --intervalCap=100 

curl --location --request POST "http://localhost:9200/_reindex?wait_for_completion=true" \
--header 'Content-Type: application/json' \
--data '{
  "source": {
    "index": "'$INDEX_SOURCE'"
  },
  "dest": {
    "index": "'$INDEX_DESTINATION'"
  }
}'


curl --location --request DELETE 'http://localhost:9200/'$INDEX_SOURCE

curl --location --request POST "http://localhost:9200/_reindex?wait_for_completion=true" \
--header 'Content-Type: application/json' \
--data '{
  "source": {
    "index": "'$INDEX_DESTINATION'"
  },
  "dest": {
    "index": "'$INDEX_SOURCE'"
  }
}'

curl --location --request DELETE 'http://localhost:9200/'$INDEX_DESTINATION

echo ""
echo "Done reindex $INDEX_SOURCE"