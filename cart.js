(async()=>{
"use strict";
const checkoutEndpoint="https://skinsessed-public-checkout.netlify.app/.netlify/functions/create-cart-checkout";
const directCheckoutLinks={
"SS-SCRUB-11":"https://buy.stripe.com/00wbJ36TTfrc6BGeND6sw01",
"SS-SECOND-6":"https://buy.stripe.com/dRmeVf4LLgvg1hmdJz6sw02",
"SS-SECOND-10":"https://buy.stripe.com/4gM7sN7XX7YKgcgcFv6sw07",
"SS-LIQSAT-2":"https://buy.stripe.com/4gMdRb5PP7YKf8c34V6sw08",
"SS-FIRM-6":"https://buy.stripe.com/14AcN70vvdj4bW048Z6sw05",
"SS-FIRM-10":"https://buy.stripe.com/7sY00l4LL1Am9NS0WN6sw06",
};
// Cart must initialize independently; checkout errors are shown only when purchasing.
const catalog=[
["SS-BODYWASH-3","Deep Hydration Body Wash – Set of 3",1495,"deep-hydration-body-wash-3-pack",3],
["SS-BODYWASH-5","Deep Hydration Body Wash Travel Sampler – Set of 5",1875,"deep-hydration-body-wash-5-pack",5],
["SS-SCRUB-3","Foaming Body Scrub Sampler – Set of 3",2995,"foaming-body-scrub-3-pack",3],
["SS-HAIR-3","HairSessed Conditioning Shampoo Bars – Set of 3",1995,"hairsessed-conditioning-shampoo-bars",3],
["SS-MAHOGANY-TRIO","Mahogany Teakwood Body Care Trio",1895,"mahogany-teakwood-trio",0],
["SS-SCRUB-7","7 oz Foaming Body Scrub",1399,"foaming-body-scrub-7oz",1],
["SS-SCRUB-11","11 oz Foaming Body Scrub",1699,"foaming-body-scrub-11oz",1],
["SS-SECOND-6","6 oz Second Skin Moisturizer",1399,"second-skin-moisturizer-6oz",1],
["SS-SECOND-10","10 oz Second Skin Moisturizer",1899,"second-skin-moisturizer-10oz",1],
["SS-LIQSAT-2","2 oz Liquid Satin Face Primer",1899,"liquid-satin-2oz",0],
["SS-BALM-1","1 oz Dessert Balm Glide Stick",1095,"dessert-balm-glide-stick-1oz",1],
["SS-GIFT-COMPLETE","Complete SkinSessed Gift Set",3995,"complete-skinsessed-gift-set",1],
["SS-SOAP-5","5 Goat Milk Soap Sampler Bars",1595,"goat-milk-soap-3-bar-set",5],
["SS-FIRM-6","6 oz Firming Complex",1499,"firming-complex-6oz",0],
["SS-FIRM-10","10 oz Firming Complex",2199,"firming-complex-10oz",0],
["SS-LIPSEAL-6","6 Lip Seals Lip Balm Collection",1525,"lip-seal-6-pack",6],
["SS-BODYWASH-16","16 oz Deep Hydration Body Wash",1595,"deep-hydration-body-wash-16oz",1]
].map(([sku,name,cents,slug,choices])=>({sku,name,cents,slug,choices}));
const scents=["Birthday Cake","Banana Pudding","Black Cherry Merlot","Blueberry Pound Cake","Caramel Nut Muffin","Cherry Vanilla Swirl","Chocolate Crème Truffle","Cinnamon Apples","Cranberry Cheesecake","Cucumber Melon","Fresh Clean Linen","Frosted Eucalyptus Mint","Kiwi Watermelon","Lemon Meringue Pie","Mahogany Teakwood","Malibu Rum Cupcakes","Maple Pecan","Oatmeal Milk & Honey","Orange Chiffon Cake","Peaches & Cream","Raspberry Mimosa"];
const lipSealFlavors=["Banana Pudding","Birthday Cake","Black Cherry Merlot","Blueberry Pound Cake","Caramel Nut Muffin","Cherry Vanilla","Chocolate Truffle","Frosted Mint","Kiwi Watermelon","Lemon Meringue Pie","Malibu Rum Cupcakes","Maple Cream","Orange Chiffon Cake","Peaches and Cream","Raspberry Mimosa"];
const bodyWashScents=["Banana Pudding","Birthday Cake","Blueberry Pound Cake","Cherry Vanilla Swirl","Cucumber Melon","Fresh Clean Linen","Frosted Eucalyptus Mint","Kiwi Watermelon","Lemon Meringue Pie","Malibu Rum Cupcakes","Oatmeal Milk & Honey","Orange Chiffon Cake","Peaches & Cream","Raspberry Mimosa"];
const bodyWashBundleScents=["Banana Pudding","Birthday Cake","Black Cherry Merlot","Blueberry Pound Cake","Caramel Nut Muffin","Cherry Vanilla Swirl","Cucumber Melon","Fresh Clean Linen","Frosted Eucalyptus Mint","Kiwi Watermelon","Lemon Meringue Pie","Mahogany Teakwood","Malibu Rum Cupcakes","Maple Cream","Oatmeal Milk & Honey","Orange Chiffon Cake","Peaches & Cream","Raspberry Mimosa"];
const giftSetScents=["Cucumber Melon","Oatmeal Milk & Honey","Peaches & Cream","Blueberry Pound Cake","Cherry Vanilla Swirl"];
const soapSamplerScents=["Banana Pudding","Birthday Cake","Black Cherry Merlot","Blueberry Pound Cake","Candy Cane","Caramel Nut Muffin","Cherry Vanilla Swirl","Chocolate Cream Truffle","Cinnamon Apples","Cucumber Melon","Fresh Clean Linen","Frosted Eucalyptus Mint","Grape Soda","Kiwi Watermelon","Lemon Meringue Pie","Malibu Rum Cupcakes","Maple Cream","Oatmeal Milk and Honey","Orange Chiffon Cake","Peaches and Cream","Raspberry Mimosa"];
const hairScents=["Fresh Cotton","Velvet Cherry","Honey Silk","Cucumber Dew","Glacier Mint","Island Breeze"];
const optionsFor=p=>p.sku==="SS-HAIR-3"?hairScents:p.sku==="SS-SOAP-5"?soapSamplerScents:p.sku==="SS-LIPSEAL-6"?lipSealFlavors:p.sku==="SS-BODYWASH-16"?bodyWashScents:p.sku==="SS-BODYWASH-3"||p.sku==="SS-BODYWASH-5"?bodyWashBundleScents:p.sku==="SS-GIFT-COMPLETE"?giftSetScents:p.sku==="SS-SECOND-6"?["Unscented",...scents]:scents;
const money=n=>"$"+(n/100).toFixed(2);
const giftBoxCents=700;
const giftBoxCount=item=>item.sku==="SS-GIFT-COMPLETE"&&Number.isInteger(item.giftBoxQuantity)?Math.max(0,Math.min(item.quantity,item.giftBoxQuantity)):0;
const itemCents=item=>catalog.find(p=>p.sku===item.sku).cents*item.quantity+giftBoxCents*giftBoxCount(item);
const storage="skinsessed-cart-v1";
const checkoutAttemptStorage="skinsessed-checkout-attempt-v2";
const checkoutSucceeded=new URLSearchParams(location.search).get("checkout")==="success";
// A completed Stripe redirect means this cart was purchased. Don't offer it for payment again.
if(checkoutSucceeded){try{localStorage.removeItem(storage);localStorage.removeItem(checkoutAttemptStorage)}catch{}}
function getCheckoutAttemptId(){
 const signature=JSON.stringify(cart.map(item=>({sku:item.sku,quantity:item.quantity,scents:item.scents||[],giftBoxQuantity:giftBoxCount(item)})));
 let previous=null;
 try{previous=JSON.parse(localStorage.getItem(checkoutAttemptStorage)||"null")}catch{}
 const age=Date.now()-Number(previous?.created||0);
 if(previous && previous.signature===signature && age>=0 && age<22*60*60*1000 &&
     /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(previous.id||""))
   return previous.id;
 const id=crypto.randomUUID();
 try{localStorage.setItem(checkoutAttemptStorage,JSON.stringify({id,signature,created:Date.now()}))}catch{}
 return id;
}
let cart=[];try{const saved=JSON.parse(localStorage.getItem(storage)||"[]");if(Array.isArray(saved))cart=saved.filter(x=>catalog.some(p=>p.sku===x.sku)&&Number.isInteger(x.quantity)&&x.quantity>0&&x.quantity<=20).slice(0,30)}catch{}
const save=()=>{try{localStorage.setItem(storage,JSON.stringify(cart))}catch(error){console.warn("Cart storage unavailable; current shopping session can still proceed.",error)}render()};
const css=document.createElement("style");css.textContent=`
.ss-cart-launch{position:fixed;z-index:9997;right:18px;bottom:18px;border:0;border-radius:50px;padding:15px 22px;background:#a9284d;color:white;font:700 15px Georgia,serif;box-shadow:0 5px 20px #0003;cursor:pointer}
.ss-cart-panel{position:fixed;z-index:9998;inset:0;background:#15101099;display:none;align-items:center;justify-content:center;padding:14px}
.ss-cart-panel.open{display:flex}.ss-cart-box{background:#fffaf5;border-radius:18px;padding:24px;max-width:660px;width:100%;max-height:92vh;overflow:auto;font:18px Georgia,serif;color:#2a1d17}
.ss-cart-box h2{margin:0 0 12px;font-size:30px}.ss-cart-item{border-bottom:1px solid #decbb8;padding:15px 0}.ss-cart-item strong{display:block}
.ss-cart-box button{cursor:pointer}.ss-cart-box input{width:72px;padding:8px;margin:8px}.ss-cart-box select{display:block;width:100%;padding:10px;margin:7px 0;border:1px solid #aa9181;background:white;border-radius:6px;font-size:15px}
.ss-cart-checkout{background:#a9284d;color:white;border:0;border-radius:10px;padding:14px;width:100%;font-weight:bold;font-size:18px}
.ss-cart-close{float:right;background:none;border:0;font-size:28px}.ss-cart-muted{font-size:15px;color:#715a50}.ss-cart-add{cursor:pointer}
`;document.head.append(css);
if(checkoutSucceeded){
 const confirmation=document.createElement("p");
 confirmation.setAttribute("role","status");
 confirmation.textContent="Thank you! Your payment was completed. Your cart has been cleared so it can't be paid again accidentally.";
 confirmation.style.cssText="padding:16px;margin:16px auto;max-width:760px;background:#f7eaf0;color:#632342;border-radius:8px;text-align:center;font:600 16px system-ui";
 (document.querySelector("main")||document.body).prepend(confirmation);
}
const panel=document.createElement("div");panel.className="ss-cart-panel";panel.setAttribute("role","dialog");panel.setAttribute("aria-label","SkinSessed shopping cart");
const box=document.createElement("div");box.className="ss-cart-box";panel.append(box);document.body.append(panel);
const launch=document.createElement("button");launch.className="ss-cart-launch";launch.type="button";document.body.append(launch);
launch.onclick=()=>{panel.classList.add("open");render()};panel.onclick=e=>{if(e.target===panel)panel.classList.remove("open")};
document.addEventListener("keydown",e=>{if(e.key==="Escape")panel.classList.remove("open")});
function add(product){
if(product.sku==="SS-HAIR-3"){
 const selectors=Array.from(document.querySelectorAll("[data-hair-scent]"));
 const selected=selectors.map(s=>s.value);
 const feedback=document.querySelector("#hair-feedback");
 if(selectors.length!==3||selected.some(v=>!hairScents.includes(v))){
  if(feedback)feedback.textContent="Please choose a scent for each of your three shampoo bars.";
  selectors.find(s=>!hairScents.includes(s.value))?.focus();return;
 }
 if(feedback)feedback.textContent="";
 const current=cart.find(x=>x.sku===product.sku&&JSON.stringify(x.scents)===JSON.stringify(selected));
 if(current){if(current.quantity<20)current.quantity++}
 else cart.push({sku:product.sku,quantity:1,scents:selected});
 save();panel.classList.add("open");return;
}
const requestedGiftBox=product.sku==="SS-GIFT-COMPLETE"&&document.querySelector("#gift-packaging")?.value==="luxury"?1:0;const bw=product.sku==="SS-BODYWASH-16";const selected=bw?document.querySelector("#body-wash-scent")?.value||"":"";if(bw&&!selected){const note=document.querySelector("#body-wash-feedback");if(note)note.textContent="Please choose a scent before adding to your cart.";document.querySelector("#body-wash-scent")?.focus();return}const current=cart.find(x=>x.sku===product.sku&&(!bw||x.scents?.[0]===selected));if(current){if(current.quantity<20){const previousBoxes=giftBoxCount(current);current.quantity++;if(product.sku==="SS-GIFT-COMPLETE")current.giftBoxQuantity=previousBoxes+requestedGiftBox}}else{cart.push({sku:product.sku,quantity:1,scents:bw?[selected]:Array(product.choices).fill(""),...(product.sku==="SS-GIFT-COMPLETE"?{giftBoxQuantity:requestedGiftBox}:{})})}save();panel.classList.add("open")}
// Explicit product buttons do not rely on replacing a navigation link.
document.addEventListener("click",event=>{
  const button=event.target.closest?.("[data-ss-cart-sku]");
  if(!button)return;
  const product=catalog.find(item=>item.sku===button.getAttribute("data-ss-cart-sku"));
  if(!product)return;
  event.preventDefault();
  add(product);
});
function render(){
launch.textContent="View Cart ("+cart.reduce((n,x)=>n+x.quantity,0)+")";
box.replaceChildren();
const head=document.createElement("h2");head.textContent="Your SkinSessed Cart";const close=document.createElement("button");close.className="ss-cart-close";close.textContent="×";close.setAttribute("aria-label","Close cart");close.onclick=()=>panel.classList.remove("open");box.append(close,head);
const subtitle=document.createElement("p");subtitle.className="ss-cart-muted";subtitle.textContent="Choose your items, then check out together. Free U.S. shipping.";box.append(subtitle);
if(!cart.length){const p=document.createElement("p");p.textContent="Your cart is empty.";box.append(p);return}
cart.forEach((item,index)=>{
const p=catalog.find(x=>x.sku===item.sku);const wrap=document.createElement("div");wrap.className="ss-cart-item";
const title=document.createElement("strong");title.textContent=p.name+" — "+money(itemCents(item));wrap.append(title);
const label=document.createElement("label");label.textContent="Quantity: ";const qty=document.createElement("input");qty.type="number";qty.min=1;qty.max=20;qty.value=item.quantity;qty.setAttribute("aria-label","Quantity for "+p.name);qty.onchange=()=>{item.quantity=Math.max(1,Math.min(20,parseInt(qty.value,10)||1));if(item.sku==="SS-GIFT-COMPLETE")item.giftBoxQuantity=giftBoxCount(item);save()};label.append(qty);wrap.append(label);
const remove=document.createElement("button");remove.textContent="Remove";remove.onclick=()=>{cart.splice(index,1);save()};wrap.append(remove);
if(item.sku==="SS-GIFT-COMPLETE"){
 const packaging=document.createElement("label");packaging.textContent="Gift packaging:";
 const select=document.createElement("select");select.setAttribute("aria-label","Number of luxury gift boxes");
 for(let n=0;n<=item.quantity;n++){const option=document.createElement("option");option.value=String(n);option.textContent=n===0?"Standard packaging (included)":n===1?"1 luxury black gift box (+$7.00)":n+" luxury black gift boxes (+"+money(n*giftBoxCents)+")";select.append(option)}
 select.value=String(giftBoxCount(item));select.onchange=()=>{item.giftBoxQuantity=Number(select.value);save()};packaging.append(select);wrap.append(packaging);
 const note=document.createElement("p");note.className="ss-cart-muted";note.textContent="Elegant black gift box finished with ribbon. Optional $7.00 per gift set.";wrap.append(note);
}
if(p.choices){const note=document.createElement("p");note.className="ss-cart-muted";note.textContent=p.sku==="SS-HAIR-3"?"Choose one scent for each shampoo bar (each set has the same three choices):":p.choices===1?"Choose a scent for this product:":"Choose "+p.choices+" scents (one per included item):";wrap.append(note);
if(!Array.isArray(item.scents))item.scents=[];for(let j=0;j<p.choices;j++){const sel=document.createElement("select");sel.setAttribute("aria-label",(p.sku==="SS-HAIR-3"?"Shampoo Bar ":p.sku==="SS-LIPSEAL-6"?"Lip Seal ":"Scent ")+(j+1)+" for "+p.name);const placeholder=document.createElement("option");placeholder.textContent=(p.sku==="SS-HAIR-3"?"Select shampoo bar scent ":p.sku==="SS-LIPSEAL-6"?"Select Lip Seal flavor ":"Select scent ")+(j+1);placeholder.value="";sel.append(placeholder);optionsFor(p).forEach(name=>{const opt=document.createElement("option");opt.value=name;opt.textContent=name;sel.append(opt)});if(!optionsFor(p).includes(item.scents[j]))item.scents[j]="";sel.value=item.scents[j]||"";sel.onchange=()=>{item.scents[j]=sel.value;localStorage.setItem(storage,JSON.stringify(cart))};wrap.append(sel)}}
box.append(wrap)
});
const total=document.createElement("h2");total.textContent="Subtotal: "+money(cart.reduce((n,x)=>n+itemCents(x),0));box.append(total);
const emergency=document.createElement("div");emergency.className="ss-cart-item";const emTitle=document.createElement("strong");emTitle.textContent="Secure Stripe Checkout — Order Now";emergency.append(emTitle);const emNote=document.createElement("p");emNote.className="ss-cart-muted";emNote.textContent="Pay securely now. Each product opens a separate Stripe checkout. Confirm the price, quantities, and any scent options on the payment page before paying.";emergency.append(emNote);cart.forEach(item=>{const p=catalog.find(x=>x.sku===item.sku);const url=directCheckoutLinks[item.sku];if(!url||item.sku==="SS-SOAP-5"||giftBoxCount(item)>0)return;const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Buy "+p.name+" — "+money(p.cents)+" each";a.style.cssText="display:block;margin:9px 0;padding:12px;background:#a9284d;color:white;border-radius:8px;text-align:center;text-decoration:none;font-size:16px";emergency.append(a)});if(emergency.querySelector("a")&&!cart.some(item=>giftBoxCount(item)>0))box.append(emergency);const checkout=document.createElement("button");checkout.className="ss-cart-checkout";checkout.textContent="Secure Checkout — All Items";const status=document.createElement("p");status.className="ss-cart-muted";status.setAttribute("role","status");box.append(checkout,status);
let checkoutInProgress=false;
checkout.onclick=()=>{
 if(checkoutInProgress)return;
 for(const item of cart){
   const p=catalog.find(x=>x.sku===item.sku);
   if(p.choices&&(!Array.isArray(item.scents)||item.scents.slice(0,p.choices).some(s=>!optionsFor(p).includes(s))||item.scents.length<p.choices)){
     status.textContent="Please choose all required scents for "+p.name+".";return;
   }
 }
 let checkoutAttemptId;
 try{checkoutAttemptId=getCheckoutAttemptId()}catch(e){
   status.textContent="Unable to start checkout. Please refresh the page and try again.";return;
 }
 checkoutInProgress=true;
 checkout.disabled=true;
 checkout.textContent="Opening Secure Checkout…";
 const form=document.createElement("form");form.method="POST";form.action=checkoutEndpoint;form.style.display="none";
 const input=document.createElement("input");input.name="cart";
 input.value=JSON.stringify({items:cart,checkoutAttemptId});
 form.append(input);document.body.append(form);
 status.textContent="Opening your secure Stripe checkout. Please don't submit again.";
 form.submit();
};
}
const featured=document.querySelector('#featured-mahogany-trio .featured-soap-cta');
if(featured){const product=catalog.find(p=>p.sku==="SS-MAHOGANY-TRIO");const addButton=document.createElement("button");addButton.type="button";addButton.className=featured.className+" ss-cart-add";addButton.textContent="Add to Cart · $18.95";addButton.onclick=()=>add(product);featured.replaceWith(addButton)}
document.querySelectorAll(".ss-home-sampler-add").forEach(button=>{const product=catalog.find(p=>p.sku===button.dataset.cartSku);if(product)button.addEventListener("click",()=>add(product))});
document.querySelectorAll(".ss-featured-add").forEach(button=>{const product=catalog.find(p=>p.sku===button.dataset.cartSku);if(product)button.addEventListener("click",()=>add(product))});
const isShop=location.pathname.endsWith("/shop.html");
if(isShop){document.querySelectorAll("article.card").forEach(card=>{const link=card.querySelector('a[href*="products/"]');if(!link)return;const slug=(link.getAttribute("href").split("/").pop()||"").replace(/\.html$/,"");const p=catalog.find(x=>x.slug===slug);if(!p||p.sku==="SS-BODYWASH-16"||p.sku==="SS-HAIR-3")return;const button=card.querySelector("a.btn.primary");if(!button)return;const b=document.createElement("button");b.type="button";b.className=button.className+" ss-cart-add";b.textContent="Add to Cart";b.onclick=()=>add(p);button.replaceWith(b)})}
else {const slug=(location.pathname.split("/").pop()||"").replace(/\.html$/,"");const p=catalog.find(x=>x.slug===slug);if(p){const button=document.querySelector(".product-copy a.btn.primary");if(button){const b=document.createElement("button");b.type="button";b.className=button.className+" ss-cart-add";b.textContent="Add to Cart";b.onclick=()=>add(p);button.replaceWith(b)}}}
render();
})();