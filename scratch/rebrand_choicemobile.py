"""Rebrand index.html to Choice Mobile and mount the multi-brand 5-view phone catalog."""
import re
from bs4 import BeautifulSoup, NavigableString

BRAND_REPLACEMENTS = [
    (r"Google Store for Google Made Devices & Accessories", "Choice Mobile — Multi-Brand Smartphone Store & Accessories"),
    (r"Explore more about devices Made by Google\.", "Explore more brands at Choice Mobile."),
    (r"Why buy on the Google Store\.", "Why buy on Choice Mobile."),
    (r"Get news, offers, cart reminders, personalized emails, and surveys from the Google Store\.", "Get news, offers, cart reminders, personalized emails, and drops from Choice Mobile."),
    (r"Gifts for the real Google fans\.", "Gifts for true smartphone fans."),
    (r"Google innovation in your phone plan\.", "5G flexibility in every unlocked phone plan."),
    (r"Google Fi Wireless Plans", "Choice Mobile 5G Plans"),
    (r"Google Fi Coverage", "Choice Mobile 5G Coverage"),
    (r"Google Fi Wireless", "Choice Mobile Wireless"),
    (r"Google Health Premium", "Choice Health Premium"),
    (r"Google Health app", "Choice Health app"),
    (r"Google Home Premium", "Choice Home Premium"),
    (r"Google Home App", "Choice Home App"),
    (r"Google Home app", "Choice Home app"),
    (r"Google Home Speaker", "Choice Smart Speaker"),
    (r"Google TV Streamer \(4K\)", "Choice Smart TV Streamer (4K)"),
    (r"Google branded merchandise", "Choice Mobile branded merchandise"),
    (r"Google-themed gifts", "Choice Mobile gifts"),
    (r"Google Store Terms of Sale", "Choice Mobile Terms of Sale"),
    (r"Google Store", "Choice Mobile"),
    (r"Made by Google", "Choice Mobile"),
    (r"Sign in with Google", "Sign in to Choice Mobile"),
    (r"Google apps", "Choice Mobile apps"),
    (r"Experience the best of Google in-person", "Experience Choice Mobile in-person"),
    (r"A Google Pixel ecosystem", "A Choice Mobile multi-device ecosystem"),
    (r"Google is partnering with iconic brands", "Choice Mobile partners with leading global brands"),
    (r"Learn how Google products", "Learn how Choice Mobile devices"),
    (r"Google AI powers", "Smart AI powers"),
    (r"Googlebook", "Chromebook"),
    (r"Google Fitbit", "Fitbit"),
    (r"Google Pixel Tag", "Choice Smart Tag"),
    (r"Google Pixel’s biggest fans", "Choice Mobile customers"),
    (r"Google Pixel", "Choice Mobile Flagship"),
]


def replace_brand_text(text: str) -> str:
    out = text
    for pattern, repl in BRAND_REPLACEMENTS:
        out = re.sub(pattern, repl, out)
    # Catch remaining standalone "Google" store references (not inside URLs)
    out = re.sub(r"\bGoogle\b", "Choice Mobile", out)
    return out


def main() -> None:
    with open("index.html", "r", encoding="utf-8") as f:
        soup = BeautifulSoup(f.read(), "html.parser")

    # 1. Update title & add choicemobile.css
    if soup.title:
        soup.title.string = "Choice Mobile — Multi-Brand Smartphone Store & Accessories"

    if not soup.find("link", href="./src/styles/choicemobile.css"):
        cm_css = soup.new_tag("link", rel="stylesheet", href="./src/styles/choicemobile.css")
        soup.head.append(cm_css)

    # 2. Replace header store logo SVG/bloat with crisp Choice Mobile lockup
    logo_link = soup.find("a", attrs={"data-tracking-label": "store-logo"})
    if logo_link:
        logo_link["aria-label"] = "Choice Mobile home"
        logo_link["href"] = "#top"
        logo_link.clear()
        lockup = BeautifulSoup(
            '<span class="cm-brand-lockup">'
            '<span class="cm-brand-icon" aria-hidden="true">'
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'
            '<rect x="5" y="2" width="14" height="20" rx="3"></rect>'
            '<line x1="12" y1="18" x2="12.01" y2="18"></line>'
            '</svg>'
            '</span>'
            '<span>Choice Mobile</span>'
            '</span>',
            "html.parser",
        )
        logo_link.append(lockup)

    # 3. Rebrand all visible text nodes and alt/aria-label attributes
    for node in list(soup.find_all(string=True)):
        if node.parent and node.parent.name in ("script", "style", "title"):
            continue
        if isinstance(node, NavigableString) and "google" in str(node).lower():
            node.replace_with(replace_brand_text(str(node)))

    for el in soup.find_all(True):
        for attr in ("aria-label", "alt", "title"):
            val = el.get(attr)
            if isinstance(val, str) and "google" in val.lower():
                el[attr] = replace_brand_text(val)

    # 4. Mount #choice-mobile-catalog right before/inside the "Explore the latest phones." section
    phones_h2 = None
    for h2 in soup.find_all("h2"):
        if "Explore the latest phones" in h2.get_text():
            phones_h2 = h2
            break

    if phones_h2:
        sec_block = phones_h2.find_parent("div", class_="D4ljxd")
        if sec_block:
            catalog_sec = soup.new_tag(
                "section",
                id="choice-mobile-catalog",
                **{"class": "cm-catalog-section", "aria-label": "Choice Mobile Multi-Brand Phones"},
            )
            sec_block.insert_before(catalog_sec)

    # 5. Also point the top-3 featured phone cards ("Explore the latest phones.") to model-matched studio PNGs
    card_image_map = {
        "Choice Mobile Flagship 11 Pro and Pro XL": (
            "./src/assets/images/phones/google/pixel-9-pro-card-hero.png",
            "Google Pixel 9 Pro",
        ),
        "Choice Mobile Flagship 11 Pro Fold": (
            "./src/assets/images/phones/iphone/iphone-16-pro-card-hero.png",
            "Apple iPhone 16 Pro",
        ),
        "Choice Mobile Flagship 11": (
            "./src/assets/images/phones/samsung/galaxy-s25-ultra-card-hero.png",
            "Samsung Galaxy S25 Ultra",
        ),
    }
    for h2 in soup.find_all("h2"):
        txt = h2.get_text(" ", strip=True)
        if txt in card_image_map:
            new_src, new_title = card_image_map[txt]
            h2.string = new_title
            card_root = h2.find_parent("div", class_="zQAcjf")
            if card_root:
                card_root["data-track-label"] = new_title
                for a in card_root.find_all("a"):
                    a["href"] = "#choice-mobile-catalog"
                    a["aria-label"] = f"Learn more about {new_title}"
                for pic in card_root.find_all("picture"):
                    for s in pic.find_all("source"):
                        s["srcset"] = new_src
                    img = pic.find("img")
                    if img:
                        img["src"] = new_src
                        img["alt"] = new_title

    # 6. Update hero CTA links to scroll smoothly to #choice-mobile-catalog
    for a in soup.find_all("a"):
        t = a.get_text(" ", strip=True).lower()
        if t in ("shop holiday deals", "browse all phones"):
            a["href"] = "#choice-mobile-catalog"

    with open("index.html", "w", encoding="utf-8") as f:
        f.write(str(soup))

    print("Successfully rebranded index.html to Choice Mobile!")


if __name__ == "__main__":
    main()
