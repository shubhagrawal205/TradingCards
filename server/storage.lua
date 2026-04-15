local resourceName = GetCurrentResourceName()

--- In-memory DB; single file persistence (fine for small/medium servers).
local db = { players = {} }
local loaded = false

local function loadDb()
    local raw = LoadResourceFile(resourceName, 'data/collections.json')
    if not raw or raw == '' then
        db = { players = {} }
        return
    end
    local ok, data = pcall(json.decode, raw)
    if ok and type(data) == 'table' and type(data.players) == 'table' then
        db = data
    else
        db = { players = {} }
    end
end

local function saveDb()
    local payload = json.encode(db)
    if not SaveResourceFile(resourceName, 'data/collections.json', payload, -1) then
        print('[tradingcards] SaveResourceFile failed for data/collections.json')
        return false
    end
    return true
end

function StorageEnsure()
    if loaded then return end
    loaded = true
    loadDb()
end

--- @param identifier string
--- @return table playerRow
function StorageGetPlayer(identifier)
    StorageEnsure()
    if not db.players[identifier] then
        db.players[identifier] = {
            counts = {},
            binderOrder = {},
            pendingNew = {},
            customCards = {},
        }
    end
    local row = db.players[identifier]
    row.counts = row.counts or {}
    row.binderOrder = row.binderOrder or {}
    row.pendingNew = row.pendingNew or {}
    row.customCards = row.customCards or {}
    return row
end

function StorageSave()
    return saveDb()
end
