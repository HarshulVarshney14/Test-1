#!/bin/bash
set -e -x

echo ############

rm -rf package-lock.json

rm -rf node_modules

rm -rf dist 

npm i

npm run build
npm pack


echo  "\033[33;5;7mYour component has been successfully built 😄\033[0m"