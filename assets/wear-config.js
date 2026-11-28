/* Island Wear catalog. © 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy
   To switch on card, Apple Pay and Google Pay checkout:
   1. In Stripe, make one Payment Link per item at the price shown here (USD).
      Stripe Checkout offers Apple Pay, Google Pay, cards and bank payments on its own page.
   2. Paste each link into stripeLink below. Items with no link stay "Reserve by email".
   Never put a Stripe secret key in this file: it is public. */
window.POY_WEAR=[
  {id:"tee",icon:"👕",name:"Ybor Cay Island Tee",price:"$26",sizes:["S","M","L","XL","2XL"],blurb:"Soft cotton tee with the Treasure Ship on the back.",stripeLink:""},
  {id:"aloha",icon:"🌺",name:"Pops & Pippy Aloha Shirt",price:"$44",sizes:["S","M","L","XL","2XL"],blurb:"Button-up island shirt with a Pops & Pippy print.",stripeLink:""},
  {id:"shorts",icon:"🩳",name:"Treasure Ship Board Shorts",price:"$38",sizes:["S","M","L","XL"],blurb:"Quick-dry shorts in iron black and blood red.",stripeLink:""},
  {id:"tank",icon:"🎧",name:"Mixmaster DJ Tank",price:"$24",sizes:["S","M","L","XL"],blurb:"Bouche's Mixmaster tank for the deck and the dance floor.",stripeLink:""},
  {id:"hoodie",icon:"🧥",name:"Flex Grotto Night Hoodie",price:"$52",sizes:["S","M","L","XL","2XL"],blurb:"Heavy hoodie for cool nights on 7th Ave.",stripeLink:""},
  {id:"rash",icon:"🏄",name:"Sunset Rash Guard",price:"$36",sizes:["S","M","L","XL"],blurb:"Long-sleeve sun shirt from Pippy's Surf & Skate Shack.",stripeLink:""},
  {id:"cap",icon:"🧢",name:"Captain's Snapback",price:"$28",sizes:["One size"],blurb:"Skull and crossed sabers, gold stitch.",stripeLink:""},
  {id:"bandana",icon:"🏴‍☠️",name:"Pirate Bandana",price:"$12",sizes:["One size"],blurb:"Red or black. Wear it like the crew.",stripeLink:""},
  {id:"slides",icon:"🩴",name:"Doubloon Slides",price:"$22",sizes:["7-8","9-10","11-12","13"],blurb:"Gold-coin footbed slides for the sandbar.",stripeLink:""}
];
