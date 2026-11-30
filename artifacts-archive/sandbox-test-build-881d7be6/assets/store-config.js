/* Pirates of Ybor store settings. © 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy
   Doubloons are won in the games. Blue Bucs are bought with a card and spent on Gladiator Pirate skins.
   SANDBOX BUILD: every stripeLink below is a Stripe test-mode link (buy.stripe.com/test_...).
   No real card is charged. Test card: 4242 4242 4242 4242, any future date, any CVC.
   To go live:
   1. In live Stripe, make one Payment Link per pack at exactly these prices (USD, before tax).
   2. Set each link's "after payment" redirect to:
        https://piratesofybor.com/shop.html?session_id={CHECKOUT_SESSION_ID}
   3. Paste each live link into stripeLink below and set sandbox to false.
   4. In Supabase (project pirates-of-ybor) the secret STRIPE_SECRET_KEY must be set.
   The claim server checks every payment with Stripe and pays each one out once.
   Never put a Stripe secret key in this file: it is public. */
window.POY_STORE={
  cardPaymentsOn:true,
  sandbox:true,
  claimUrl:"https://uizbohxmekiibbocxndo.supabase.co/functions/v1/claim-doubloons",
  /* All Access: one payment of $1.00 (before tax) for one year. No auto-renewal. Live: make a matching one-time $1.00 Payment Link with the same redirect. */
  access:{price:"$1.00",stripeLink:"https://buy.stripe.com/test_28EbIU1Ra4e69PV86BfQI07"},
  packs:[
    {id:"pack100",bucs:100,price:"$0.99",stripeLink:"https://buy.stripe.com/test_fZufZaeDWaCu2nt5YtfQI01"},
    {id:"pack550",bucs:550,price:"$4.99",stripeLink:"https://buy.stripe.com/test_7sY6oA53m5iabY3biNfQI02"},
    {id:"pack1200",bucs:1200,price:"$9.99",stripeLink:"https://buy.stripe.com/test_cNi8wIdzSh0SgejdqVfQI03"},
    {id:"pack2600",bucs:2600,price:"$19.99",stripeLink:"https://buy.stripe.com/test_aFa00cbrKbGy5zFfz3fQI04"}
  ]
};
