import type { Product } from "@/components/ProductCards";

// Product recommendations, shared by the Cleansers and Protect sections and the
// routine builder in the TLDR.

// Step 1: cleansers.
export const cleanserOptions: Product[] = [
  {
    label: "Mildest option",
    name: "CeraVe Hydrating Facial Cleanser",
    info: "A non-foaming cleanser with ceramides and hyaluronic acid. About as gentle as it gets.",
    image: "/images/cerave-hydrating-facial-cleanser.jpg",
    href: "https://www.amazon.com/CeraVe-Hydrating-Facial-Cleanser-Fragrance/dp/B01MSSDEPK?th=1",
  },
  {
    label: "Mild, with an exfoliant",
    name: "CeraVe Renewing SA Cleanser",
    info: "Contains salicylic acid, a chemical exfoliant, while still being mild.",
    image: "/images/cerave-renewing-sa-cleanser-bottle.jpg",
    href: "https://www.amazon.com/dp/B00U1YCRD8",
  },
  {
    label: "If you wear makeup",
    name: "CeraVe Hydrating Foaming Oil Cleanser",
    info: "An oil-infused cleanser that foams up and breaks down makeup and sunscreen.",
    image: "/images/cerave-foaming-oil-cleanser.jpg",
    href: "https://www.amazon.com/dp/B0C7J7CWBN",
  },
];

// Step 2: the over-the-counter alternative to Tretinoin.
export const differin: Product = {
  label: "Best alternative",
  name: "Differin Adapalene Gel 0.1%",
  info: "An over-the-counter active retinoid that requires no conversion steps.",
  image: "/images/differin-gel.jpg",
  href: "https://www.amazon.com/Differin-Adapalene-prescription-strength-treatment/dp/B07ZTN5N1V?th=1",
};

// Step 3: moisturizers and sunscreen, in groups: daytime all-in-one, separate
// products, nighttime. (The routine builder relies on this group order.)
export const productGroups: {
  title: string;
  intro: string;
  products: Product[];
}[] = [
  {
    title: "Daytime, all in one",
    intro:
      "Moisturizers with SPF built in so step 3 is a single product in the morning.",
    products: [
      {
        label: "Best all-around option",
        name: "CeraVe AM Facial Moisturizing Lotion",
        info: "Moisturizer and broad-spectrum sunscreen in one. Comes in SPF 30 or 50.",
        image: "/images/cerave-am-spf30.jpg",
        // Tile opens SPF 30; the button opens SPF 50.
        href: "https://www.amazon.com/dp/B00F97FHAW?th=1",
        otherLinks: [
          {
            label: "SPF 50 version",
            href: "https://www.amazon.com/dp/B0CTTDLQF3?th=1",
          },
        ],
      },
      {
        label: "Lighter option",
        name: "CeraVe Ultra-Light Moisturizing Lotion SPF 30",
        info: "A lightweight daily moisturizer with broad-spectrum SPF 30, so step 3 is one product in the morning.",
        image: "/images/cerave-ultra-light-lotion-spf30.jpg",
        href: "https://www.amazon.com/CeraVe-Ultra-Light-Lotion-Moisturizer-Sunscreen/dp/B077TQR6ZW",
      },
    ],
  },
  {
    title: "Separate products",
    intro:
      "If you'd rather keep moisturizer and sunscreen separate, use these two together in the morning. The Ultra-Light Moisturizing Gel can be used both morning and night.",
    // Moisturizer first, sunscreen second (the routine builder relies on this).
    products: [
      {
        label: "Moisturizer by itself",
        name: "CeraVe Ultra-Light Moisturizing Gel",
        info: "A weightless, fast-absorbing gel with ceramides, niacinamide, and hyaluronic acid. No SPF, so pair it with a sunscreen.",
        image: "/images/cerave-ultra-light-moisturizing-gel.jpg",
        href: "https://www.amazon.com/CeraVe-Ultra-Light-Moisturizing-Moisturizer-Niacinamide/dp/B0C7HHKH3G?th=1",
      },
      {
        label: "Sunscreen by itself",
        name: "CeraVe Invisible Mineral Sunscreen SPF 50",
        info: "A mineral sunscreen made to go on without a white cast, with ceramides and niacinamide.",
        image: "/images/cerave-invisible-mineral-sunscreen.jpg",
        href: "https://www.amazon.com/CeraVe-Invisible-Sunscreen-Sensitive-Niacinamide/dp/B0FXNHDWM7?th=1",
      },
    ],
  },
  {
    title: "Nighttime (optional)",
    intro:
      "Lightweight moisturizers for before you go to bed. This is optional, but it's definitely a good idea to have a lightweight nighttime moisturizer around. If your skin is dry at the end of the day, which is a good possibility, apply these before or after applying Tretinoin at night. These go well with the all-in-one daytime options above.",
    products: [
      {
        label: "For extra moisture at night",
        name: "CeraVe Hydrating HA Water Gel",
        info: "A hydrating gel with hyaluronic acid and ceramides.",
        image: "/images/cerave-ha-water-gel.png",
        href: "https://www.amazon.com/CeraVe-Hydrating-Hyaluronic-Water-Moisturizer/dp/B0GP36H691",
      },
      {
        label: "For nighttime",
        name: "CeraVe PM Facial Moisturizing Lotion",
        info: "An ultra-lightweight night moisturizer with ceramides, niacinamide, and hyaluronic acid.",
        image: "/images/cerave-pm-lotion.png",
        href: "https://www.amazon.com/CeraVe-Facial-Moisturizing-Lotion-Lightweight/dp/B00365DABC?th=1",
      },
    ],
  },
];
