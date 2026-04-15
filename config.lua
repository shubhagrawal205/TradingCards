--[[
    Trading Cards — shared config
    Add or edit cards here; server uses this catalog for pack rolls and binder metadata.
]]

Config = {}

--- How many cards each pack grants (inclusive range)
Config.PackSizeMin = 3
Config.PackSizeMax = 5

--- Weighted rarity roll (must sum to 100)
Config.RarityWeights = {
    common = 58,
    rare = 28,
    epic = 10,
    legendary = 4,
}

--- Visual tuning for NUI (mirrored in CSS variables where useful)
Config.RarityTheme = {
    common = { label = 'Common', color = '#9ca3af' },
    rare = { label = 'Rare', color = '#38bdf8' },
    epic = { label = 'Epic', color = '#a78bfa' },
    legendary = { label = 'Legendary', color = '#fbbf24' },
    --- Player-created cards (not used by pack rolls)
    custom = { label = 'Player Made', color = '#34d399' },
}

--- Max distinct custom card templates per player (each creation adds one template + one copy)
Config.MaxCustomCardsPerPlayer = 32

--- Catalog: every drawable card. imageUrl can be remote or nui:// resource paths.
Config.Cards = {
    {
        cardId = 'street_01',
        name = 'Downtown Drift',
        imageUrl = 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=600&h=840&fit=crop',
        rarity = 'common',
        description = 'A classic skyline at dusk.',
    },
    {
        cardId = 'street_02',
        name = 'Neon Alley',
        imageUrl = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=600&h=840&fit=crop',
        rarity = 'common',
        description = 'Rain-slick streets and glow.',
    },
    {
        cardId = 'muscle_01',
        name = 'V8 Thunder',
        imageUrl = 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=600&h=840&fit=crop',
        rarity = 'common',
        description = 'Muscle car heritage.',
    },
    {
        cardId = 'sport_01',
        name = 'Canyon Run',
        imageUrl = 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&h=840&fit=crop',
        rarity = 'rare',
        description = 'Carve the switchbacks.',
    },
    {
        cardId = 'sport_02',
        name = 'Midnight Apex',
        imageUrl = 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=600&h=840&fit=crop',
        rarity = 'rare',
        description = 'Grip for days.',
    },
    {
        cardId = 'classic_01',
        name = 'Vintage Crown',
        imageUrl = 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=600&h=840&fit=crop',
        rarity = 'rare',
        description = 'Timeless lines.',
    },
    {
        cardId = 'hyper_01',
        name = 'Carbon Mirage',
        imageUrl = 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=600&h=840&fit=crop',
        rarity = 'epic',
        description = 'Aerospace materials, asphalt soul.',
    },
    {
        cardId = 'hyper_02',
        name = 'Turbo Eclipse',
        imageUrl = 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&h=840&fit=crop',
        rarity = 'epic',
        description = 'Boosted beyond reason.',
    },
    {
        cardId = 'mythic_01',
        name = 'Solar Flare GT',
        imageUrl = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&h=840&fit=crop',
        rarity = 'legendary',
        description = 'The one they whisper about.',
    },
    {
        cardId = 'mythic_02',
        name = 'Obsidian Saint',
        imageUrl = 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=600&h=840&fit=crop',
        rarity = 'legendary',
        description = 'Legend status unlocked.',
    },
}

--- Optional: map pack item names to a pack profile (extend later with themed pools)
Config.Packs = {
    default = {
        label = 'Standard Pack',
        --- If nil, all rarities in catalog are eligible. You can restrict pools per pack later.
        poolFilter = nil,
    },
}
