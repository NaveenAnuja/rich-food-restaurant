/**
 * The Colombo Rich Food — site interactions (vanilla JS, no dependencies)
 *
 *  - Preloader (home, first visit per session)
 *  - Header: transparent over hero, solid on scroll, hides on scroll-down
 *  - Full-screen mobile drawer with focus trap & scroll lock
 *  - Scroll reveals, staggered groups, parallax, counters
 *  - Signature dish slider (drag / buttons / progress)
 *  - Full menu: category chips, search, deep-links (?cat=)
 *  - Lightbox for dishes & gallery photos (keyboard + swipe)
 *  - Live "Open now" status in Asia/Karachi time
 */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* =======================================================================
     MENU DATA
  ======================================================================= */
  const CATEGORIES = {
    "special-offers": "Special Offers",
    "special-packs": "Special Packs",
    "family-packs": "Family Packs",
    "kottu": "Kottu",
    "fried-rice": "Fried Rice & Lamprais",
    "noodles": "Noodles",
    "sl-specials": "Sri Lankan Specials",
    "devilled": "Devilled, Fried & Stews",
    "seafood": "Seafood Corner",
    "short-eats": "Short Eats",
    "appetizers": "Appetizers",
    "soups": "Soups",
    "healthy": "Healthy Corner",
    "sides": "Side Dishes",
    "desserts": "Desserts",
    "juice": "Fresh Juice",
    "hot-drinks": "Hot Beverages",
    "soft-drinks": "Soft Drinks",
  };

  // Source: MenuPilot public menu (menupilot.lk/shop/richfood-restaurant)
  const MENU = [
    { id: "rich-lunch-combo", name: "Rich Lunch Combo", category: "special-offers", price: 600, img: "", thumb: "", desc: "" },
    { id: "saturday-special-chicken", name: "Saturday Special Chicken", category: "special-offers", price: 1200, img: "", thumb: "", desc: "" },
    { id: "chilli-paste", name: "Chilli Paste", category: "special-offers", price: 150, img: "", thumb: "", desc: "" },
    { id: "coconut-rotti-pack-3-pcs", name: "Coconut Rotti Pack (3 pcs)", category: "special-packs", price: 800, img: "assets/menu/coconut-rotti-pack-3-pcs.webp", thumb: "assets/menu/thumbs/coconut-rotti-pack-3-pcs.webp", desc: "3 Coconut Rotti served with Katta Sambol and Beef / Chicken Curry." },
    { id: "string-hoppers-pack-15-pcs", name: "String Hoppers Pack (15 pcs)", category: "special-packs", price: 750, featured: true, tag: "Heritage", img: "assets/menu/string-hoppers-pack-15-pcs.webp", thumb: "assets/menu/thumbs/string-hoppers-pack-15-pcs.webp", desc: "15 String Hoppers served with Chicken / Beef / Dhal Curry and Coconut Sambol." },
    { id: "hopper-pack", name: "Hopper Pack", category: "special-packs", price: 600, featured: true, tag: "Breakfast Classic", img: "assets/menu/hopper-pack.webp", thumb: "assets/menu/thumbs/hopper-pack.webp", desc: "3 Plain Hoppers, 2 Egg Hoppers served with Katta Sambol and Gravy." },
    { id: "pittu-pack", name: "Pittu Pack", category: "special-packs", price: 600, img: "assets/menu/pittu-pack.webp", thumb: "assets/menu/thumbs/pittu-pack.webp", desc: "2 Pittu served with Milk Curry and Katta Sambol." },
    { id: "string-hoppers-with-fish-curry-15-pcs", name: "String Hoppers with Fish Curry (15 pcs)", category: "special-packs", price: 950, img: "", thumb: "", desc: "" },
    { id: "mixed-kottu", name: "Mixed Kottu", category: "family-packs", price: 4950, img: "", thumb: "", desc: "" },
    { id: "mixed-fried-rice", name: "Mixed Fried Rice", category: "family-packs", price: 4950, img: "", thumb: "", desc: "" },
    { id: "seafood-nasi-goreng", name: "Seafood Nasi Goreng", category: "family-packs", price: 4950, img: "", thumb: "", desc: "" },
    { id: "cheese-chicken-kottu", name: "Cheese Chicken Kottu", category: "kottu", sub: "Cheese Kottu", price: 1650, img: "assets/menu/cheese-chicken-kottu.webp", thumb: "assets/menu/thumbs/cheese-chicken-kottu.webp", desc: "" },
    { id: "cheese-beef-kottu", name: "Cheese Beef Kottu", category: "kottu", sub: "Cheese Kottu", price: 1800, img: "assets/menu/cheese-beef-kottu.webp", thumb: "assets/menu/thumbs/cheese-beef-kottu.webp", desc: "" },
    { id: "chicken-kottu", name: "Chicken Kottu", category: "kottu", sub: "Kottu", price: 1400, featured: true, tag: "Street Icon", img: "assets/menu/chicken-kottu.webp", thumb: "assets/menu/thumbs/chicken-kottu.webp", desc: "" },
    { id: "beef-kottu", name: "Beef Kottu", category: "kottu", sub: "Kottu", price: 1600, img: "assets/menu/beef-kottu.webp", thumb: "assets/menu/thumbs/beef-kottu.webp", desc: "" },
    { id: "mutton-kottu", name: "Mutton Kottu", category: "kottu", sub: "Kottu", price: 2000, img: "assets/menu/mutton-kottu.webp", thumb: "assets/menu/thumbs/mutton-kottu.webp", desc: "" },
    { id: "seafood-kottu", name: "Seafood Kottu", category: "kottu", sub: "Kottu", price: 2000, img: "assets/menu/seafood-kottu.webp", thumb: "assets/menu/thumbs/seafood-kottu.webp", desc: "" },
    { id: "egg-kottu", name: "Egg Kottu", category: "kottu", sub: "Kottu", price: 1200, img: "assets/menu/egg-kottu.webp", thumb: "assets/menu/thumbs/egg-kottu.webp", desc: "" },
    { id: "vegetable-kottu", name: "Vegetable Kottu", category: "kottu", sub: "Kottu", price: 1000, img: "assets/menu/vegetable-kottu.webp", thumb: "assets/menu/thumbs/vegetable-kottu.webp", desc: "" },
    { id: "kottu-mixed-kottu", name: "Mixed Kottu", category: "kottu", sub: "Kottu", price: 3000, img: "assets/menu/kottu-mixed-kottu.webp", thumb: "assets/menu/thumbs/kottu-mixed-kottu.webp", desc: "" },
    { id: "string-hopper-chicken-kottu", name: "String Hopper Chicken Kottu", category: "kottu", sub: "String Hopper Kottu", price: 1400, img: "assets/menu/string-hopper-chicken-kottu.webp", thumb: "assets/menu/thumbs/string-hopper-chicken-kottu.webp", desc: "" },
    { id: "string-hopper-beef-kottu", name: "String Hopper Beef Kottu", category: "kottu", sub: "String Hopper Kottu", price: 1600, img: "assets/menu/string-hopper-beef-kottu.webp", thumb: "assets/menu/thumbs/string-hopper-beef-kottu.webp", desc: "" },
    { id: "string-hopper-mutton-kottu", name: "String Hopper Mutton Kottu", category: "kottu", sub: "String Hopper Kottu", price: 2000, img: "assets/menu/string-hopper-mutton-kottu.webp", thumb: "assets/menu/thumbs/string-hopper-mutton-kottu.webp", desc: "" },
    { id: "string-hopper-egg-kottu", name: "String Hopper Egg Kottu", category: "kottu", sub: "String Hopper Kottu", price: 1200, img: "assets/menu/string-hopper-egg-kottu.webp", thumb: "assets/menu/thumbs/string-hopper-egg-kottu.webp", desc: "" },
    { id: "string-hopper-mixed-kottu", name: "String Hopper Mixed Kottu", category: "kottu", sub: "String Hopper Kottu", price: 3000, img: "", thumb: "", desc: "" },
    { id: "string-hopper-seafood-kottu", name: "String Hopper Seafood Kottu", category: "kottu", sub: "String Hopper Kottu", price: 2000, img: "assets/menu/string-hopper-seafood-kottu.webp", thumb: "assets/menu/thumbs/string-hopper-seafood-kottu.webp", desc: "" },
    { id: "chicken-fried-rice", name: "Chicken Fried Rice", category: "fried-rice", price: 1250, img: "assets/menu/chicken-fried-rice.webp", thumb: "assets/menu/thumbs/chicken-fried-rice.webp", desc: "" },
    { id: "beef-fried-rice", name: "Beef Fried Rice", category: "fried-rice", price: 1400, img: "assets/menu/beef-fried-rice.webp", thumb: "assets/menu/thumbs/beef-fried-rice.webp", desc: "" },
    { id: "mutton-fried-rice", name: "Mutton Fried Rice", category: "fried-rice", price: 1800, img: "assets/menu/mutton-fried-rice.webp", thumb: "assets/menu/thumbs/mutton-fried-rice.webp", desc: "" },
    { id: "vegetable-fried-rice", name: "Vegetable Fried Rice", category: "fried-rice", price: 900, img: "assets/menu/vegetable-fried-rice.webp", thumb: "assets/menu/thumbs/vegetable-fried-rice.webp", desc: "" },
    { id: "fried-rice-mixed-fried-rice", name: "Mixed Fried Rice", category: "fried-rice", price: 2500, img: "assets/menu/fried-rice-mixed-fried-rice.webp", thumb: "assets/menu/thumbs/fried-rice-mixed-fried-rice.webp", desc: "" },
    { id: "nasi-goreng", name: "Nasi Goreng", category: "fried-rice", price: 2000, img: "assets/menu/nasi-goreng.webp", thumb: "assets/menu/thumbs/nasi-goreng.webp", desc: "" },
    { id: "prawn-fried-rice", name: "Prawn Fried Rice", category: "fried-rice", price: 1300, img: "assets/menu/prawn-fried-rice.webp", thumb: "assets/menu/thumbs/prawn-fried-rice.webp", desc: "" },
    { id: "lamprais-chicken", name: "Lamprais Chicken", category: "fried-rice", price: 1500, featured: true, tag: "Banana-Leaf Parcel", img: "assets/menu/lamprais-chicken.webp", thumb: "assets/menu/thumbs/lamprais-chicken.webp", desc: "" },
    { id: "rice-fish", name: "Rice & Fish", category: "fried-rice", price: 1200, img: "", thumb: "", desc: "" },
    { id: "lamprais", name: "Lamprais", category: "fried-rice", price: 1700, img: "", thumb: "", desc: "" },
    { id: "lamprais-mutton", name: "Lamprais Mutton", category: "fried-rice", price: 2000, img: "", thumb: "", desc: "" },
    { id: "rice-prawns", name: "Rice & Prawns", category: "fried-rice", price: 1500, img: "", thumb: "", desc: "" },
    { id: "chicken-noodles", name: "Chicken Noodles", category: "noodles", price: 1500, img: "assets/menu/chicken-noodles.webp", thumb: "assets/menu/thumbs/chicken-noodles.webp", desc: "" },
    { id: "beef-noodles", name: "Beef Noodles", category: "noodles", price: 1750, img: "assets/menu/beef-noodles.webp", thumb: "assets/menu/thumbs/beef-noodles.webp", desc: "" },
    { id: "mutton-noodles", name: "Mutton Noodles", category: "noodles", price: 2500, img: "assets/menu/mutton-noodles.webp", thumb: "assets/menu/thumbs/mutton-noodles.webp", desc: "" },
    { id: "fish-noodles", name: "Fish Noodles", category: "noodles", price: 1300, portions: [{"name": "Small", "price": 1300}, {"name": "Large", "price": 1450}], img: "assets/menu/fish-noodles.webp", thumb: "assets/menu/thumbs/fish-noodles.webp", desc: "" },
    { id: "seafood-noodles", name: "Seafood Noodles", category: "noodles", price: 2000, img: "assets/menu/seafood-noodles.webp", thumb: "assets/menu/thumbs/seafood-noodles.webp", desc: "" },
    { id: "rich-food-mixed-noodles", name: "Rich Food Mixed Noodles", category: "noodles", price: 3000, img: "assets/menu/rich-food-mixed-noodles.webp", thumb: "assets/menu/thumbs/rich-food-mixed-noodles.webp", desc: "" },
    { id: "vegetable-noodles", name: "Vegetable Noodles", category: "noodles", price: 900, portions: [{"name": "Small", "price": 900}, {"name": "Large", "price": 1100}], img: "assets/menu/vegetable-noodles.webp", thumb: "assets/menu/thumbs/vegetable-noodles.webp", desc: "" },
    { id: "string-hopper", name: "String Hopper", category: "sl-specials", price: 10, portions: [{"name": "White", "price": 10}, {"name": "Red", "price": 12}], img: "assets/menu/string-hopper.webp", thumb: "assets/menu/thumbs/string-hopper.webp", desc: "" },
    { id: "milk-rice", name: "Milk Rice", category: "sl-specials", price: 250, img: "assets/menu/milk-rice.webp", thumb: "assets/menu/thumbs/milk-rice.webp", desc: "" },
    { id: "coconut-rotti", name: "Coconut Rotti", category: "sl-specials", price: 140, img: "assets/menu/coconut-rotti.webp", thumb: "assets/menu/thumbs/coconut-rotti.webp", desc: "" },
    { id: "egg-hopper", name: "Egg Hopper", category: "sl-specials", price: 120, img: "assets/menu/egg-hopper.webp", thumb: "assets/menu/thumbs/egg-hopper.webp", desc: "" },
    { id: "plain-hopper", name: "Plain Hopper", category: "sl-specials", price: 50, img: "assets/menu/plain-hopper.webp", thumb: "assets/menu/thumbs/plain-hopper.webp", desc: "" },
    { id: "pittu", name: "Pittu", category: "sl-specials", price: 250, img: "assets/menu/pittu.webp", thumb: "assets/menu/thumbs/pittu.webp", desc: "" },
    { id: "devilled-hopper", name: "Devilled Hopper", category: "sl-specials", price: 200, img: "assets/menu/devilled-hopper.webp", thumb: "assets/menu/thumbs/devilled-hopper.webp", desc: "" },
    { id: "cheese-hopper", name: "Cheese Hopper", category: "sl-specials", price: 200, img: "assets/menu/cheese-hopper.webp", thumb: "assets/menu/thumbs/cheese-hopper.webp", desc: "" },
    { id: "pineapple", name: "Pineapple", category: "sl-specials", price: 1500, img: "", thumb: "", desc: "" },
    { id: "beef-stew", name: "Beef Stew", category: "devilled", sub: "Stew", price: 1800, img: "assets/menu/beef-stew.webp", thumb: "assets/menu/thumbs/beef-stew.webp", desc: "" },
    { id: "chicken-stew", name: "Chicken Stew", category: "devilled", sub: "Stew", price: 1500, img: "assets/menu/chicken-stew.webp", thumb: "assets/menu/thumbs/chicken-stew.webp", desc: "" },
    { id: "fish-stew", name: "Fish Stew", category: "devilled", sub: "Stew", price: 1800, img: "assets/menu/fish-stew.webp", thumb: "assets/menu/thumbs/fish-stew.webp", desc: "" },
    { id: "devilled-chicken", name: "Devilled Chicken", category: "devilled", sub: "Devilled", price: 1500, img: "assets/menu/devilled-chicken.webp", thumb: "assets/menu/thumbs/devilled-chicken.webp", desc: "" },
    { id: "devilled-beef", name: "Devilled Beef", category: "devilled", sub: "Devilled", price: 1700, img: "assets/menu/devilled-beef.webp", thumb: "assets/menu/thumbs/devilled-beef.webp", desc: "" },
    { id: "devilled-mutton", name: "Devilled Mutton", category: "devilled", sub: "Devilled", price: 2000, img: "assets/menu/devilled-mutton.webp", thumb: "assets/menu/thumbs/devilled-mutton.webp", desc: "" },
    { id: "devilled-fish", name: "Devilled Fish", category: "devilled", sub: "Devilled", price: 1700, img: "assets/menu/devilled-fish.webp", thumb: "assets/menu/thumbs/devilled-fish.webp", desc: "" },
    { id: "devilled-prawns", name: "Devilled Prawns", category: "devilled", sub: "Devilled", price: 2000, featured: true, tag: "Signature Wok", img: "assets/menu/devilled-prawns.webp", thumb: "assets/menu/thumbs/devilled-prawns.webp", desc: "" },
    { id: "fried-beef", name: "Fried Beef", category: "devilled", sub: "Fried", price: 2100, img: "assets/menu/fried-beef.webp", thumb: "assets/menu/thumbs/fried-beef.webp", desc: "" },
    { id: "fried-chicken", name: "Fried Chicken", category: "devilled", sub: "Fried", price: 2000, img: "assets/menu/fried-chicken.webp", thumb: "assets/menu/thumbs/fried-chicken.webp", desc: "" },
    { id: "fried-mutton", name: "Fried Mutton", category: "devilled", sub: "Fried", price: 2500, img: "assets/menu/fried-mutton.webp", thumb: "assets/menu/thumbs/fried-mutton.webp", desc: "" },
    { id: "fried-fish", name: "Fried Fish", category: "devilled", sub: "Fried", price: 2500, img: "assets/menu/fried-fish.webp", thumb: "assets/menu/thumbs/fried-fish.webp", desc: "" },
    { id: "fried-prawns", name: "Fried Prawns", category: "devilled", sub: "Fried", price: 2500, img: "assets/menu/fried-prawns.webp", thumb: "assets/menu/thumbs/fried-prawns.webp", desc: "" },
    { id: "hot-butter-prawns", name: "Hot Butter Prawns", category: "seafood", price: 2500, featured: true, tag: "Coastal", img: "assets/menu/hot-butter-prawns.webp", thumb: "assets/menu/thumbs/hot-butter-prawns.webp", desc: "" },
    { id: "hot-butter-cuttlefish", name: "Hot Butter Cuttlefish", category: "seafood", price: 2900, img: "assets/menu/hot-butter-cuttlefish.webp", thumb: "assets/menu/thumbs/hot-butter-cuttlefish.webp", desc: "" },
    { id: "grilled-whole-fish", name: "Grilled Whole Fish", category: "seafood", price: 2500, img: "assets/menu/grilled-whole-fish.webp", thumb: "assets/menu/thumbs/grilled-whole-fish.webp", desc: "" },
    { id: "baked-crab", name: "Baked Crab", category: "seafood", price: 2900, featured: true, tag: "House Special", img: "assets/menu/baked-crab.webp", thumb: "assets/menu/thumbs/baked-crab.webp", desc: "" },
    { id: "mixed-seafood-platter", name: "Mixed Seafood Platter", category: "seafood", price: 3900, img: "assets/menu/mixed-seafood-platter.webp", thumb: "assets/menu/thumbs/mixed-seafood-platter.webp", desc: "" },
    { id: "beef-rotti", name: "Beef Rotti", category: "short-eats", price: 180, img: "assets/menu/beef-rotti.webp", thumb: "assets/menu/thumbs/beef-rotti.webp", desc: "Mixed with beef, vegetable and potato, onion, spices, toasted on the griddle." },
    { id: "chicken-rotti", name: "Chicken Rotti", category: "short-eats", price: 160, img: "assets/menu/chicken-rotti.webp", thumb: "assets/menu/thumbs/chicken-rotti.webp", desc: "Mixed with chicken, vegetable and potato, onion, spices, toasted on the griddle." },
    { id: "egg-roll", name: "Egg Roll", category: "short-eats", price: 150, img: "assets/menu/egg-roll.webp", thumb: "assets/menu/thumbs/egg-roll.webp", desc: "Blended potato, onion, spices with egg, deep fried." },
    { id: "fish-cutlet", name: "Fish Cutlet", category: "short-eats", price: 100, img: "assets/menu/fish-cutlet.webp", thumb: "assets/menu/thumbs/fish-cutlet.webp", desc: "Blended potato, onion, spices with fish, deep fried." },
    { id: "fish-roll", name: "Fish Roll", category: "short-eats", price: 150, img: "assets/menu/fish-roll.webp", thumb: "assets/menu/thumbs/fish-roll.webp", desc: "Blended potato, onion, spices with fish, deep fried." },
    { id: "fish-rotti", name: "Fish Rotti", category: "short-eats", price: 170, img: "assets/menu/fish-rotti.webp", thumb: "assets/menu/thumbs/fish-rotti.webp", desc: "Blended potato, onion, spices with fish, toasted on the griddle." },
    { id: "vegetable-rotti", name: "Vegetable Rotti", category: "short-eats", price: 120, img: "assets/menu/vegetable-rotti.webp", thumb: "assets/menu/thumbs/vegetable-rotti.webp", desc: "Mixed with vegetable and potato, onion, spices, toasted on the griddle." },
    { id: "egg-rotti", name: "Egg Rotti", category: "short-eats", price: 150, img: "assets/menu/egg-rotti.webp", thumb: "assets/menu/thumbs/egg-rotti.webp", desc: "" },
    { id: "plain-rotti", name: "Plain Rotti", category: "short-eats", price: 100, img: "assets/menu/plain-rotti.webp", thumb: "assets/menu/thumbs/plain-rotti.webp", desc: "" },
    { id: "cheese-toast", name: "Cheese Toast", category: "appetizers", price: 400, img: "assets/menu/cheese-toast.webp", thumb: "assets/menu/thumbs/cheese-toast.webp", desc: "" },
    { id: "garlic-toast", name: "Garlic Toast", category: "appetizers", price: 400, img: "assets/menu/garlic-toast.webp", thumb: "assets/menu/thumbs/garlic-toast.webp", desc: "" },
    { id: "chicken-soup", name: "Chicken Soup", category: "soups", price: 400, img: "assets/menu/chicken-soup.webp", thumb: "assets/menu/thumbs/chicken-soup.webp", desc: "" },
    { id: "vegetable-soup", name: "Vegetable Soup", category: "soups", price: 500, img: "assets/menu/vegetable-soup.webp", thumb: "assets/menu/thumbs/vegetable-soup.webp", desc: "" },
    { id: "beef-soup", name: "Beef Soup", category: "soups", price: 500, img: "assets/menu/beef-soup.webp", thumb: "assets/menu/thumbs/beef-soup.webp", desc: "" },
    { id: "vegetable-salad", name: "Vegetable Salad", category: "healthy", price: 650, img: "assets/menu/vegetable-salad.webp", thumb: "assets/menu/thumbs/vegetable-salad.webp", desc: "" },
    { id: "mixed-vegetable-salad-with-fries", name: "Mixed Vegetable Salad with Fries", category: "healthy", price: 1000, img: "", thumb: "", desc: "" },
    { id: "boiled-vegetable-platter", name: "Boiled Vegetable Platter", category: "healthy", price: 1500, img: "assets/menu/boiled-vegetable-platter.webp", thumb: "assets/menu/thumbs/boiled-vegetable-platter.webp", desc: "" },
    { id: "coconut-sambol", name: "Coconut Sambol", category: "sides", price: 200, img: "assets/menu/coconut-sambol.webp", thumb: "assets/menu/thumbs/coconut-sambol.webp", desc: "" },
    { id: "rice-cup", name: "Rice Cup", category: "sides", price: 500, img: "assets/menu/rice-cup.webp", thumb: "assets/menu/thumbs/rice-cup.webp", desc: "" },
    { id: "fried-cashews", name: "Fried Cashews", category: "sides", price: 2000, img: "assets/menu/fried-cashews.webp", thumb: "assets/menu/thumbs/fried-cashews.webp", desc: "" },
    { id: "fried-garlic", name: "Fried Garlic", category: "sides", price: 1000, img: "assets/menu/fried-garlic.webp", thumb: "assets/menu/thumbs/fried-garlic.webp", desc: "" },
    { id: "papadam", name: "Papadam", category: "sides", price: 400, img: "assets/menu/papadam.webp", thumb: "assets/menu/thumbs/papadam.webp", desc: "" },
    { id: "boiled-egg", name: "Boiled Egg", category: "sides", price: 100, img: "assets/menu/boiled-egg.webp", thumb: "assets/menu/thumbs/boiled-egg.webp", desc: "" },
    { id: "cashews-with-garlic", name: "Cashews with Garlic", category: "sides", price: 2500, img: "", thumb: "", desc: "" },
    { id: "french-fries", name: "French Fries", category: "sides", price: 800, img: "", thumb: "", desc: "" },
    { id: "chicken-curry", name: "Chicken Curry", category: "sides", price: 600, img: "", thumb: "", desc: "" },
    { id: "beef-curry", name: "Beef Curry", category: "sides", price: 700, img: "", thumb: "", desc: "" },
    { id: "fish-curry", name: "Fish Curry", category: "sides", price: 700, img: "", thumb: "", desc: "" },
    { id: "mutton-curry", name: "Mutton Curry", category: "sides", price: 800, img: "", thumb: "", desc: "" },
    { id: "prawn-curry", name: "Prawn Curry", category: "sides", price: 800, img: "", thumb: "", desc: "" },
    { id: "dhal-curry", name: "Dhal Curry", category: "sides", price: 400, img: "", thumb: "", desc: "" },
    { id: "potato-curry", name: "Potato Curry", category: "sides", price: 400, img: "", thumb: "", desc: "" },
    { id: "devilled-chips", name: "Devilled Chips", category: "sides", price: 3600, img: "", thumb: "", desc: "" },
    { id: "sri-lankan-omelette", name: "Sri Lankan Omelette", category: "sides", price: 600, img: "", thumb: "", desc: "" },
    { id: "sides-chilli-paste", name: "Chilli Paste", category: "sides", price: 150, img: "", thumb: "", desc: "" },
    { id: "brinjal-moju", name: "Brinjal Moju", category: "sides", price: 600, img: "", thumb: "", desc: "" },
    { id: "watalappan", name: "Watalappan", category: "desserts", price: 400, featured: true, tag: "Sweet Finale", img: "assets/menu/watalappan.webp", thumb: "assets/menu/thumbs/watalappan.webp", desc: "" },
    { id: "curd-honey", name: "Curd & Honey", category: "desserts", price: 300, img: "assets/menu/curd-honey.webp", thumb: "assets/menu/thumbs/curd-honey.webp", desc: "" },
    { id: "fruit-salad", name: "Fruit Salad", category: "desserts", price: 400, img: "", thumb: "", desc: "" },
    { id: "ice-cream", name: "Ice Cream", category: "desserts", price: 300, img: "assets/menu/ice-cream.webp", thumb: "assets/menu/thumbs/ice-cream.webp", desc: "" },
    { id: "fresh-pineapple-juice", name: "Fresh Pineapple Juice", category: "juice", price: 1200, img: "assets/menu/fresh-pineapple-juice.webp", thumb: "assets/menu/thumbs/fresh-pineapple-juice.webp", desc: "" },
    { id: "fresh-avocado-juice", name: "Fresh Avocado Juice", category: "juice", price: 1200, img: "assets/menu/fresh-avocado-juice.webp", thumb: "assets/menu/thumbs/fresh-avocado-juice.webp", desc: "" },
    { id: "fresh-wood-apple-juice", name: "Fresh Wood Apple Juice", category: "juice", price: 1200, img: "assets/menu/fresh-wood-apple-juice.webp", thumb: "assets/menu/thumbs/fresh-wood-apple-juice.webp", desc: "" },
    { id: "fresh-lime-quencher", name: "Fresh Lime Quencher", category: "juice", price: 1200, img: "assets/menu/fresh-lime-quencher.webp", thumb: "assets/menu/thumbs/fresh-lime-quencher.webp", desc: "" },
    { id: "passion-fruit-mojito", name: "Passion Fruit Mojito", category: "juice", price: 1200, img: "assets/menu/passion-fruit-mojito.webp", thumb: "assets/menu/thumbs/passion-fruit-mojito.webp", desc: "" },
    { id: "strawberry-mojito", name: "Strawberry Mojito", category: "juice", price: 1200, img: "assets/menu/strawberry-mojito.webp", thumb: "assets/menu/thumbs/strawberry-mojito.webp", desc: "" },
    { id: "ginger-passion", name: "Ginger Passion", category: "juice", price: 1200, img: "assets/menu/ginger-passion.webp", thumb: "assets/menu/thumbs/ginger-passion.webp", desc: "" },
    { id: "lime-juice", name: "Lime Juice", category: "juice", price: 1200, img: "", thumb: "", desc: "" },
    { id: "mojito", name: "Mojito", category: "juice", price: 1200, img: "", thumb: "", desc: "" },
    { id: "milk-coffee", name: "Milk Coffee", category: "hot-drinks", price: 450, img: "assets/menu/milk-coffee.webp", thumb: "assets/menu/thumbs/milk-coffee.webp", desc: "" },
    { id: "black-tea", name: "Black Tea", category: "hot-drinks", price: 50, img: "assets/menu/black-tea.webp", thumb: "assets/menu/thumbs/black-tea.webp", desc: "" },
    { id: "green-tea", name: "Green Tea", category: "hot-drinks", price: 150, img: "", thumb: "", desc: "" },
    { id: "pepsi-can-250-ml", name: "Pepsi Can (250 ml)", category: "soft-drinks", price: 150, img: "assets/menu/pepsi-can-250-ml.webp", thumb: "assets/menu/thumbs/pepsi-can-250-ml.webp", desc: "" },
    { id: "pepsi-bottle-345-ml", name: "Pepsi Bottle (345 ml)", category: "soft-drinks", price: 120, img: "assets/menu/pepsi-bottle-345-ml.webp", thumb: "assets/menu/thumbs/pepsi-bottle-345-ml.webp", desc: "" },
    { id: "mirinda-can-250-ml", name: "Mirinda Can (250 ml)", category: "soft-drinks", price: 150, img: "assets/menu/mirinda-can-250-ml.webp", thumb: "assets/menu/thumbs/mirinda-can-250-ml.webp", desc: "" },
    { id: "mineral-water-500-ml", name: "Mineral Water (500 ml)", category: "soft-drinks", price: 100, img: "assets/menu/mineral-water-500-ml.webp", thumb: "assets/menu/thumbs/mineral-water-500-ml.webp", desc: "" },
    { id: "mineral-water-1-5-l", name: "Mineral Water (1.5 L)", category: "soft-drinks", price: 250, img: "assets/menu/mineral-water-1-5-l.webp", thumb: "assets/menu/thumbs/mineral-water-1-5-l.webp", desc: "" },
    { id: "ginger-beer", name: "Ginger Beer", category: "soft-drinks", price: 300, img: "assets/menu/ginger-beer.webp", thumb: "assets/menu/thumbs/ginger-beer.webp", desc: "" },
    { id: "7up-bottle-345-ml", name: "7UP Bottle (345 ml)", category: "soft-drinks", price: 120, img: "assets/menu/7up-bottle-345-ml.webp", thumb: "assets/menu/thumbs/7up-bottle-345-ml.webp", desc: "" },
    { id: "ice-cubes", name: "Ice Cubes", category: "soft-drinks", price: 2500, img: "", thumb: "", desc: "" },
    { id: "sprite-1-l", name: "Sprite (1 L)", category: "soft-drinks", price: 2500, img: "", thumb: "", desc: "" },
    { id: "orange-juice", name: "Orange Juice", category: "soft-drinks", price: 3000, img: "", thumb: "", desc: "" },
  ];

  const ICONS = {
    zoom: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  };

  const formatPKR = (n) => `Rs ${n.toLocaleString('en-PK')}`;
  const priceLabel = (dish) => (dish.portions ? `From ${formatPKR(dish.price)}` : formatPKR(dish.price));
  const portionsText = (dish) => (dish.portions || []).map((p) => `${p.name} ${formatPKR(p.price)}`).join(' · ');
  // Site root, worked out from this script's URL so the site runs from any sub-path
  // (e.g. GitHub Pages: /ColomboRichFood/) and from pages inside folders (/menu/).
  const ROOT = (() => {
    const s = document.currentScript || document.querySelector('script[src$="js/main.js"]');
    return s ? new URL('../', s.src).href : new URL('./', location.href).href;
  })();
  const asset = (p) => (p ? ROOT + p : p);
  const PLACEHOLDER = 'assets/img/logo-600.webp';

  const escapeHTML = (str) =>
    String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const dishCard = (dish, index = 0) => {
    const el = document.createElement('article');
    el.className = 'dish-card';
    el.style.setProperty('--i', String(Math.min(index, 12)));
    el.innerHTML = `
      <button type="button" class="dish-card__media" data-dish="${dish.id}" aria-label="View ${escapeHTML(dish.name)}">
        ${dish.thumb
          ? `<img src="${asset(dish.thumb)}" alt="${escapeHTML(dish.name)}" loading="lazy" decoding="async" width="520" height="470" />`
          : `<span class="dish-card__placeholder"><img src="${asset('assets/img/logo-mark.webp')}" alt="" loading="lazy" decoding="async" width="240" height="216" /></span>`}
        ${dish.tag ? `<span class="dish-card__tag">${escapeHTML(dish.tag)}</span>` : ''}
        <span class="dish-card__zoom" aria-hidden="true">${ICONS.zoom}</span>
      </button>
      <div class="dish-card__body">
        <div class="dish-card__head">
          <h3 class="dish-card__name">${escapeHTML(dish.name)}</h3>
          <span class="dish-card__price">${priceLabel(dish)}</span>
        </div>
        ${dish.desc ? `<p class="dish-card__desc">${escapeHTML(dish.desc)}</p>` : ''}
        ${dish.portions ? `<p class="dish-card__portions">${escapeHTML(portionsText(dish))}</p>` : ''}
        <div class="dish-card__meta">
          <span>${escapeHTML(dish.sub || CATEGORIES[dish.category] || '')}</span>
        </div>
      </div>`;
    return el;
  };

  /* =======================================================================
     PRELOADER & HERO INTRO
  ======================================================================= */
  const playIntro = () => {
    const hero = $('.hero, .page-hero');
    if (!hero) return;
    $$('[data-hero], .line > span', hero).forEach((el, i) => {
      if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', `${120 + i * 110}ms`);
    });
    requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-in')));
  };

  const initPreloader = () => {
    const pre = $('#preloader');
    if (!pre) return playIntro();

    let seen = false;
    try { seen = sessionStorage.getItem('crf_seen') === '1'; } catch (_) { /* storage blocked */ }

    if (seen || reduceMotion) {
      pre.remove();
      document.body.classList.remove('is-preloading');
      return playIntro();
    }

    const done = () => {
      if (pre.classList.contains('is-done')) return;
      pre.classList.add('is-done');
      document.body.classList.remove('is-preloading', 'is-locked');
      try { sessionStorage.setItem('crf_seen', '1'); } catch (_) { /* ignore */ }
      setTimeout(playIntro, 280);
      setTimeout(() => pre.remove(), 1200);
    };

    document.body.classList.add('is-locked');
    const minTime = new Promise((r) => setTimeout(r, 1400));
    const loaded = new Promise((r) => (document.readyState === 'complete' ? r() : window.addEventListener('load', r, { once: true })));
    Promise.all([minTime, loaded]).then(done);
    setTimeout(done, 3200); // safety net on slow connections
  };

  /* =======================================================================
     HEADER, SCROLL PROGRESS, BACK-TO-TOP
  ======================================================================= */
  const initScrollUI = () => {
    const header = $('#site-header');
    const progress = $('.scroll-progress');
    const toTop = $('.to-top');
    const ring = toTop && $('.ring-fg', toTop);
    const ringLen = ring ? 2 * Math.PI * Number(ring.getAttribute('r')) : 0;
    if (ring) {
      ring.style.strokeDasharray = String(ringLen);
      ring.style.strokeDashoffset = String(ringLen);
    }

    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(y / max, 1) : 0;

      if (header) {
        header.classList.toggle('is-scrolled', y > 40);
        const menuOpen = document.body.classList.contains('menu-open');
        const hide = !menuOpen && y > 420 && y > lastY + 2;
        const show = y < lastY - 2 || y <= 420;
        if (hide) header.classList.add('is-hidden');
        else if (show) header.classList.remove('is-hidden');
        document.body.classList.toggle('header-visible', !header.classList.contains('is-hidden'));
      }
      if (progress) progress.style.transform = `scaleX(${pct})`;
      if (toTop) {
        toTop.classList.toggle('is-visible', y > 600);
        if (ring) ring.style.strokeDashoffset = String(ringLen * (1 - pct));
      }
      lastY = y;
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();

    if (toTop) {
      toTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    }
  };

  /* =======================================================================
     MOBILE DRAWER
  ======================================================================= */
  const initDrawer = () => {
    const btn = $('#menu-toggle');
    const drawer = $('#drawer');
    if (!btn || !drawer) return;
    const panel = $('.drawer__panel', drawer);

    $$('.drawer__item', drawer).forEach((li, i) => li.style.setProperty('--i', String(i)));

    const setOpen = (open) => {
      btn.setAttribute('aria-expanded', String(open));
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      drawer.inert = !open;
      document.body.classList.toggle('menu-open', open);
      document.body.classList.toggle('is-locked', open);
      if (open) {
        setTimeout(() => {
          const target = $('.drawer__link[aria-current="page"]', drawer) || $('.drawer__link', drawer);
          if (target) target.focus({ preventScroll: true });
        }, 300);
      } else {
        btn.focus({ preventScroll: true });
      }
    };

    drawer.inert = true;
    btn.addEventListener('click', () => setOpen(true));
    $$('[data-drawer-close]', drawer).forEach((el) => el.addEventListener('click', () => setOpen(false)));
    $$('a', drawer).forEach((a) => a.addEventListener('click', () => setOpen(false)));

    // Swipe right to close
    let sx = null;
    panel.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    panel.addEventListener('touchend', (e) => {
      if (sx !== null && e.changedTouches[0].clientX - sx > 70) setOpen(false);
      sx = null;
    }, { passive: true });

    document.addEventListener('keydown', (e) => {
      if (!drawer.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        setOpen(false);
      } else if (e.key === 'Tab') {
        const items = $$('a[href], button:not([disabled])', panel);
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    window.matchMedia('(min-width: 1080px)').addEventListener('change', (mq) => {
      if (mq.matches && drawer.classList.contains('is-open')) setOpen(false);
    });
  };

  /* =======================================================================
     FOOTER: cursor-following glow + back-to-top link
  ======================================================================= */
  const initFooter = () => {
    $$('[data-to-top]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    }));

    const foot = $('.footer');
    const glow = foot && $('.footer__glow', foot);
    if (!glow || !finePointer || reduceMotion) return;
    let raf = 0;
    foot.addEventListener('pointermove', (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = foot.getBoundingClientRect();
        glow.style.setProperty('--mx', `${e.clientX - r.left}px`);
        glow.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  };

  /* =======================================================================
     SCROLL REVEALS, COUNTERS, PARALLAX
  ======================================================================= */
  const initReveals = () => {
    $$('[data-stagger]').forEach((group) => {
      const step = Number(group.dataset.stagger) || 110;
      $$('[data-reveal]', group).forEach((el, i) => el.style.setProperty('--d', `${i * step}ms`));
    });

    const els = $$('[data-reveal]');
    if (!('IntersectionObserver' in window) || reduceMotion) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    // A fully clipped element never "intersects", so clip reveals watch their parent instead.
    const clipIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        $$(':scope > [data-reveal="clip"]', entry.target).forEach((el) => el.classList.add('is-in'));
        clipIO.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });

    els.forEach((el) => {
      if (el.dataset.reveal === 'clip' && el.parentElement) clipIO.observe(el.parentElement);
      else io.observe(el);
    });
  };

  const initCounters = () => {
    const nums = $$('[data-count]');
    if (!nums.length) return;
    const run = (el) => {
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      if (reduceMotion) {
        el.textContent = target + suffix;
        return;
      }
      const dur = 1600;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - t, 4);
        el.textContent = Math.round(target * eased) + suffix;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if (!('IntersectionObserver' in window)) return nums.forEach(run);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          run(e.target);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.6 });
    nums.forEach((n) => io.observe(n));
  };

  const initParallax = () => {
    const els = $$('[data-parallax]');
    if (!els.length || reduceMotion) return;
    const mq = window.matchMedia('(min-width: 768px)');
    let ticking = false;

    const update = () => {
      ticking = false;
      if (!mq.matches) {
        els.forEach((el) => { el.style.transform = ''; });
        return;
      }
      const vh = window.innerHeight;
      els.forEach((el) => {
        const host = el.parentElement;
        const rect = host.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        const speed = Number(el.dataset.parallax) || 0.12;
        const offset = (rect.top + rect.height / 2 - vh / 2) * -speed;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  };

  /* =======================================================================
     LIGHTBOX (dishes + photo gallery)
  ======================================================================= */
  const Lightbox = (() => {
    const box = $('#lightbox');
    if (!box) return { openDish() {}, openPhotos() {} };

    const img = $('.lightbox__media img', box);
    const title = $('.lightbox__title', box);
    const eyebrow = $('[data-lb-eyebrow]', box);
    const price = $('.lightbox__price', box);
    const desc = $('.lightbox__desc', box);
    const spice = $('[data-lb-spice]', box);
    const prevBtn = $('.lightbox__nav--prev', box);
    const nextBtn = $('.lightbox__nav--next', box);
    const closeBtn = $('.lightbox__close', box);

    let photos = [];
    let index = 0;
    let returnFocus = null;

    const show = () => {
      returnFocus = document.activeElement;
      box.classList.add('is-open');
      box.setAttribute('aria-hidden', 'false');
      box.inert = false;
      document.body.classList.add('is-locked');
      setTimeout(() => closeBtn.focus({ preventScroll: true }), 50);
    };

    const close = () => {
      box.classList.remove('is-open');
      box.setAttribute('aria-hidden', 'true');
      box.inert = true;
      if (!document.body.classList.contains('menu-open')) document.body.classList.remove('is-locked');
      if (returnFocus && returnFocus.focus) returnFocus.focus({ preventScroll: true });
    };

    const setContent = (o) => {
      img.src = o.src;
      img.alt = o.alt || o.title || '';
      title.textContent = o.title || '';
      eyebrow.textContent = o.eyebrow || '';
      eyebrow.hidden = !o.eyebrow;
      price.textContent = o.price || '';
      price.hidden = !o.price;
      desc.textContent = o.desc || '';
      desc.hidden = !o.desc;
      spice.innerHTML = o.spice || '';
      spice.hidden = !o.spice;
    };

    // Attribution for Creative Commons menu photos (shown under the dish details)
    let creditEl = null;
    const setCredit = (c) => {
      if (!creditEl) {
        creditEl = document.createElement('p');
        creditEl.className = 'lightbox__credit';
        desc.insertAdjacentElement('afterend', creditEl);
      }
      creditEl.hidden = !c;
      creditEl.innerHTML = c
        ? `Photo: <a href="${escapeHTML(c.url)}" target="_blank" rel="noopener">${escapeHTML(c.by)}</a>, ${escapeHTML(c.license)} (resized)`
        : '';
    };

    const renderPhoto = () => {
      const p = photos[index];
      setContent({ src: p.src, alt: p.alt, title: p.caption, eyebrow: `${index + 1} / ${photos.length}` });
    };
    const step = (dir) => {
      if (!photos.length) return;
      index = (index + dir + photos.length) % photos.length;
      renderPhoto();
    };

    box.inert = true;
    $$('[data-lb-close]', box).forEach((el) => el.addEventListener('click', close));
    prevBtn.addEventListener('click', () => step(-1));
    nextBtn.addEventListener('click', () => step(1));

    document.addEventListener('keydown', (e) => {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (box.classList.contains('lightbox--photo')) {
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === 'ArrowRight') step(1);
      }
      if (e.key === 'Tab') {
        const items = $$('button:not([hidden])', box).filter((b) => b.offsetParent !== null);
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // Swipe for photos on touch
    let sx = 0;
    let sy = 0;
    box.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    box.addEventListener('touchend', (e) => {
      if (!box.classList.contains('lightbox--photo')) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    }, { passive: true });

    return {
      openDish(dish) {
        box.classList.remove('lightbox--photo');
        box.classList.toggle('lightbox--noimg', !dish.img);
        setContent({
          src: asset(dish.img || PLACEHOLDER),
          alt: dish.name,
          title: dish.name,
          eyebrow: dish.sub ? `${CATEGORIES[dish.category]} · ${dish.sub}` : CATEGORIES[dish.category],
          price: priceLabel(dish),
          desc: [dish.desc, portionsText(dish)].filter(Boolean).join(' '),
        });
        setCredit(dish.credit);
        show();
      },
      openPhotos(list, start) {
        photos = list;
        index = start;
        box.classList.add('lightbox--photo');
        box.classList.remove('lightbox--noimg');
        setCredit(null);
        renderPhoto();
        show();
      },
    };
  })();

  // One delegated listener opens any dish card, anywhere
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-dish]');
    if (!trigger) return;
    const dish = MENU.find((d) => d.id === trigger.dataset.dish);
    if (dish) Lightbox.openDish(dish);
  });

  /* =======================================================================
     SIGNATURE SLIDER (home)
  ======================================================================= */
  const initSlider = (root) => {
    const track = $('.slider__track', root);
    const prev = $('[data-slider-prev]', root);
    const next = $('[data-slider-next]', root);
    const bar = $('.slider__progress span', root);
    if (!track) return;

    const stepSize = () => {
      const first = track.children[0];
      if (!first) return track.clientWidth;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return first.getBoundingClientRect().width + gap;
    };

    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      const visible = track.clientWidth / track.scrollWidth;
      const pos = max > 0 ? track.scrollLeft / max : 0;
      if (bar) bar.style.transform = `translateX(${(pos * (1 - visible) / visible) * 100}%) scaleX(1)`;
      if (bar) bar.style.width = `${visible * 100}%`;
      if (prev) prev.disabled = track.scrollLeft < 4;
      if (next) next.disabled = track.scrollLeft > max - 4;
    };

    prev && prev.addEventListener('click', () => track.scrollBy({ left: -stepSize(), behavior: 'smooth' }));
    next && next.addEventListener('click', () => track.scrollBy({ left: stepSize(), behavior: 'smooth' }));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    window.addEventListener('resize', update, { passive: true });

    // Mouse drag-to-scroll (touch uses native scrolling)
    let down = false;
    let moved = false;
    let startX = 0;
    let startScroll = 0;
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true;
      moved = false;
      startX = e.clientX;
      startScroll = track.scrollLeft;
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5 && !moved) {
        moved = true;
        track.classList.add('is-dragging');
      }
      if (moved) track.scrollLeft = startScroll - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      if (moved) {
        track.classList.remove('is-dragging');
        const s = stepSize();
        track.scrollTo({ left: Math.round(track.scrollLeft / s) * s, behavior: 'smooth' });
      }
    });
    track.addEventListener('click', (e) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    }, true);

    update();
  };

  const initFeatured = () => {
    const track = $('#featured-track');
    if (!track) return;
    MENU.filter((d) => d.featured).forEach((d, i) => track.appendChild(dishCard(d, i)));
    initSlider(track.closest('.slider'));
  };

  /* =======================================================================
     FULL MENU PAGE
  ======================================================================= */
  const initMenuPage = () => {
    const grid = $('#menu-grid');
    if (!grid) return;
    const chipsWrap = $('#menu-chips');
    const search = $('#menu-search');
    const count = $('#menu-count');
    const empty = $('#menu-empty');
    const reset = $('#menu-reset');

    const params = new URLSearchParams(location.search);
    let cat = CATEGORIES[params.get('cat')] ? params.get('cat') : 'all';
    let q = '';

    const cats = [['all', 'All items'], ...Object.entries(CATEGORIES)];
    chipsWrap.innerHTML = cats
      .map(([key, label]) => {
        const n = key === 'all' ? MENU.length : MENU.filter((d) => d.category === key).length;
        return `<button type="button" class="chip" data-cat="${key}" aria-pressed="${key === cat}">${escapeHTML(label)} <span class="chip__count">${n}</span></button>`;
      })
      .join('');

    const render = () => {
      const term = q.trim().toLowerCase();
      const list = MENU.filter((d) =>
        (cat === 'all' || d.category === cat) &&
        (!term || `${d.name} ${d.desc} ${d.tag || ''} ${d.sub || ''} ${CATEGORIES[d.category]}`.toLowerCase().includes(term))
      );
      grid.replaceChildren(...list.map((d, i) => dishCard(d, i)));
      empty.hidden = list.length > 0;
      count.textContent = `${list.length} ${list.length === 1 ? 'item' : 'items'}${cat !== 'all' ? ` in ${CATEGORIES[cat]}` : ''}${term ? ` matching “${q.trim()}”` : ''}`;
    };

    const setCat = (key, push = true) => {
      cat = key;
      $$('.chip', chipsWrap).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.cat === key)));
      const active = $(`.chip[data-cat="${key}"]`, chipsWrap);
      if (active && chipsWrap.scrollWidth > chipsWrap.clientWidth) {
        chipsWrap.scrollTo({ left: active.offsetLeft - chipsWrap.clientWidth / 2 + active.offsetWidth / 2, behavior: 'smooth' });
      }
      if (push) {
        const url = new URL(location.href);
        if (key === 'all') url.searchParams.delete('cat');
        else url.searchParams.set('cat', key);
        history.replaceState(null, '', url);
      }
      render();
    };

    chipsWrap.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (chip) setCat(chip.dataset.cat);
    });

    let t;
    search.addEventListener('input', () => {
      clearTimeout(t);
      t = setTimeout(() => {
        q = search.value;
        render();
      }, 120);
    });

    reset.addEventListener('click', () => {
      search.value = '';
      q = '';
      setCat('all');
      search.focus();
    });

    render();
  };

  /* =======================================================================
     GALLERY (home bento + gallery page with filters)
  ======================================================================= */
  const initGalleries = () => {
    $$('[data-gallery]').forEach((gal) => {
      const items = () => $$('[data-photo]', gal).filter((el) => !el.closest('[hidden]'));
      gal.addEventListener('click', (e) => {
        const item = e.target.closest('[data-photo]');
        if (!item) return;
        const list = items();
        const photos = list.map((el) => ({
          src: el.dataset.photo,
          alt: $('img', el).alt,
          caption: el.dataset.caption || $('img', el).alt,
        }));
        Lightbox.openPhotos(photos, Math.max(list.indexOf(item), 0));
      });
    });

    const filters = $('#gallery-filters');
    if (filters) {
      const grid = $('#gallery-grid');
      filters.addEventListener('click', (e) => {
        const chip = e.target.closest('.chip');
        if (!chip) return;
        const f = chip.dataset.filter;
        $$('.chip', filters).forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        $$('.masonry__cell', grid).forEach((cell) => {
          const show = f === 'all' || cell.dataset.type === f;
          cell.hidden = !show;
          if (show && !reduceMotion) {
            cell.animate(
              [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }],
              { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
            );
          }
        });
      });
    }
  };

  /* =======================================================================
     FAQ ACCORDION
  ======================================================================= */
  const initFaq = () => {
    $$('.faq__q').forEach((q) => {
      q.addEventListener('click', () => {
        const open = q.getAttribute('aria-expanded') === 'true';
        q.setAttribute('aria-expanded', String(!open));
      });
    });
  };

  /* =======================================================================
     LIVE OPENING STATUS (Asia/Karachi)
     Every day 12:00 PM – 12:00 AM (midnight)
  ======================================================================= */
  const HOURS = { open: 12 * 60, close: 24 * 60 };
  const fmtTime = (mins) => {
    const h = Math.floor(mins / 60) % 24;
    const m = mins % 60;
    const ap = h >= 12 ? 'PM' : 'AM';
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${ap}`;
  };
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const karachiNow = () => {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Karachi', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      }).formatToParts(new Date());
      const get = (t) => parts.find((p) => p.type === t).value;
      return { day: DAYS.indexOf(get('weekday')), mins: (Number(get('hour')) % 24) * 60 + Number(get('minute')) };
    } catch (_) {
      const d = new Date();
      return { day: d.getDay(), mins: d.getHours() * 60 + d.getMinutes() };
    }
  };

  const openStatus = () => {
    const { day, mins } = karachiNow();
    if (mins < HOURS.open) return { open: false, text: `Closed · Opens today at ${fmtTime(HOURS.open)}`, day };
    if (mins >= HOURS.close) return { open: false, text: `Closed · Opens tomorrow ${fmtTime(HOURS.open)}`, day };
    return { open: true, text: `Open now · Until ${fmtTime(HOURS.close)}`, day };
  };

  const initOpenStatus = () => {
    const targets = $$('[data-open-status]');
    const rows = $$('.hours__row[data-days]');
    if (!targets.length && !rows.length) return;
    const apply = () => {
      const s = openStatus();
      targets.forEach((el) => {
        const dot = $('.status-dot', el);
        const txt = $('[data-open-text]', el) || el;
        if (dot) {
          dot.classList.toggle('is-open', s.open);
          dot.classList.toggle('is-closed', !s.open);
        }
        txt.textContent = s.text;
      });
      rows.forEach((r) => r.classList.toggle('is-today', r.dataset.days.split(',').map(Number).includes(s.day)));
    };
    apply();
    setInterval(apply, 60 * 1000);
  };

  /* =======================================================================
     BOOT
  ======================================================================= */
  const boot = () => {
    initPreloader();
    initScrollUI();
    initDrawer();
    initFooter();
    initFeatured();
    initMenuPage();
    initReveals();
    initCounters();
    initParallax();
    initGalleries();
    initFaq();
    initOpenStatus();
    $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
