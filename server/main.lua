local byRarity = {}
local byId = {}

local function rebuildIndexes()
    byRarity = {}
    byId = {}
    for _, c in ipairs(Config.Cards) do
        byId[c.cardId] = c
        local r = c.rarity
        byRarity[r] = byRarity[r] or {}
        table.insert(byRarity[r], c)
    end
end

rebuildIndexes()

AddEventHandler('onResourceStart', function(res)
    if res ~= GetCurrentResourceName() then return end
    print('^2[tradingcards]^0 Ready — commands: /tradingcards_binder, /tradingcards_pack')
end)

local rarityRollOrder = { 'common', 'rare', 'epic', 'legendary' }

--- @return string
local function rollRarity()
    local roll = math.random(1, 100)
    local acc = 0
    for _, r in ipairs(rarityRollOrder) do
        local w = Config.RarityWeights[r] or 0
        acc = acc + w
        if roll <= acc then
            return r
        end
    end
    return 'common'
end

--- @param rarity string
--- @return table
local function randomCardDefForRarity(rarity)
    local pool = byRarity[rarity]
    if pool and #pool > 0 then
        return pool[math.random(#pool)]
    end
    -- Fallback if pool empty
    return Config.Cards[math.random(#Config.Cards)]
end

--- @return string
local function makeInstanceId()
    local out = {}
    for i = 1, 24 do
        out[i] = string.format('%x', math.random(0, 15))
    end
    return table.concat(out)
end

--- @param src number
--- @return string
local function primaryIdentifier(src)
    local ids = GetPlayerIdentifiers(src)
    for _, id in ipairs(ids) do
        if id:sub(1, 8) == 'license:' then return id end
    end
    for _, id in ipairs(ids) do
        if id:sub(1, 6) == 'fivem:' then return id end
    end
    if ids[1] then return ids[1] end
    return 'src:' .. tostring(src)
end

--- @param def table
--- @return table
local function cardPayloadFromDef(def, instanceId, isDuplicate)
    return {
        cardId = def.cardId,
        name = def.name,
        imageUrl = def.imageUrl,
        rarity = def.rarity,
        description = def.description,
        instanceId = instanceId,
        isDuplicate = isDuplicate and true or false,
    }
end

--- @param row table
--- @param cardId string
local function markPendingNew(row, cardId)
    local found = false
    for _, id in ipairs(row.pendingNew) do
        if id == cardId then found = true break end
    end
    if not found then
        table.insert(row.pendingNew, cardId)
    end
end

--- @param packKey string|nil
local function generatePack(packKey)
    packKey = packKey or 'default'
    local profile = Config.Packs[packKey] or Config.Packs.default
    local n = math.random(Config.PackSizeMin, Config.PackSizeMax)
    local out = {}
    for _ = 1, n do
        local rarity = rollRarity()
        local def = randomCardDefForRarity(rarity)
        table.insert(out, def)
    end
    return out, profile.label or 'Card Pack'
end

--- Default catalog (pack pool / static cards)
local function defaultCatalogForNui()
    local list = {}
    for _, c in ipairs(Config.Cards) do
        list[#list + 1] = {
            cardId = c.cardId,
            name = c.name,
            imageUrl = c.imageUrl,
            rarity = c.rarity,
            description = c.description,
        }
    end
    return list
end

--- @param row table
--- @param cardId string
--- @return table|nil
local function getCardDef(row, cardId)
    local def = byId[cardId]
    if def then return def end
    for _, cc in ipairs(row.customCards or {}) do
        if cc.cardId == cardId then return cc end
    end
    return nil
end

--- Merged catalog for binder: static cards + this player's custom templates
local function buildCatalogForPlayer(identifier)
    local list = defaultCatalogForNui()
    local row = StorageGetPlayer(identifier)
    for _, cc in ipairs(row.customCards or {}) do
        list[#list + 1] = {
            cardId = cc.cardId,
            name = cc.name,
            imageUrl = cc.imageUrl,
            rarity = cc.rarity,
            description = cc.description,
            isCustom = true,
        }
    end
    return list
end

--- @param row table
local function collectionForNui(row)
    local items = {}
    for cardId, count in pairs(row.counts) do
        local def = getCardDef(row, cardId)
        if def and count > 0 then
            local isNew = false
            for _, pid in ipairs(row.pendingNew) do
                if pid == cardId then isNew = true break end
            end
            items[#items + 1] = {
                cardId = cardId,
                count = count,
                isNew = isNew,
            }
        end
    end
    table.sort(items, function(a, b)
        return a.cardId < b.cardId
    end)
    return items
end

--- @param src number
local function binderPayloadForSource(src)
    local identifier = primaryIdentifier(src)
    local row = StorageGetPlayer(identifier)
    return {
        catalog = buildCatalogForPlayer(identifier),
        collection = collectionForNui(row),
        binderOrder = row.binderOrder,
        theme = Config.RarityTheme,
    }
end

local function trimStr(s)
    if type(s) ~= 'string' then return '' end
    return (s:gsub('^%s+', ''):gsub('%s+$', ''))
end

local function isValidHttpUrl(s)
    if type(s) ~= 'string' then return false end
    if #s > 2048 then return false end
    local lower = s:lower()
    return lower:sub(1, 7) == 'http://' or lower:sub(1, 8) == 'https://'
end

--- @param src number
--- @param packKey string|nil
local function performOpenPack(src, packKey)
    local identifier = primaryIdentifier(src)
    local defs, packLabel = generatePack(packKey)
    local row = StorageGetPlayer(identifier)

    local cards = {}
    for _, def in ipairs(defs) do
        local prev = row.counts[def.cardId] or 0
        local isDup = prev > 0
        row.counts[def.cardId] = prev + 1
        if prev == 0 then
            markPendingNew(row, def.cardId)
        end
        local inst = makeInstanceId()
        cards[#cards + 1] = cardPayloadFromDef(def, inst, isDup)
    end

    StorageSave()

    TriggerClientEvent('tradingcards:client:packResult', src, {
        packLabel = packLabel,
        cards = cards,
        theme = Config.RarityTheme,
    })
end

RegisterNetEvent('tradingcards:server:openPack', function(packKey)
    performOpenPack(source, packKey)
end)

RegisterNetEvent('tradingcards:server:getBinder', function()
    local src = source
    TriggerClientEvent('tradingcards:client:binderData', src, binderPayloadForSource(src))
end)

RegisterNetEvent('tradingcards:server:createCard', function(payload)
    local src = source
    local identifier = primaryIdentifier(src)
    local row = StorageGetPlayer(identifier)

    local function fail(msg)
        TriggerClientEvent('tradingcards:client:createCardResult', src, {
            ok = false,
            error = msg,
        })
    end

    if type(payload) ~= 'table' then
        fail('Invalid request.')
        return
    end

    local name = trimStr(payload.name)
    local imageUrl = trimStr(payload.imageUrl)
    local descRaw = payload.description
    local description = type(descRaw) == 'string' and trimStr(descRaw) or ''

    if name == '' or #name > 80 then
        fail('Card name is required (max 80 characters).')
        return
    end
    if not isValidHttpUrl(imageUrl) then
        fail('Image URL must start with http:// or https://')
        return
    end
    if #description > 500 then
        fail('Description is too long (max 500 characters).')
        return
    end

    local maxC = Config.MaxCustomCardsPerPlayer or 32
    if #row.customCards >= maxC then
        fail('You have reached the maximum number of custom cards.')
        return
    end

    local lname = name:lower()
    for _, cc in ipairs(row.customCards) do
        if trimStr(cc.name):lower() == lname then
            fail('You already have a custom card with this name.')
            return
        end
    end

    local cardId = 'custom_' .. makeInstanceId()
    local entry = {
        cardId = cardId,
        name = name,
        imageUrl = imageUrl,
        rarity = 'custom',
        description = (description ~= '' and description) or nil,
        creator = identifier,
        createdAt = os.time(),
    }

    table.insert(row.customCards, entry)
    row.counts[cardId] = (row.counts[cardId] or 0) + 1
    markPendingNew(row, cardId)
    StorageSave()

    TriggerClientEvent('tradingcards:client:createCardResult', src, {
        ok = true,
        binderData = binderPayloadForSource(src),
    })
end)

RegisterNetEvent('tradingcards:server:clearNewBadges', function()
    local src = source
    local identifier = primaryIdentifier(src)
    local row = StorageGetPlayer(identifier)
    row.pendingNew = {}
    StorageSave()
end)

RegisterNetEvent('tradingcards:server:saveBinderOrder', function(order)
    local src = source
    if type(order) ~= 'table' then return end
    local identifier = primaryIdentifier(src)
    local row = StorageGetPlayer(identifier)
    --- Sanitize: only known cardIds (catalog + this player's custom templates)
    local seen = {}
    local clean = {}
    for _, id in ipairs(order) do
        if type(id) == 'string' and getCardDef(row, id) and not seen[id] then
            seen[id] = true
            clean[#clean + 1] = id
        end
    end
    row.binderOrder = clean
    StorageSave()
end)

--- Other resources: open a pack for a player (same logic as the net event).
exports('OpenPack', function(playerSrc, packKey)
    if type(playerSrc) ~= 'number' then return false end
    performOpenPack(playerSrc, packKey)
    return true
end)

--[[
    Inventory integration (example: ox_inventory, server-side):

        exports.ox_inventory:RegisterUsableItem('card_pack', function(event, item, inventory, slot, data)
            local src = inventory.id
            exports['TradingCards']:OpenPack(src, 'default')
        end)

    Replace 'TradingCards' with your resource folder name if different.
]]
