#!/bin/bash
set -e -x

echo ############

rm -rf package-lock.json node_modules

npm i


if [ -d "dist" ]; then 

    rm -rf dist 

fi

npm run build
npm pack


echo  "\033[33;5;7mYour component has been successfully built 😄\033[0m"