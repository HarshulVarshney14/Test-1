if [ -d "build" ]; then 
    
    rm -rf build 

fi

rm -rf package-lock.json node_modules

npm i

npm run build
