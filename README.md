# Choice Mobile

Choice Mobile is a static storefront. Serve the project root over HTTP so the browser can load JavaScript modules.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [Choice Mobile](http://127.0.0.1:8080) to browse the store.

| Page | Features |
| --- | --- |
| `index.html` | Featured products, categories, customer videos and full product catalog |
| `catalog.html` | Complete all-product catalog with category tabs, filters, grid/detailed views and full-spec modals |
| `phones.html` | Phone filters, storage pricing, galleries and links to compare a model |
| `compare.html` | Two phones side by side with searchable model pickers and storage pricing |
| `earbuds.html` | Earbuds from 13 brands, price sorting, brand filters and Pixel Buds colors |
| `accessories.html` | Product grid with category filters and sorting |
| `tvs.html` | LED, QLED and OLED models with screen sizes and a guide to viewing distance and light |
| `ac.html` | Window and split ACs with cooling capacities and a room planning guide |

## Storefront files

- Each page contains its desktop navigation and footer. `src/scripts/nav.js` builds the mobile menu from those links and searches all catalogs.
- `src/scripts/appliances.js` contains the example TV and AC models, specifications and prices. The images are stored in `src/assets/images/appliances/` and the prompts are recorded in `scratch/appliance-images.md`.
- `src/scripts/catalog.js` contains phone models, prices and views. `src/scripts/gear.js` contains accessory prices, earbud colors and product images. `src/scripts/all-catalog.js` unifies all 37 products across phones, earbuds, wearables, smart home, TVs and ACs with complete specifications and box contents. The homepage also includes static featured cards.
- `src/scripts/compare.js` uses the phone catalog and stores both selections in the page URL. New room scenes and earbud illustrations are documented in `scratch/collection-images.md`.
- `src/scripts/cart.js` keeps cart contents in session storage across pages in the same tab. Checkout is a demonstration. It does not collect payment or send an order.
- `src/styles/store.css` styles navigation, the footer and collections. `src/styles/appliances.css` styles TVs and ACs. `src/styles/catalog.css` styles the unified all-product catalog and full-spec modal. `src/styles/choicemobile.css` contains shared storefront components and the phone catalog.
- Local product media lives under `src/assets/`. The saved HTML references and `scratch/` scripts are not required by the storefront.

Prices are in USD. Confirm example prices and availability for new products before launch.
# choicemobile
