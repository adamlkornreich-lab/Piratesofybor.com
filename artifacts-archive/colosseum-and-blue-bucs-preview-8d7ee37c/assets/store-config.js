/* Pirates of Ybor store settings. © 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy
   Doubloons are won in the games. Blue Bucs are bought with a card and spent on Gladiator Pirate skins.
   To switch on card payments:
   1. In Stripe, make one Payment Link per pack at exactly these prices (USD, before tax).
   2. Set each link's "after payment" redirect to:
        https://piratesofybor.com/shop.html?session_id={CHECKOUT_SESSION_ID}
   3. Paste each link into stripeLink below and set cardPaymentsOn to true.
   4. In Supabase (project pirates-of-ybor) the secret STRIPE_SECRET_KEY must be set.
   The claim server checks every payment with Stripe and pays each one out once.
   Never put a Stripe secret key in this file: it is public. */
window.POY_STORE={
  cardPaymentsOn:false,
  claimUrl:"https://uizbohxmekiibbocxndo.supabase.co/functions/v1/claim-doubloons",
  packs:[
    {id:"pack500",bucs:500,price:"$0.99",stripeLink:""},
    {id:"pack1500",bucs:1500,price:"$2.49",stripeLink:""},
    {id:"pack5000",bucs:5000,price:"$6.99",stripeLink:""}
  ]
};
