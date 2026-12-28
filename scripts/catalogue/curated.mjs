/**
 * Hand-structured attributes for the imported catalogue.
 *
 * Every value here restates something the business's own listing already says
 * (description, highlight chips, product name, or photo caption). Nothing is
 * added from outside knowledge. `h` (highlights) is checked word-for-word
 * against the scraped page text by import-research.mjs, which fails on drift.
 *
 * h: highlight chips   s: specification rows   f: filter facets   n: business notes
 */
const F = "Front only", FR = "Front + rear", FRC = "Front + rear + cabin";
const cov = (Coverage, Resolution, ...Features) => ({
  ...(Coverage && { Coverage: [Coverage] }),
  ...(Resolution && { Resolution: [Resolution] }),
  ...(Features.length && { Features }),
});

export const curated = {
  // ───────────── Dash cams
  "70mai-a510-dual-channel": { h: ["3K recording", "3K QHD", "Wi-Fi", "ADAS"], s: [["Cameras", "Front and rear"], ["Recording", "3K QHD (1944p) front, 1080p rear"], ["Wi-Fi", "Yes"], ["Driver alerts", "ADAS"]], f: cov(FR, "3K", "Wi-Fi", "ADAS") },
  "70mai-dash-cam-4k-a810": { h: ["4K front", "1080p rear", "GPS", "ADAS"], s: [["Cameras", "Front and rear"], ["Recording", "4K HDR front, 1080p HDR rear"], ["Screen", "3-inch"], ["GPS", "Built in"], ["Wi-Fi", "Yes"], ["Driver alerts", "ADAS"]], f: cov(FR, "4K", "GPS", "Wi-Fi", "ADAS") },
  "70mai-dash-cam-m310": { h: ["1296p", "App control", "Voice control", "Parking mode (kit)"], s: [["Cameras", "Front"], ["Recording", "3MP, 2304 x 1296"], ["Control", "App and voice commands"], ["Parking mode", "Needs the UP03 hardwire kit"]], f: cov(F, "1296p", "Parking mode (with kit)") },
  "70mai-dash-cam-pro-plus-a500s": { h: ["2.7K front", "1080p rear", "GPS", "ADAS"], s: [["Cameras", "Front and rear (RC06 rear camera)"], ["Recording", "2592 x 1944 front, 1080p rear"], ["Screen", "2-inch"], ["GPS", "Built in"], ["Wi-Fi", "Yes"], ["Driver alerts", "ADAS"]], f: cov(FR, "2.7K", "GPS", "Wi-Fi", "ADAS") },
  "azdome-m200": { h: ["1080p", "Front only", "Wi-Fi"], s: [["Cameras", "Front"], ["Recording", "1080p, loop recording"], ["Lens", "F2.0 aperture, 150° wide angle"], ["Wi-Fi", "Yes"]], f: cov(F, "1080p", "Wi-Fi") },
  "azdome-m300s": { h: ["4K front", "1080p rear", "Wi-Fi", "GPS"], s: [["Cameras", "Front and rear"], ["Recording", "4K front, 1080p rear"], ["GPS", "Built in"], ["Wi-Fi", "Built in"], ["Control", "English voice control"]], f: cov(FR, "4K", "GPS", "Wi-Fi") },
  "azdome-m550-pro-3ch": { h: ["4K front", "3-channel", "5GHz Wi-Fi", "ADAS"], s: [["Cameras", "Front, rear and cabin"], ["Recording", "4K front, 2.5K rear, 1080p cabin"], ["Screen", "3.18-inch"], ["Wi-Fi", "5GHz"], ["Driver alerts", "ADAS"], ["Parking mode", "Needs a hardwire kit"]], f: cov(FRC, "4K", "Wi-Fi", "ADAS", "Parking mode (with kit)") },
  "blaupunkt-bp-5050-wifi": { h: ["2K front + 1080p rear", "Wi-Fi app", "G-sensor", "Hardwire kit included"], s: [["Cameras", "Front and rear"], ["Recording", "2K front, Full HD 1080p rear"], ["Wi-Fi", "App control"], ["G-sensor", "Yes"], ["Voice prompts", "Yes"], ["Parking mode", "Hardwire kit in the box"]], f: cov(FR, "2K", "Wi-Fi", "Parking mode") },
  "blaupunkt-dashcam-dc-4050-wifi": { h: ["2K front", "1080p rear", "Wi-Fi", "Parking mode (kit)"], s: [["Cameras", "Front and rear"], ["Recording", "2K front, Full HD 1080p rear"], ["Wi-Fi", "Built in, app control"], ["Parking mode", "Time-lapse; needs a hardwire kit"]], f: cov(FR, "2K", "Wi-Fi", "Parking mode (with kit)") },
  "cp-plus-carkam-3mp-cp-w32": { h: ["3MP 1296p", "Wi-Fi", "G-sensor", "Parking mode (kit)"], s: [["Cameras", "Front"], ["Recording", "3MP, 2304 x 1296"], ["Wi-Fi", "App connection"], ["G-sensor", "Yes"], ["Parking mode", "Needs the Type-C hardwire kit"]], f: cov(F, "1296p", "Wi-Fi", "Parking mode (with kit)") },
  "cp-plus-carkam-5mp-cp-f59b": { h: ["5MP front", "1080p rear", "GPS", "Wi-Fi"], s: [["Cameras", "Front and rear"], ["Recording", "5MP (2560 x 1920) front, 1080p rear"], ["Screen", "3-inch IPS"], ["GPS", "Built in"], ["Wi-Fi", "Yes"]], f: cov(FR, "5MP", "GPS", "Wi-Fi") },
  "cp-plus-carkam-cp-f83c": { h: ["4K front", "Rear + cabin", "GPS", "ADAS"], s: [["Cameras", "Front, rear and cabin"], ["Recording", "8MP 4K front, 2MP rear, 2MP cabin"], ["Screen", "4-inch IPS"], ["GPS", "Built in"], ["Driver alerts", "ADAS, including lane departure"]], f: cov(FRC, "4K", "GPS", "ADAS") },
  "cp-plus-carkam-cp-f86c-4k-front-cabin-rear": { h: ["4K front + cabin + rear", "Built-in GPS", "2.45\" screen", "microSD up to 1 TB"], s: [["Cameras", "Front, rear and cabin"], ["Recording", "4K (8MP) front, Full HD cabin, Full HD rear"], ["Screen", "2.45-inch"], ["GPS", "Built-in logging"], ["Wi-Fi", "Yes"], ["Storage", "microSD up to 1 TB"]], f: cov(FRC, "4K", "GPS", "Wi-Fi") },
  "cp-plus-carkam-cp-h27b-4g-dual-dashcam": { h: ["2MP front + rear", "4G live view", "Built-in GPS", "microSD up to 1TB"], s: [["Cameras", "Front and rear"], ["Recording", "Full HD (2MP) front and rear"], ["Field of view", "136° diagonal front, 124° diagonal rear"], ["Connection", "4G, live view on your phone, two-way talk"], ["App", "ezyLiv+"], ["GPS", "Built in"], ["Storage", "microSD up to 1 TB"]], f: cov(FR, "1080p", "GPS", "4G live view") },
  "cp-plus-cp-ad16-pro": { h: ["4K Ultra HD", "4K recording", "GPS", "Super Night"], s: [["Recording", "4K"], ["GPS", "Yes"], ["Night recording", "Super Night"]], f: cov(null, "4K", "GPS") },
  "ddpai-mini-pro-2k": { h: ["2K front", "Wi-Fi", "Supercapacitor", "Parking mode (kit)"], s: [["Cameras", "Front"], ["Recording", "2K, 2560 x 1440"], ["Wi-Fi", "2.4GHz, app access"], ["Power", "Supercapacitor"], ["Parking mode", "Needs a hardwire kit"]], f: cov(F, "2K", "Wi-Fi", "Parking mode (with kit)") },
  "ddpai-n3-pro": { h: ["3K front", "1080p rear", "GPS", "Wi-Fi"], s: [["Cameras", "Front and rear"], ["Recording", "2880 x 1620 front, 1080p rear"], ["GPS", "Built in"], ["Wi-Fi", "5.8GHz"], ["Driver alerts", "ADAS"]], f: cov(FR, "3K", "GPS", "Wi-Fi", "ADAS") },
  "ddpai-z60-pro": { h: ["4K front", "1080p rear", "GPS", "5GHz Wi-Fi"], s: [["Cameras", "Front and rear"], ["Recording", "4K HDR front, 1080p HDR rear"], ["Screen", "3-inch"], ["GPS", "Built in"], ["Wi-Fi", "5GHz; 4G is optional"], ["Driver alerts", "ADAS"]], f: cov(FR, "4K", "GPS", "Wi-Fi", "ADAS") },
  "hp-car-camcorder-f490w": { h: [], s: [["Control", "Phone app"]], f: {}, n: ["Listing has almost no specification. Resolution and features need confirming."] },
  "jcbl-vision-x2-4k-dash-cam": { h: ["8MP 4K front", "2K rear", "3.2\" IPS screen", "Hardwire kit included"], s: [["Cameras", "Front and rear"], ["Recording", "8MP 4K front, 2K rear"], ["Screen", "3.2-inch IPS"], ["Wi-Fi", "App control"], ["Parking mode", "Hardwire kit included"]], f: cov(FR, "4K", "Wi-Fi", "Parking mode") },
  "moco-dc-01-2k": { h: [], s: [["Recording", "2K at 30fps"], ["Screen", "1.47-inch"]], f: cov(null, "2K"), n: ["Named a front dash cam, but the maker's own graphic lists front and rear lenses. Confirm which version is stocked."] },
  "pioneer-vrec-h120sc": { h: ["1.5K (1296p)", "120° view", "Built-in Wi-Fi", "G-sensor"], s: [["Cameras", "Front"], ["Recording", "1.5K (1296p)"], ["Field of view", "120°"], ["Wi-Fi", "Built in"], ["G-sensor", "Saves footage after a bump"]], f: cov(F, "1296p", "Wi-Fi") },
  "pioneer-vrec-h320sc": { h: [], s: [["Screen", "3-inch"]], f: {}, n: ["Listing has almost no specification. Resolution and features need confirming."] },
  "pioneer-vrec-h520-dual-channel": { h: ["Dual cam (front + rear)", "Full HD 1080P", "Wi-Fi", "Night vision"], s: [["Cameras", "Front and rear"], ["Recording", "Full HD 1080p"], ["Screen", "3-inch"], ["Wi-Fi", "Yes"], ["Night vision", "Yes"]], f: cov(FR, "1080p", "Wi-Fi") },
  "pioneer-vrec-z410dh": { h: ["3K front", "1080p rear", "Wi-Fi", "GPS"], s: [["Cameras", "Front and rear"], ["Recording", "5MP 3K (3008 x 1692) front, 2MP Full HD rear"], ["GPS", "Yes"], ["Wi-Fi", "Built in"], ["Parking mode", "Enabled from the app"]], f: cov(FR, "3K", "GPS", "Wi-Fi", "Parking mode") },
  "pioneer-vrec-z820dc": { h: ["4K front", "1080p rear", "Wi-Fi", "GPS"], s: [["Cameras", "Front and rear"], ["Recording", "8MP 4K (3840 x 2160) front, Full HD rear"], ["Screen", "3.2-inch"], ["GPS", "Yes"], ["Wi-Fi", "Built in"], ["Driver alerts", "ADAS warnings"]], f: cov(FR, "4K", "GPS", "Wi-Fi", "ADAS") },
  "qubo-smart-dashcam-pro-x-n": { h: ["Parking monitoring", "Hardwiring kit included", "Wi-Fi app", "Turns to record the cabin"], s: [["Cameras", "One, turns to face the road or the cabin"], ["Recording", "1296p Full HD+"], ["Field of view", "120°"], ["Wi-Fi", "App control"], ["Power", "Supercapacitor"], ["Parking mode", "Hardwiring kit included"]], f: cov(null, "1296p", "Wi-Fi", "Parking mode") },
  "sansui-sa-dv300w": { h: [], s: [["Cameras", "Front and rear"]], f: cov(FR, null), n: ["Listing has almost no specification. Resolution and features need confirming."] },
  "viofo-a119-mini-2": { h: ["2K 60fps", "5GHz Wi-Fi", "GPS", "Voice control"], s: [["Cameras", "Front"], ["Recording", "2K, 2560 x 1440 at 60fps"], ["GPS", "Built in"], ["Wi-Fi", "5GHz"], ["Control", "Voice control"], ["Parking mode", "Buffered"]], f: cov(F, "2K", "GPS", "Wi-Fi", "Parking mode") },
  "viofo-a229-pro-2ch": { h: ["4K front", "2K rear", "GPS", "5GHz Wi-Fi"], s: [["Cameras", "Front and rear"], ["Recording", "4K HDR front, 2K HDR rear"], ["GPS", "Built in"], ["Wi-Fi", "5GHz"], ["Control", "Voice control"], ["Parking mode", "Buffered"]], f: cov(FR, "4K", "GPS", "Wi-Fi", "Parking mode") },
  "viofo-a329s-3ch": { h: ["4K front", "2K rear", "2K cabin", "GPS"], s: [["Cameras", "Front, rear and cabin"], ["Recording", "4K front, 2K rear, 2K cabin (210°)"], ["GPS", "Built in"], ["Wi-Fi", "Wi-Fi 6"], ["Storage", "microSD, external SSD supported"]], f: cov(FRC, "4K", "GPS", "Wi-Fi") },

  // ───────────── Lighting
  "aozoom-a5": { h: ["Bi-LED", "3200 / 3600 lm", "5500K", "12 V"], s: [["Type", "Bi-LED projector headlight"], ["Brightness", "3200 lm low beam, 3600 lm high beam"], ["Colour temperature", "5500K"], ["Voltage", "12 V"]], f: { Type: ["Headlight projector"] } },
  "aozoom-flp-2090": { h: ["Low 38 W, high 46 W", "5000-5500K", "IP67", "9-16 V input"], s: [["Type", "LED fog lamp projector module (AF-04)"], ["Power", "38 W low beam, 46 W high beam"], ["Colour temperature", "5000–5500K"], ["Input", "9–16 V"], ["Sealing", "IP67"]], f: { Type: ["Fog projector"] } },
  "aozoom-flp-3090": { h: ["3-inch", "70 W input", "5700K", "IP67"], s: [["Type", "LED bi fog lamp projector"], ["Lens", "3-inch"], ["Power", "70 W input"], ["Colour temperature", "5700K"], ["Sealing", "IP67"]], f: { Type: ["Fog projector"] } },
  "aozoom-led-projector-lenses": { h: ["Authorised dealer", "Dual beam", "5500 K", "IP67"], s: [["Type", "Dual-beam LED fog projector"], ["Lens", "2-inch"], ["Power", "38 W low beam, 46 W high beam"], ["Colour temperature", "5500K"], ["Sealing", "IP67"]], f: { Type: ["Fog projector"] } },
  "aozoom-t20-h4-headlight": { h: [], s: [["Fitting", "H4"], ["Power", "120 W"], ["Brightness", "9000 lm"]], f: { Type: ["LED bulb"], Fitting: ["H4"] }, n: ["Listed as T20, but the retail box photographed is Aozoom's T2 Series. Confirm the model."] },
  "blaupunkt-180-watts-led-12x-pro-hp": { h: ["90 W per lamp", "6500 lm per lamp", "6000K", "CANBUS, IP68"], s: [["Type", "LED headlight bulbs, Velocity Series"], ["Power", "90 W per lamp"], ["Brightness", "6500 lm per lamp"], ["Colour temperature", "6000K"], ["Cooling", "Fan"], ["CANBUS", "Yes"], ["Sealing", "IP68"]], f: { Type: ["LED bulb"], Fitting: ["H4/H19"] } },
  "blaupunkt-led-9x-pro-6000k": { h: ["6000K", "3200 lm per lamp", "Fan-cooled", "CANBUS, IP68"], s: [["Type", "LED headlight bulbs"], ["Power", "35 W per lamp"], ["Brightness", "3200 lm per lamp"], ["Colour temperature", "6000K"], ["Cooling", "Fan"], ["CANBUS", "Yes"], ["Sealing", "IP68"]], f: { Type: ["LED bulb"], Fitting: ["H4"] } },
  "blaupunkt-led-headlight-bulbs": { h: ["Authorised dealer", "H4/H19", "6000 K cool white", "Pair"], s: [["Type", "LED headlight bulbs, pair"], ["Fitting", "H4/H19"], ["Power", "55 W per lamp"], ["Brightness", "5800 lm per lamp"], ["Colour temperature", "6000K, cool white"]], f: { Type: ["LED bulb"], Fitting: ["H4/H19"] } },
  "dachi-881-halogen-bulb-12v-27w": { h: ["881 fitting", "12V 27W", "Halogen"], s: [["Type", "Halogen fog lamp bulb"], ["Fitting", "881"], ["Rating", "12 V, 27 W"]], f: { Type: ["Halogen bulb"], Fitting: ["881"] } },
  "osram-headlight-and-fog-bulbs": { h: ["Authorised dealer", "H4/H19", "50 W", "Pair"], s: [["Type", "LED headlight bulbs, pair"], ["Fitting", "H4/H19"], ["Power", "50 W"]], f: { Type: ["LED bulb"], Fitting: ["H4/H19"] } },
  "osram-night-breaker-220": { h: ["Halogen, on-road", "H4, H7, H11", "Up to 150 m beam", "12 V, 60/55 W (H4)"], s: [["Type", "Halogen headlight bulb, on-road"], ["Fittings", "H4, H7, H11"], ["Rating (H4)", "12 V, 60/55 W"], ["Brightness (H4)", "1650/1000 lm"], ["Beam", "Up to 150 m"]], f: { Type: ["Halogen bulb"], Fitting: ["H4", "H7", "H11"] }, n: ["One price covers H4, H7 and H11, and both single and twin packs are photographed. Confirm price per fitting and pack size."] },
  "osram-night-breaker-laser": { h: ["Halogen", "3900K", "12 V, 60/55 W (H4)", "Up to 150 m beam"], s: [["Type", "Halogen headlight bulb"], ["Colour temperature", "3900K"], ["Rating (H4, 64193NL)", "12 V, 60/55 W"], ["Beam", "Up to 150 m"]], f: { Type: ["Halogen bulb"], Fitting: ["H4"] }, n: ["Both single and twin packs are photographed. Confirm which one the price is for."] },
  "philips-headlight-bulbs": { h: ["Authorised dealer", "H4, 60/55 W", "Up to 200% brighter", "One bulb per pack"], s: [["Type", "Halogen headlight bulb"], ["Fitting", "H4"], ["Rating", "12 V, 60/55 W"], ["Approval", "ECE approved"], ["Pack", "One bulb; order two for a pair"]], f: { Type: ["Halogen bulb"], Fitting: ["H4"] } },
  "philips-x-tremevision-pro150": { h: ["Halogen", "H1, H4, H7", "12 V, 60/55 W (H4)", "Up to 540 h (H4)"], s: [["Type", "Halogen headlight bulb"], ["Fittings", "H1, H4, H7"], ["Rating (H4)", "12 V, 60/55 W"], ["Life (H4)", "Up to 540 h"]], f: { Type: ["Halogen bulb"], Fitting: ["H1", "H4", "H7"] }, n: ["One price covers H1, H4 and H7. Confirm the price per fitting."] },

  // ───────────── Infotainment
  "blaupunkt-ft-lauderdale-900-9-inch": { h: ["Wireless CarPlay, Android Auto", "4GB + 32GB", "360-degree camera support", "4 x 50 W max"], s: [["Screen", "9-inch"], ["System", "Android 9.0"], ["Memory", "4GB RAM, 32GB storage"], ["Phone", "Wireless CarPlay and Android Auto"], ["Camera", "360-degree camera support"], ["Output", "4 x 50 W max"], ["Certification", "BIS certified"]], f: { Screen: ["9-inch"], Phone: ["CarPlay", "Android Auto"] } },
  "blaupunkt-jamaica-990-creta-2024": { h: [], s: [["Screen", "12.33-inch"], ["Made for", "Hyundai Creta 2024 fascia"]], f: { Screen: ["12.33-inch"] } },
  "blaupunkt-key-largo-980-9-inch": { h: ["Android 10", "2GB + 32GB", "AHD reverse camera input", "4 x 50 W max"], s: [["Screen", "9-inch"], ["System", "Android 10"], ["Memory", "2GB RAM, 32GB storage"], ["Phone", "PhoneLINK screen mirroring; CarPlay is not listed"], ["Camera", "AHD reverse camera input"], ["Output", "4 x 50 W max"]], f: { Screen: ["9-inch"], Phone: ["Screen mirroring"] } },
  "blaupunkt-series-900-9-inch": { h: ["Wireless CarPlay, Android Auto", "2GB + 32GB", "Front and rear camera input", "4 x 50 W max"], s: [["Screen", "9-inch"], ["System", "Android"], ["Memory", "2GB RAM, 32GB storage"], ["Phone", "Wireless CarPlay and Android Auto"], ["Camera", "Front and rear camera input"], ["Output", "4 x 50 W max"], ["Certification", "BIS certified"]], f: { Screen: ["9-inch"], Phone: ["CarPlay", "Android Auto"] } },
  "pioneer-dmh-ap6650bt": { h: ["Wired + wireless CarPlay", "Wired + wireless Android Auto", "50 W x 4", "Rear camera input"], s: [["Screen", "9-inch capacitive touchscreen"], ["Phone", "Wired and wireless Apple CarPlay and Android Auto"], ["Camera", "Rear camera input"], ["Output", "50 W x 4"], ["CANBUS", "Compatible"]], f: { Screen: ["9-inch"], Phone: ["CarPlay", "Android Auto"] } },
  "pioneer-dmh-ap6850bt": { h: ["9-inch, 1024 x 600", "Wireless Android Auto", "50 W x 4", "3 RCA pre-outs (4 V)"], s: [["Screen", "9-inch capacitive, 1024 x 600"], ["Phone", "Wireless Android Auto, Apple CarPlay, WebLink Cast"], ["Output", "50 W x 4"], ["Pre-outs", "3 RCA (4 V)"]], f: { Screen: ["9-inch"], Phone: ["CarPlay", "Android Auto"] } },
  "pioneer-dmh-z5290bt": { h: ["CarPlay, Android Auto", "WebLink", "50 W x 4 MOSFET", "3 RCA pre-outs (4 V)"], s: [["Screen", "17.6 cm resistive touchscreen"], ["Phone", "Apple CarPlay, Android Auto, WebLink"], ["Camera", "Two camera inputs"], ["Output", "50 W x 4 MOSFET"], ["Pre-outs", "3 RCA (4 V)"]], f: { Screen: ["17.6 cm"], Phone: ["CarPlay", "Android Auto"] } },

  // ───────────── Tyre care
  "70mai-jump-starter-max-2": { h: ["3000A peak", "20000mAh", "USB-C in, USB-A out", "8 protections"], s: [["Peak current", "3000 A"], ["Battery", "20,000 mAh"], ["Starts", "Petrol engines up to 8.5 L"], ["Ports", "USB-C in, USB-A out"], ["Protections", "8"], ["In the box", "Unit, smart clamp, cable, manual, storage pouch"]], f: { Type: ["Jump starter"] } },
  "70mai-jump-starter-max": { h: ["1000A peak", "18000mAh", "12V/10A DC output", "Flashlight"], s: [["Peak current", "1000 A"], ["Battery", "18,000 mAh"], ["Starts", "Petrol to 8.0 L, diesel to 3.5 L"], ["Output", "12 V / 10 A DC"], ["Light", "Flashlight"]], f: { Type: ["Jump starter"] } },
  "70mai-jump-starter": { h: ["600A peak", "11100mAh", "LED light, 3 modes", "USB power bank"], s: [["Peak current", "600 A"], ["Battery", "11,100 mAh"], ["Starts", "Diesel engines up to 2.0 L"], ["Light", "LED, 3 modes"], ["Also", "USB power bank"]], f: { Type: ["Jump starter"] } },
  "philips-car-jump-starter-js3210": { h: ["600A peak", "Up to 20 starts per charge", "3-mode torch", "USB charging ports"], s: [["Peak current", "600 A"], ["Voltage", "12 V"], ["Starts", "Petrol up to 4.0 L, diesel up to 3.0 L"], ["Per charge", "Up to 20 starts"], ["Light", "3-mode torch"], ["Ports", "USB charging"]], f: { Type: ["Jump starter"] } },
  "blaupunkt-tyre-inflator-tif-21da-12v": { h: ["120 PSI", "120 W", "Digital gauge, auto stop", "LED work light"], s: [["Pressure", "Up to 120 PSI"], ["Power", "12 V, 120 W"], ["Gauge", "Digital, auto stop"], ["Light", "LED work light"], ["Suggested for", "Sedans and hatchbacks"]], f: { Type: ["Tyre inflator"] } },
  "blaupunkt-tyre-inflator-tif-22-da-12v": { h: ["120 PSI", "22 L/min", "Digital gauge, auto stop", "LED work light"], s: [["Pressure", "Up to 120 PSI"], ["Air flow", "22 L/min"], ["Power", "12 V"], ["Gauge", "Digital, auto stop"], ["Light", "LED work light"], ["Suggested for", "Sedans and hatchbacks"]], f: { Type: ["Tyre inflator"] } },
  "blaupunkt-tyre-inflator-tif-30-da-12v": { h: ["150 PSI", "30 L/min", "Digital gauge, auto stop", "LED work light"], s: [["Pressure", "Up to 150 PSI"], ["Air flow", "30 L/min"], ["Power", "12 V"], ["Gauge", "Digital, auto stop"], ["Light", "LED work light"], ["Suggested for", "SUVs"]], f: { Type: ["Tyre inflator"] } },
  "mega-audio-tyre-inflator": { h: [], s: [], f: { Type: ["Tyre inflator"] } },
  "tyre-inflator-cum-jump-starter": { h: ["Inflates tyres", "Jump-starts the car"], s: [], f: { Type: ["Tyre inflator", "Jump starter"] }, n: ["No brand or model on the listing."] },

  // ───────────── Seat comfort, accessories, film
  "car-comfort-headrest-neck-shoulder-support": { h: [], s: [], f: { Type: ["Headrest and neck support"] }, n: ["Listing has no dimensions or material, and shows 'Better Deals' branding that is not in the brand field."] },
  "extra-thick-curved-memory-foam-neck-pillow-12cm": { h: [], s: [["Filling", "Memory foam"], ["Depth", "12 cm (4.7 inch)"], ["Fixing", "Straps onto the headrest"]], f: { Type: ["Headrest and neck support"] } },
  "memory-foam-neck-pillow-regular": { h: [], s: [["Filling", "Memory foam"], ["Colour", "Black with white piping"], ["Fixing", "Adjustable strap round the headrest"]], f: { Type: ["Headrest and neck support"] }, n: ["Name says 11 x 9 x 4 inch; the maker's drawing says 11 x 9.4 x 5.11 inch. Confirm the size."] },
  "spine-full-backrest-pillow": { h: [], s: [], f: { Type: ["Back support"] } },
  "wedger-seat-cushion": { h: [], s: [], f: { Type: ["Seat cushion"] } },
  "wooden-bead-seat-pack-of-2": { h: [], s: [["Pack", "Two seat covers"], ["Size", "Universal"], ["Material", "Wooden beads"]], f: { Type: ["Bead seat"] } },
  "wooden-beads-seat-mat-beige-small": { h: [], s: [["Material", "Wooden beads"], ["Size", "Small"], ["Colour", "Beige"]], f: { Type: ["Bead seat"] } },
  "blaupunkt-c2c-65w-cable": { h: [], s: [["Connectors", "USB-C to USB-C"], ["Rating", "65 W"], ["Cable", "Braided, charging and data"]], f: {} },
  "svastika-balaji-charan-gold-2in": { h: [], s: [["Size", "2 inch"], ["Material", "Resin, plated in 24K gold"], ["For", "Dashboard or pooja room"]], f: {} },
  "window-film-front-windshield": { h: ["Front windshield", "In store only", "Ask for shades"], s: [["For", "Front windshield"], ["Sold", "In store only"]], f: {} },
  "window-film-rear-windshield": { h: ["Rear windshield", "In store only", "Ask for shades"], s: [["For", "Rear windshield"], ["Sold", "In store only"]], f: {} },
  "window-film-side-windows": { h: ["Side windows", "In store only", "Ask for shades"], s: [["For", "Side windows"], ["Sold", "In store only"]], f: {} },
};

/** Cars named on the GKG listings. [make, model, wording on the listing, years?] */
export const gkgFitments = {
  "gkg-body-cover-velvet-carens-alcazar-hector": [["Kia", "Carens", "Kia Carens"], ["Hyundai", "Alcazar", "Hyundai Alcazar"], ["MG", "Hector", "MG Hector"], ["Maruti Suzuki", "XL6", "Maruti XL6"], ["Maruti Suzuki", "Ertiga", "New Ertiga"]],
  "gkg-body-cover-velvet-gloster-hexa-crysta": [["MG", "Gloster", "MG Gloster"], ["Tata", "Hexa", "Tata Hexa"], ["Toyota", "Innova Crysta", "Innova Crysta"], ["Chevrolet", "Enjoy", "Enjoy"], ["SsangYong", "Rexton", "Rexton"], ["Chevrolet", "Captiva", "Captiva"]],
  "gkg-body-cover-velvet-kiger-punch-baleno": [["Renault", "Kiger", "Renault Kiger"], ["Tata", "Punch", "Tata Punch"], ["Maruti Suzuki", "Baleno", "New Baleno"], ["Nissan", "Magnite", "Nissan Magnite"]],
  "gkg-body-cover-velvet-nexon-i20-active-jazz": [["Tata", "Nexon", "Nexon"], ["Hyundai", "i20 Active", "New i20 Active"], ["Mahindra", "Verito Vibe", "Verito Vibe"], ["Honda", "Jazz", "Jazz"], ["Tata", "Marina", "Marina"], ["Ford", "Fusion", "Fusion"], ["Chevrolet", "SRV", "Chevrolet SRV"], ["Fiat", "Uno", "Uno"]],
  "gkg-body-cover-velvet-thar-compass-ertiga": [["Mahindra", "Thar", "Mahindra Thar"], ["Jeep", "Compass", "Compass"], ["Mahindra", "TUV300", "TUV 300"], ["Honda", "Mobilio", "Mobilio"], ["Ford", "EcoSport", "EcoSport"], ["Maruti Suzuki", "Ertiga", "Ertiga"], ["Nissan", "Terrano", "Terrano"]],
  "gkg-body-cover-velvet-wagonr-kuv100-ritz": [["Maruti Suzuki", "Wagon R", "New Wagon R (2017-19)", 2017, 2019], ["Mahindra", "KUV100", "Mahindra KUV100"], ["Maruti Suzuki", "Ritz", "Maruti Ritz"]],
  "gkg-body-cover-velvet-yaris-civic-altis": [["Toyota", "Yaris", "Yaris"], ["Hyundai", "Elantra Fluidic", "Elantra Fluidic"], ["Chevrolet", "Cruze", "Cruze"], ["Toyota", "Corolla Altis", "Corolla Altis"], ["Honda", "Civic", "Civic"], ["Skoda", "Superb", "Superb"], ["Renault", "Fluence", "Renault Fluence"]],
};

export const categories = [
  { slug: "dash-cams", name: "Dash cams", source: "Dash cams", blurb: "Front, front and rear, and three-camera kits. Compare resolution, GPS and parking mode side by side." },
  { slug: "lighting", name: "Lighting", source: "Lighting", blurb: "LED and halogen headlight bulbs, bi-LED headlight projectors and fog projectors." },
  { slug: "car-covers", name: "Car covers", source: "Car covers", blurb: "Covers listed by car model. Choose yours to see the one made for it." },
  { slug: "infotainment", name: "Infotainment", source: "Infotainment", blurb: "Touchscreen head units from Pioneer and Blaupunkt." },
  { slug: "tyre-care", name: "Tyre care", source: "Tyre care", blurb: "12 V tyre inflators and portable jump starters for the boot." },
  { slug: "seat-comfort", name: "Seat comfort", source: "Seat comfort", blurb: "Headrests, neck pillows, cushions and bead seats for long drives." },
  { slug: "window-film", name: "Window film", source: "Window film", blurb: "Film for windshields and side windows, chosen and fitted in store." },
  { slug: "accessories", name: "Accessories", source: "Accessories", blurb: "Small things for the cabin and the dashboard." },
];

/** Shown first in the shop and on the home page. Editorial order only, not a sales ranking. */
export const featured = ["pioneer-vrec-z820dc", "aozoom-led-projector-lenses", "blaupunkt-ft-lauderdale-900-9-inch", "cp-plus-carkam-cp-f86c-4k-front-cabin-rear", "blaupunkt-tyre-inflator-tif-30-da-12v", "philips-headlight-bulbs", "70mai-dash-cam-4k-a810", "70mai-jump-starter-max", "blaupunkt-led-headlight-bulbs", "jcbl-vision-x2-4k-dash-cam"];
