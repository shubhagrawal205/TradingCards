local function setUiFocus(enable)
    SetNuiFocus(enable, enable)
end

RegisterNetEvent('tradingcards:client:packResult', function(payload)
    setUiFocus(true)
    SendNUIMessage({
        action = 'packResult',
        data = payload,
    })
end)

RegisterNetEvent('tradingcards:client:binderData', function(payload)
    setUiFocus(true)
    SendNUIMessage({
        action = 'binderData',
        data = payload,
    })
end)

local pendingCreateCardCb = nil

RegisterNetEvent('tradingcards:client:createCardResult', function(result)
    if pendingCreateCardCb then
        pendingCreateCardCb(result)
        pendingCreateCardCb = nil
    end
end)

RegisterNUICallback('closeUi', function(_, cb)
    setUiFocus(false)
    SendNUIMessage({ action = 'reset' })
    cb({ ok = true })
end)

RegisterNUICallback('clearNewBadges', function(_, cb)
    TriggerServerEvent('tradingcards:server:clearNewBadges')
    cb({ ok = true })
end)

RegisterNUICallback('saveBinderOrder', function(body, cb)
    local order = {}
    if type(body) == 'table' and type(body.order) == 'table' then
        order = body.order
    end
    TriggerServerEvent('tradingcards:server:saveBinderOrder', order)
    cb({ ok = true })
end)

RegisterNUICallback('createCard', function(body, cb)
    pendingCreateCardCb = function(result)
        cb(result or { ok = false, error = 'No response from server.' })
    end
    TriggerServerEvent('tradingcards:server:createCard', body)
end)

RegisterCommand('tradingcards_binder', function()
    TriggerServerEvent('tradingcards:server:getBinder')
end, false)

RegisterCommand('tradingcards_pack', function()
    TriggerServerEvent('tradingcards:server:openPack', 'default')
end, false)

RegisterKeyMapping('tradingcards_binder', 'Trading Cards: Open binder', 'keyboard', 'F7')
RegisterKeyMapping('tradingcards_pack', 'Trading Cards: Open pack (test)', 'keyboard', 'F8')
