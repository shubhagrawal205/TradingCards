fx_version 'cerulean'
game 'gta5'
lua54 'yes'

author 'TradingCards'
description 'Trading card packs, collection persistence, and binder NUI'
version '1.0.0'

shared_scripts {
    'config.lua',
}

client_scripts {
    'client/main.lua',
}

server_scripts {
    'server/storage.lua',
    'server/main.lua',
}

ui_page 'html/index.html'

files {
    'data/collections.json',
    'html/index.html',
    'html/**/*',
}
