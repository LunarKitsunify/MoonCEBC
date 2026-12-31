import { DrawAddonButtonWithImage, CreateCustomDropdown, CreateRect, CreateCenteredRect } from "./UIObject.js"
import { DecksMode } from "./Settings.js";
import * as Common from "./Common.js";
let selectedDeckIndex = 0;
let decks = null;
let SwitchDeckStorageModeIcon = null;
let SwitchDefaultDecksModeIcon = null;
let ViewEditIcon = null;

/** Element IDs of the DOM deck selector */
const DeckSelectorIDs = Object.freeze({
	decks: "MoonDeckSelectorDecks",
	defaultDecks: "MoonDeckSelectorDefaultDecks",
	source: "MoonDeckSelectorSource",
});

/** The picked deck's key in the game's list of default decks, only there while a match starts */
const PickedDeckKey = "MoonCE";

/**
 * @type {{
 *   UpdateOptions: (newOptions: string[]) => void,    // Replace the list of options
 *   SetValue: (value: string) => void,                // Manually set the selected value
 *   GetValue: () => string,                           // Get the currently selected value
 * 	 GetIndex: () => number,						   // Get the currently selected deck index 
 *   Wrapper: HTMLDivElement                           // Root dropdown container
 * }}
 */
let DropDownRef;
//#region UI coordinates

/** Center X between 550 and 1150 */
const RectCenterX = 850;
/** gap between row */
const Gap = 15;
/** row height */
const ElementsHeight = 60;
const ButtonWidth = 60;

//### Row 1 ###
/**
 * Deck Loader Title Coordinates
 * @type {UIRect}
 */
const TitleRect = CreateCenteredRect(340, 300, 32);
//#############

//### Row 2 ###
/**
 * Deck Loader Info Button Coordinates
 * @type {UIRect}
 */
const InfoButtonRect = CreateRect(RectCenterX - 1.5 * ButtonWidth - Gap, TitleRect.y + TitleRect.h + Gap, ButtonWidth, ElementsHeight);

/**
 * Default Deck Switcher Button Coordinates
 * @type {UIRect}
 */
const DefaultDeckSwitcherRect = CreateRect(RectCenterX - 0.5 * ButtonWidth, TitleRect.y + TitleRect.h + Gap, ButtonWidth, ElementsHeight);

/**
 * Sources Button Coordinates
 * @type {UIRect}
 */
const SourcesButtonRect = CreateRect(RectCenterX + 0.5 * ButtonWidth + Gap, TitleRect.y + TitleRect.h + Gap, ButtonWidth, ElementsHeight);

//#############

//### Row 3 ###
const DecksDropdownRect = CreateCenteredRect(InfoButtonRect.y + InfoButtonRect.h + Gap, 270, 90);
//#############
//#endregion

//### Row 4 ###
const StartButtonRect = CreateCenteredRect(DecksDropdownRect.y + DecksDropdownRect.h, 240, 75);
//#############

export function DeckSelectorRun() {
	ElementRemove("DefaultDecksDropdown"); 	//Removing Anna's Hat
	SwitchDeckStorageModeIcon = Player.ExtensionSettings.MoonCE.Settings.UseAddonDecks ? Common.MoonDeckIcon : "Icons/Logo.png";
	SwitchDefaultDecksModeIcon = Player.ExtensionSettings.MoonCE.Settings.DecksMode == DecksMode.Default
		? Common.MoonDefaultOnIcon
		: Common.MoonDefaultOffIcon;
	ViewEditIcon  = Common.ViewEditIcon;


	DrawRect(548, 298, 604, 404, "White");
	DrawRect(550, 300, 600, 400, "Black");
	
	//##### Title
	DrawTextWrap("Choose a deck", TitleRect.x, TitleRect.y, TitleRect.w, TitleRect.h, "White");
	//#####
	
	//##### Deck Info
	DrawAddonButtonWithImage(InfoButtonRect.x, InfoButtonRect.y, InfoButtonRect.w, InfoButtonRect.h, "White", ViewEditIcon, "Check current deck");
	//TODO uncomment here after r130
	if (Common.CheckGameVersion()) {			
		//##### Default Deck Switcher Button Coordinates
		DrawAddonButtonWithImage(DefaultDeckSwitcherRect.x, DefaultDeckSwitcherRect.y, DefaultDeckSwitcherRect.w, DefaultDeckSwitcherRect.h,
			"transparent", SwitchDefaultDecksModeIcon, "Default deck switcher");
	}
	//##### decks sources button and dropdown
	//decks sources button
	DrawAddonButtonWithImage(SourcesButtonRect.x, SourcesButtonRect.y, SourcesButtonRect.w, SourcesButtonRect.h,
		"White", SwitchDeckStorageModeIcon, "Switch deck storage mode : BC or Addon");
	
	//dropdown
	const container = document.getElementById("MoonDecksDropdown");
	if (container) {
		ElementPositionFix("MoonDecksDropdown", 20, DecksDropdownRect.x, DecksDropdownRect.y, DecksDropdownRect.w, DecksDropdownRect.h);
	} else {
		decks = Common.GetDeckNamesList();
		DropDownRef = CreateCustomDropdown("MoonDecksDropdown", decks, () => { selectedDeckIndex = DropDownRef.GetIndex(); });
		ElementPositionFix("MoonDecksDropdown", 20, DecksDropdownRect.x, DecksDropdownRect.y, DecksDropdownRect.w, DecksDropdownRect.h);
		DropDownRef.SetValue(decks[selectedDeckIndex]);
	}
	//#####
	
	//##### Start Button
	DrawButton(StartButtonRect.x,StartButtonRect.y , StartButtonRect.w, StartButtonRect.h, "Start", "White");
	//#####
	
}

export function DeckSelectorClick(onInfoClick) {
	//Stwitch deck storage mode : BC or Addon
	if (MouseIn(SourcesButtonRect.x, SourcesButtonRect.y, SourcesButtonRect.w, SourcesButtonRect.h))
		SwitchDeckStorageMode();
	//Load deck and start game.
	if (MouseIn(StartButtonRect.x, StartButtonRect.y, StartButtonRect.w, StartButtonRect.h)) {
		const deckIndex = DropDownRef.GetIndex();
		ClubCardLoadDeckNumber(deckIndex);
		ElementRemove("MoonDecksDropdown");
	}
	//Info button click
	if (MouseIn(InfoButtonRect.x, InfoButtonRect.y, InfoButtonRect.w, InfoButtonRect.h))
		onInfoClick(selectedDeckIndex);

	//Default deck switcher button click
	//TODO uncomment here after r130
	if (Common.CheckGameVersion()) {
		if (MouseIn(DefaultDeckSwitcherRect.x, DefaultDeckSwitcherRect.y, DefaultDeckSwitcherRect.w, DefaultDeckSwitcherRect.h))
			SwitchDeckStorageMode(DecksMode.Default);
	}
}

/**
 * Replaces the content of the game's deck popup with the addon's deck selector.
 * Only for game versions that build their popups from DOM elements.
 *
 * @param {(deckIndex: number) => void} onInfoClick - Opens the addon window with the picked deck.
 * @returns {void}
 */
export function DeckSelectorCreate(onInfoClick) {
	const popup = document.getElementById(ClubCardIDs.popup);
	if (!popup) return;

	popup.replaceChildren(ElementCreate({
		tag: "div",
		classList: ["club-card-popup-box", "moon-deck-selector"],
		children: [
			{ tag: "h2", children: ["Choose a deck"] },
			{
				tag: "div",
				classList: ["moon-deck-selector-modes"],
				children: [
					ElementButton.Create(null, () => onInfoClick(selectedDeckIndex), { image: Common.ViewEditIcon, tooltip: "Check current deck" }),
					ElementButton.Create(DeckSelectorIDs.defaultDecks, () => SwitchDeckStorageMode(DecksMode.Default), { image: Common.MoonDefaultOffIcon, tooltip: "Default deck switcher" }),
					ElementButton.Create(DeckSelectorIDs.source, () => SwitchDeckStorageMode(), { image: Common.MoonDeckIcon, tooltip: "Switch deck storage mode : BC or Addon" }),
				],
			},
			ElementDropdown.Create(DeckSelectorIDs.decks, [], function () { selectedDeckIndex = this.selectedIndex; }, null, { select: { attributes: { "aria-label": "Choose a deck" } } }),
			ElementButton.Create(null, () => ClubCardLoadDeckNumber(selectedDeckIndex), { label: "Start" }),
		],
	}));
	DeckSelectorUpdate();
}

/**
 * Shows the current deck names and deck storage mode in the DOM deck selector. Does nothing while it isn't open.
 *
 * @returns {void}
 */
export function DeckSelectorUpdate() {
	const select = document.getElementById(DeckSelectorIDs.decks);
	if (!select) return;

	const settings = Player.ExtensionSettings.MoonCE.Settings;
	const deckNames = Common.GetDeckNamesList();
	if (selectedDeckIndex >= deckNames.length) selectedDeckIndex = 0;
	select.replaceChildren(...deckNames.map(name => new Option(name ?? "")));
	select.selectedIndex = selectedDeckIndex;

	const defaultDecksIcon = settings.DecksMode == DecksMode.Default ? Common.MoonDefaultOnIcon : Common.MoonDefaultOffIcon;
	const sourceIcon = settings.UseAddonDecks ? Common.MoonDeckIcon : "Icons/Logo.png";
	ElementButton.SetImage(DeckSelectorIDs.defaultDecks, defaultDecksIcon);
	ElementButton.SetImage(DeckSelectorIDs.source, sourceIcon);
}

/**
 * Starts the game with a deck of the current deck storage mode.
 * The deck is handed over as a default deck, so the game's own function deals the cards and starts the match.
 *
 * @param {number} deckIndex - The index of the picked deck.
 * @param {(args: [DeckNum: number]) => void} next - The game's ClubCardLoadDeckNumber.
 * @returns {void}
 */
export function MoonClubCardLoadDeck(deckIndex, next) {
	const encodedDeck = Common.GetDecksList()[deckIndex] ?? "";
	let deck = ClubCardBuilderDefaultDeck;
	if (encodedDeck.length >= ClubCardBuilderMinDeckSize && encodedDeck.length <= ClubCardBuilderMaxDeckSize) {
		ClubCardMessageAdd(ClubCardMessageType.SYSTEM, "UsingDeck");
		deck = encodedDeck.split("").map(char => char.charCodeAt(0));
	} else {
		ClubCardMessageAdd(ClubCardMessageType.SYSTEM, "NoValidDeckFound");
	}

	ElementRemove("MoonDecksDropdown");

	ClubCardBuilderDefaultDecksList[PickedDeckKey] = deck;
	ClubCardDefaultSelection = PickedDeckKey;
	ClubCardUsePrecon = true;
	try {
		next([deckIndex]);
	} finally {
		delete ClubCardBuilderDefaultDecksList[PickedDeckKey];
	}
}

/**
 * Sets the current deck storage mode.
 * Available modes: BC, Addon, Default.
 * Syncs the new setting with the server.
 *
 * @param {string} decksMode
 */
function SwitchDeckStorageMode(decksMode = null) {
	const settings = Player.ExtensionSettings?.MoonCE?.Settings;
	if (!settings) return;

	if (decksMode == DecksMode.Default) {
		if (settings.DecksMode === DecksMode.Default) {
			settings.DecksMode = settings.UseAddonDecks ? DecksMode.Addon : DecksMode.BC;
		} else {
			settings.UseAddonDecks = settings.DecksMode === DecksMode.Addon;
			settings.DecksMode = DecksMode.Default;
		}
	} else {
		settings.UseAddonDecks = !settings.UseAddonDecks;
		settings.DecksMode = settings.UseAddonDecks ? DecksMode.Addon : DecksMode.BC;
	}

	ServerPlayerExtensionSettingsSync("MoonCE");
	
	SwitchDeckStorageModeIcon = Player.ExtensionSettings.MoonCE.Settings.UseAddonDecks ? Common.MoonDeckIcon : "Icons/Logo.png";
	SwitchDefaultDecksModeIcon = Player.ExtensionSettings.MoonCE.Settings.DecksMode == DecksMode.Default
		? Common.MoonDefaultOnIcon
		: Common.MoonDefaultOffIcon;

	selectedDeckIndex = 0;
	if (DropDownRef) {
		const newDecks = Common.GetDeckNamesList();
		DropDownRef.UpdateOptions(newDecks);
		DropDownRef.SetValue(newDecks[0]);
	} else {
		DeckSelectorUpdate();
	}
}

/**
 * @typedef {Object} UIRect
 * Represents a rectangular UI area.
 * @property {number} x - Horizontal position (X)
 * @property {number} y - Vertical position (Y)
 * @property {number} w - Width of the rectangle
 * @property {number} h - Height of the rectangle
 */
