// [image, label under it, alt text]. Widths and heights come from the site's image manifest.
const H = "haymarket/", P = "palace-street/", C = "cocoa-rooms/", B = "st-bartholomews/", A = "royal-opera-arcade/";

export const stories = [
  { title: "Gilding a column capital", place: "Theatre Royal Haymarket", trade: "finishes", href: "/portfolio/theatre-royal-haymarket/", text: "Prepared, then gilded in 23.5ct gold leaf.", frames: [
    [H + "capital-before.jpg", "Before", "Weathered Corinthian capital on the scaffold"],
    [H + "capital-prepared.jpg", "Prepared", "The carved capital primed white"],
    [H + "capital-gilded-detail.webp", "Gilded", "Finished gold leaf on carved foliage and scrolls"]] },
  { title: "Painting a cornice", place: "No. 1 Palace Street", trade: "facades", href: "/portfolio/no-1-palace-street/", text: "Moisture checked, then brushed in KEIM mineral paint.", lines: 2, frames: [
    [P + "cornice-before.webp", "Before", "Weathered cornice with patches of different colours"],
    [P + "moisture-check.webp", "Moisture check", "A hand holding a moisture meter against a moulding"],
    [P + "brushwork.webp", "Brushwork", "A decorator working paint into the cornice recesses"],
    [P + "cornice-finish.webp", "Finished", "The same cornice with an even pale finish"]] },
  { title: "Bringing back an oak floor", place: "The Cocoa Rooms, London Museum", trade: "interiors", href: "/portfolio/cocoa-rooms/", text: "Historic boards sanded, then finished in Osmo oil.", frames: [
    [C + "flooring-existing.webp", "Before", "Worn oak boards before sanding"],
    [C + "flooring-prep.webp", "Sanded", "Pale sanded oak boards"],
    [C + "flooring-oiled.webp", "Oiled", "Dark satin oiled boards in the tiled room"]] },
  { title: "Repairing sash windows", place: "St Bartholomew’s Hospital", trade: "joinery", href: "/portfolio/st-bartholomews-hospital/", text: "Decay cut out, new timber spliced in, sashes prepared in the workshop.", frames: [
    [B + "timber-decay.jpg", "Decay", "Decayed timber at the base of the glazing"],
    [B + "timber-splice.jpg", "Splice", "New timber spliced into the corner of a window frame"],
    [B + "workshop-sash.jpg", "Workshop", "Stripped sash laid flat on a workshop bench"],
    [B + "sash.jpg", "Refurbished", "Painted sash window with glazing bars"]] },
  { title: "Gilding the royal arms", place: "Theatre Royal Haymarket", trade: "finishes", href: "/portfolio/theatre-royal-haymarket/", text: "Oil sized and gilded in 23.5ct exterior gold leaf.", frames: [
    [H + "coat-of-arms-before.webp", "Before", "Darkened royal coat of arms"],
    [H + "coat-of-arms-gilding.webp", "Gilding", "Gold leaf partly applied to the coat of arms"],
    [H + "coat-of-arms-finished.webp", "Finished", "The gilded royal coat of arms"]] },
  { title: "Rebuilding a glazed tile", place: "The Cocoa Rooms, London Museum", trade: "finishes", href: "/portfolio/cocoa-rooms/", text: "Missing relief remodelled and the glaze colour matched.", frames: [
    [C + "tile-damage.png", "Damaged", "Victorian tile with missing raised relief"],
    [C + "tile-reinstatement.png", "Remodelled", "Raised ribbon detail rebuilt before glazing"],
    [C + "tile-repaired.webp", "Colour matched", "The repaired green tile frieze"]] },
  { title: "Redecorating a façade", place: "No. 1 Palace Street", trade: "facades", href: "/portfolio/no-1-palace-street/", text: "Existing surfaces and new lime render brought to one breathable finish.", frames: [
    [P + "before.webp", "Before", "The façade behind blue site hoardings"],
    [P + "buckingham-gate.webp", "Finished", "The completed Buckingham Gate elevation"]] },
  { title: "More exteriors", place: "", trade: "facades", href: "/portfolio/", text: "Finished work, shown once each.", frames: [
    ["stornoway-pediment.jpg", "Stornoway House", "White stucco façade and pediment of Stornoway House"],
    ["holborn-bars.jpg", "Holborn Bars", "Red terracotta façade of Holborn Bars"],
    ["the-albany.jpg", "The Albany", "Dark brick courtyard façade of The Albany"]] },
];

export const best = [
  { h: 560, frames: [[H + "haymarket-illuminated.jpg", "Theatre Royal Haymarket", "The theatre portico lit at dusk"], [H + "capital-gilded-detail.webp", "Gilded capital, Theatre Royal Haymarket", "Gold leaf on a carved Corinthian capital"]] },
  { h: 440, frames: [[C + "furnished-interior.webp", "The Cocoa Rooms, London Museum", "Restored Victorian interior with oak floor and green tiles"], ["berkshire-college.jpg", "Berkshire College of Agriculture", "Panelled room in blue and white"], [H + "coat-of-arms-finished.webp", "Royal arms, Theatre Royal Haymarket", "The gilded royal coat of arms"]] },
  { h: 440, frames: [[P + "buckingham-gate.webp", "No. 1 Palace Street", "The completed pale façade"], ["stornoway-pediment.jpg", "Stornoway House", "White stucco façade and pediment"]] },
  { h: 440, frames: [["gilded-lion.jpg", "Gilded lion", "Seated lion sculpture in gold leaf"], [A + "arcade.jpg", "Royal Opera Arcade", "Vaulted arcade with lanterns"], ["holborn-bars.jpg", "Holborn Bars", "Red terracotta façade"]] },
  { h: 440, frames: [[C + "flooring-oiled.webp", "Oiled oak floor, The Cocoa Rooms", "Satin oiled boards in the tiled room"], [P + "brushwork.webp", "Cornice, No. 1 Palace Street", "A decorator painting cornice recesses"]] },
];

export const projects = [
  { title: "Theatre Royal Haymarket", href: "/portfolio/theatre-royal-haymarket/", frames: [[H + "haymarket-illuminated.jpg", "The portico at dusk", "The theatre portico lit at dusk"], [H + "capital-gilded-detail.webp", "Gilded capital", "Gold leaf on a carved capital"], [H + "coat-of-arms-finished.webp", "Royal arms", "The gilded royal coat of arms"], [H + "capital-gilding-team.jpg", "Applying the leaf", "Two gilders working on a capital"]] },
  { title: "No. 1 Palace Street", href: "/portfolio/no-1-palace-street/", frames: [[P + "buckingham-gate.webp", "Buckingham Gate elevation", "The completed pale façade"], [P + "balconies.webp", "Window surrounds", "Rows of windows with balustrades"], [P + "cornice-finish.webp", "Cornice", "Finished cornice with crisp shadows"], [P + "brushwork.webp", "Brushwork", "A decorator painting cornice recesses"]] },
  { title: "The Cocoa Rooms, London Museum", href: "/portfolio/cocoa-rooms/", frames: [[C + "furnished-interior.webp", "The finished room", "Restored Victorian interior"], [C + "flooring-oiled.webp", "Oiled oak floor", "Satin oiled boards"], [C + "tile-repaired.webp", "Glazed tiles", "The repaired green tile frieze"], [C + "tally-office-decorated.webp", "Tally Office", "Cream painted panelling and stair"]] },
  { title: "St Bartholomew’s Hospital", href: "/portfolio/st-bartholomews-hospital/", frames: [[B + "north-wing.jpg", "The North Wing", "Stone façade of the North Wing"], [B + "sash.jpg", "Refurbished sash", "Painted sash window"], [B + "timber-splice.jpg", "Timber splice", "New timber spliced into a frame"], [B + "workshop-sash.jpg", "In the workshop", "Stripped sash on a bench"]] },
  { title: "Stornoway House", href: "/portfolio/stornoway-house/", frames: [["stornoway-pediment.jpg", "The pediment", "White stucco façade and pediment"], ["stornoway-door.jpg", "Entrance", "Arched black entrance door"], ["stornoway-terrace.jpg", "Terrace", "Hardwood terrace and French doors"]] },
];
