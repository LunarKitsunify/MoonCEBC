/** Init MoonCE Settings */
const DECK_SLOT_COUNT = 40;

export const DecksMode = {
    BC: "BC",
    Addon: "Addon",
    Default: "Default"
};

export const DefaultMoonSettings = {
    DebugMode: false,
    GameStats: true,
    UseAddonDecks: false,
    UseSelectedCardsView: false,
    DecksMode: DecksMode.BC
};

export function InitSettings() {
    let syncNeeded = false;
    if (!Player.ExtensionSettings.MoonCE) {
        Player.ExtensionSettings.MoonCE = {
            Settings: { ...DefaultMoonSettings },
            Decks: { Deck: [], DeckName: [] }
        };
        InitMoonDefaultDecks();
        syncNeeded = true;
    }

    const moonCe = Player.ExtensionSettings.MoonCE;

    if (!moonCe.Settings) {
        moonCe.Settings = { ...DefaultMoonSettings };
        syncNeeded = true;
    } else {
        // Add the missing fields and mark what needs to be synchronized
        const missingSettings = Object.entries(DefaultMoonSettings).filter(
            ([key]) => moonCe.Settings[key] === undefined
        );

        if (missingSettings.length > 0) {
            Object.assign(moonCe.Settings, Object.fromEntries(missingSettings));
            syncNeeded = true;
        }
    }

    if (!moonCe.Decks) {
        moonCe.Decks = { Deck: [], DeckName: [] };
        InitMoonDefaultDecks();
        syncNeeded = true;
    }

    const deckNames = moonCe.Decks.DeckName;

    // Increases the number of slots for existing players, without changing their saved names and decks.
    if (deckNames.length < DECK_SLOT_COUNT) {
        for (let i = 0; i < DECK_SLOT_COUNT; i++) {
            if (deckNames[i] == null) {
                deckNames[i] = `Moon Deck #${i + 1}`;
                syncNeeded = true;
            }
        }
    }

    if (syncNeeded)
        ServerPlayerExtensionSettingsSync("MoonCE");
}

/** Fills MoonCE.Decks with DECK_SLOT_COUNT empty decks and default names if missing */
function InitMoonDefaultDecks() {
    for (let i = 0; i < DECK_SLOT_COUNT; i++)
        if (!Player.ExtensionSettings.MoonCE.Decks.DeckName[i])
            Player.ExtensionSettings.MoonCE.Decks.DeckName[i] = `Moon Deck #${i + 1}`;
}