// Redeploy checkout function to load the production Stripe credential updated on 2026-10-26.
const hairScents=["Fresh Cotton","Velvet Cherry","Honey Silk","Cucumber Dew","Glacier Mint","Island Breeze"];
const featuredPrices={"SS-HAIR-3":{"name":"HairSessed Conditioning Shampoo Bars – Set of 3","cents":1995},"SS-MAHOGANY-TRIO":{"name":"Mahogany Teakwood Body Care Trio","cents":1895},"SS-BODYWASH-16":{"name":"SkinSessed 16 oz Deep Hydration Body Wash","cents":1595},"SS-SCRUB-7":{"name":"7 oz Foaming Body Scrub","cents":1399},"SS-BALM-1":{"name":"1 oz Dessert Balm Glide Stick","cents":1095},"SS-GIFT-COMPLETE":{"name":"Complete SkinSessed Gift Set","cents":3995},"SS-SOAP-5":{"name":"5 Goat Milk Soap Sampler Bars","cents":1595},"SS-LIPSEAL-6":{"name":"6 Lip Seals Lip Balm Collection","cents":1525},"SS-BODYWASH-3":{"name":"Deep Hydration Body Wash – Set of 3","cents":1495},"SS-BODYWASH-5":{"name":"Deep Hydration Body Wash Travel Sampler – Set of 5","cents":1875},"SS-SCRUB-3":{"name":"Foaming Body Scrub Sampler – Set of 3","cents":2995}};
const lipSealFlavors=["Banana Pudding","Birthday Cake","Black Cherry Merlot","Blueberry Pound Cake","Caramel Nut Muffin","Cherry Vanilla","Chocolate Truffle","Frosted Mint","Kiwi Watermelon","Lemon Meringue Pie","Malibu Rum Cupcakes","Maple Cream","Orange Chiffon Cake","Peaches and Cream","Raspberry Mimosa"];
const prices={
"SS-SCRUB-11":"price_1UEK4fQjUAwLUc01j0kuNrdd",
"SS-SECOND-6":"price_1UEK4mQjUAwLUc01Eer8aH7D",
"SS-SECOND-10":"price_1UEKm1QjUAwLUc01E4Mmpz6b",
"SS-LIQSAT-2":"price_1UEKqVQjUAwLUc01VARuqzz2",
"SS-FIRM-6":"price_1UEK54QjUAwLUc01ImpK8t09",
"SS-FIRM-10":"price_1UEK5AQjUAwLUc01x88cg4AN"
};
const allowedOrigins=["https://skinsessed.com","https://www.skinsessed.com","https://frolicking-toffee-82ff8f.netlify.app","https://skinsessed-public-checkout.netlify.app"];
const corsOrigin="https://skinsessed.com";
const headers={"Content-Type":"application/json","Access-Control-Allow-Origin":corsOrigin,"Vary":"Origin","Cache-Control":"no-store"};
export default async function handler(req){
 if(req.method==="OPTIONS") return new Response(null,{status:204,headers:{...headers,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type"}});
 if(req.method==="GET")return new Response(JSON.stringify({ready:Boolean(Netlify.env.get("STRIPE_SECRET_KEY"))}),{status:200,headers});
 if(req.method!=="POST")return new Response(JSON.stringify({error:"Method not allowed"}),{status:405,headers});
 if(req.headers.get("origin")&&!allowedOrigins.includes(req.headers.get("origin")))return new Response(JSON.stringify({error:"Unrecognized origin"}),{status:403,headers});
 const key=String(Netlify.env.get("STRIPE_SECRET_KEY")||"").replace(/[\u200B-\u200D\u2060\uFEFF]/g,"").trim().replace(/^["\x27]|["\x27]$/g,"").trim();
 if(!key)return new Response(JSON.stringify({error:"Secure checkout is not configured yet. Please contact SkinSessed."}),{status:503,headers});
 try {
  const raw=await req.text();const body=req.headers.get("content-type")?.includes("application/x-www-form-urlencoded")?JSON.parse(new URLSearchParams(raw).get("cart")||"{}"):JSON.parse(raw);const items=body.items;
  if(!Array.isArray(items)||items.length<1||items.length>30)throw Error("Choose 1 to 30 cart items.");
  // A stable browser-generated checkout attempt lets Stripe safely replay duplicate requests.
  const checkoutAttemptId=typeof body.checkoutAttemptId==="string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.checkoutAttemptId)?body.checkoutAttemptId:null;
  const params=new URLSearchParams();if(checkoutAttemptId)params.set("metadata[checkout_attempt_id]",checkoutAttemptId);params.set("mode","payment");params.set("success_url","https://skinsessed.com/shop.html?checkout=success");params.set("cancel_url","https://skinsessed.com/shop.html?checkout=cancel");
  params.append("shipping_address_collection[allowed_countries][0]","US");
  params.append("shipping_options[0][shipping_rate_data][type]","fixed_amount");
  params.append("shipping_options[0][shipping_rate_data][fixed_amount][amount]","0");
  params.append("shipping_options[0][shipping_rate_data][fixed_amount][currency]","usd");
  params.append("shipping_options[0][shipping_rate_data][display_name]","Free U.S. shipping");
  let total=0;
  let giftBoxes=0;
  items.forEach((item,i)=>{
   if(!item||!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>20)throw Error("Invalid quantity.");
   total+=item.quantity;if(total>30)throw Error("Maximum 30 items per order.");
   const sku=String(item.sku||"");
   if(["SS-CHERRY-BRULEE-3","SS-RASPBERRY-4","SS-BLISS-4"].includes(sku))throw Error("This sold-out product is no longer available.");
   const giftBoxQuantity=item.giftBoxQuantity===undefined?0:item.giftBoxQuantity;
   if(!Number.isInteger(giftBoxQuantity)||giftBoxQuantity<0||giftBoxQuantity>item.quantity||(giftBoxQuantity>0&&sku!=="SS-GIFT-COMPLETE"))throw Error("Invalid luxury gift box quantity.");
   giftBoxes+=giftBoxQuantity;
   const price=prices[sku];if(!price&&!featuredPrices[sku])throw Error("Unknown product.");
   if(price)params.append(`line_items[${i}][price]`,price);
   else if(featuredPrices[sku]){const fp=featuredPrices[sku];params.append(`line_items[${i}][price_data][currency]`,"usd");params.append(`line_items[${i}][price_data][unit_amount]`,String(fp.cents));params.append(`line_items[${i}][price_data][product_data][name]`,fp.name)}
   params.append(`line_items[${i}][quantity]`,String(item.quantity));
   const choices=Array.isArray(item.scents)?item.scents:[];
   if(choices.length>12||choices.some(v=>typeof v!=="string"||v.length>80))throw Error("Invalid scent selections.");
   if(sku==="SS-HAIR-3"&&(choices.length!==3||choices.some(v=>!hairScents.includes(v))))throw Error("Choose three approved HairSessed shampoo bar scents before checkout.");
   if(sku==="SS-LIPSEAL-6"&&(choices.length!==6||choices.some(v=>!lipSealFlavors.includes(v))))throw Error("Choose six approved Lip Seal flavors before checkout.");
   const scentRules={"SS-BODYWASH-3":{"n":3,"opts":["Banana Pudding","Birthday Cake","Black Cherry Merlot","Blueberry Pound Cake","Caramel Nut Muffin","Cherry Vanilla Swirl","Cucumber Melon","Fresh Clean Linen","Frosted Eucalyptus Mint","Kiwi Watermelon","Lemon Meringue Pie","Mahogany Teakwood","Malibu Rum Cupcakes","Maple Cream","Oatmeal Milk & Honey","Orange Chiffon Cake","Peaches & Cream","Raspberry Mimosa"]},"SS-BODYWASH-5":{"n":5,"opts":["Banana Pudding","Birthday Cake","Black Cherry Merlot","Blueberry Pound Cake","Caramel Nut Muffin","Cherry Vanilla Swirl","Cucumber Melon","Fresh Clean Linen","Frosted Eucalyptus Mint","Kiwi Watermelon","Lemon Meringue Pie","Mahogany Teakwood","Malibu Rum Cupcakes","Maple Cream","Oatmeal Milk & Honey","Orange Chiffon Cake","Peaches & Cream","Raspberry Mimosa"]},"SS-SCRUB-3":{"n":3,"opts":["Birthday Cake","Banana Pudding","Black Cherry Merlot","Blueberry Pound Cake","Caramel Nut Muffin","Cherry Vanilla Swirl","Chocolate Crème Truffle","Cinnamon Apples","Cranberry Cheesecake","Cucumber Melon","Fresh Clean Linen","Frosted Eucalyptus Mint","Kiwi Watermelon","Lemon Meringue Pie","Mahogany Teakwood","Malibu Rum Cupcakes","Maple Pecan","Oatmeal Milk & Honey","Orange Chiffon Cake","Peaches & Cream","Raspberry Mimosa"]},"SS-GIFT-COMPLETE":{"n":1,"opts":["Cucumber Melon","Oatmeal Milk & Honey","Peaches & Cream","Blueberry Pound Cake","Cherry Vanilla Swirl"]},"SS-SOAP-5":{"n":5,"opts":["Banana Pudding","Birthday Cake","Black Cherry Merlot","Blueberry Pound Cake","Candy Cane","Caramel Nut Muffin","Cherry Vanilla Swirl","Chocolate Cream Truffle","Cinnamon Apples","Cucumber Melon","Fresh Clean Linen","Frosted Eucalyptus Mint","Grape Soda","Kiwi Watermelon","Lemon Meringue Pie","Malibu Rum Cupcakes","Maple Cream","Oatmeal Milk and Honey","Orange Chiffon Cake","Peaches and Cream","Raspberry Mimosa"]},"SS-SCRUB-7":{"n":1,"opts":["Birthday Cake","Banana Pudding","Black Cherry Merlot","Blueberry Pound Cake","Caramel Nut Muffin","Cherry Vanilla Swirl","Chocolate Crème Truffle","Cinnamon Apples","Cranberry Cheesecake","Cucumber Melon","Fresh Clean Linen","Frosted Eucalyptus Mint","Kiwi Watermelon","Lemon Meringue Pie","Mahogany Teakwood","Malibu Rum Cupcakes","Maple Pecan","Oatmeal Milk & Honey","Orange Chiffon Cake","Peaches & Cream","Raspberry Mimosa"]},"SS-SCRUB-11":{"n":1,"opts":["Birthday Cake","Banana Pudding","Black Cherry Merlot","Blueberry Pound Cake","Caramel Nut Muffin","Cherry Vanilla Swirl","Chocolate Crème Truffle","Cinnamon Apples","Cranberry Cheesecake","Cucumber Melon","Fresh Clean Linen","Frosted Eucalyptus Mint","Kiwi Watermelon","Lemon Meringue Pie","Mahogany Teakwood","Malibu Rum Cupcakes","Maple Pecan","Oatmeal Milk & Honey","Orange Chiffon Cake","Peaches & Cream","Raspberry Mimosa"]},"SS-SECOND-6":{"n":1,"opts":["Unscented","Birthday Cake","Banana Pudding","Black Cherry Merlot","Blueberry Pound Cake","Caramel Nut Muffin","Cherry Vanilla Swirl","Chocolate Crème Truffle","Cinnamon Apples","Cranberry Cheesecake","Cucumber Melon","Fresh Clean Linen","Frosted Eucalyptus Mint","Kiwi Watermelon","Lemon Meringue Pie","Mahogany Teakwood","Malibu Rum Cupcakes","Maple Pecan","Oatmeal Milk & Honey","Orange Chiffon Cake","Peaches & Cream","Raspberry Mimosa"]},"SS-SECOND-10":{"n":1,"opts":["Birthday Cake","Banana Pudding","Black Cherry Merlot","Blueberry Pound Cake","Caramel Nut Muffin","Cherry Vanilla Swirl","Chocolate Crème Truffle","Cinnamon Apples","Cranberry Cheesecake","Cucumber Melon","Fresh Clean Linen","Frosted Eucalyptus Mint","Kiwi Watermelon","Lemon Meringue Pie","Mahogany Teakwood","Malibu Rum Cupcakes","Maple Pecan","Oatmeal Milk & Honey","Orange Chiffon Cake","Peaches & Cream","Raspberry Mimosa"]},"SS-BALM-1":{"n":1,"opts":["Birthday Cake","Banana Pudding","Black Cherry Merlot","Blueberry Pound Cake","Caramel Nut Muffin","Cherry Vanilla Swirl","Chocolate Crème Truffle","Cinnamon Apples","Cranberry Cheesecake","Cucumber Melon","Fresh Clean Linen","Frosted Eucalyptus Mint","Kiwi Watermelon","Lemon Meringue Pie","Mahogany Teakwood","Malibu Rum Cupcakes","Maple Pecan","Oatmeal Milk & Honey","Orange Chiffon Cake","Peaches & Cream","Raspberry Mimosa"]}};
   if(scentRules[sku]&&(choices.length!==scentRules[sku].n||choices.some(v=>!scentRules[sku].opts.includes(v))))throw Error("Choose all required available scents before checkout.");
   if(sku==="SS-BODYWASH-16"&&(choices.length!==1||!["Banana Pudding","Birthday Cake","Blueberry Pound Cake","Cherry Vanilla Swirl","Cucumber Melon","Fresh Clean Linen","Frosted Eucalyptus Mint","Kiwi Watermelon","Lemon Meringue Pie","Malibu Rum Cupcakes","Oatmeal Milk & Honey","Orange Chiffon Cake","Peaches & Cream","Raspberry Mimosa"].includes(choices[0])))throw Error("Choose an available body wash fragrance before checkout.");
   const note=sku+" x"+item.quantity+(choices.length?" — "+choices.join(", "):"")+(giftBoxQuantity?" — Luxury gift box x"+giftBoxQuantity:"");
   if(note.length>490)throw Error("Please shorten scent selections.");
   params.append(`metadata[item_${i+1}]`,note);
  });
  if(giftBoxes){
   const i=items.length;
   params.append(`line_items[${i}][price_data][currency]`,"usd");
   params.append(`line_items[${i}][price_data][unit_amount]`,"700");
   params.append(`line_items[${i}][price_data][product_data][name]`,"SkinSessed Luxury Black Gift Box with Ribbon");
   params.append(`line_items[${i}][quantity]`,String(giftBoxes));
   params.append("metadata[luxury_gift_box_quantity]",String(giftBoxes));
  }
  const result=await fetch("https://api.stripe.com/v1/checkout/sessions",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/x-www-form-urlencoded",...(checkoutAttemptId?{"Idempotency-Key":"skinsessed-cart-"+checkoutAttemptId}:{})},body:params.toString()});
  const data=await result.json();if(!result.ok||!data.url){console.error("Stripe Checkout session failed",result.status,data?.error?.type||"",data?.error?.code||"",data?.error?.message||"");throw Error("Stripe checkout error: "+(data?.error?.message||"Request rejected")+" (HTTP "+result.status+").")}
  if(req.headers.get("content-type")?.includes("application/x-www-form-urlencoded"))return Response.redirect(data.url,303);
  return new Response(JSON.stringify({url:data.url}),{status:200,headers});
 }catch(e){return new Response(JSON.stringify({error:e.message||"Checkout failed"}),{status:400,headers});}
}
