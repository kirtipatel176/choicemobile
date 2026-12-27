"""Streamline index.html copy and structure for a minimal, accurate, high-impact Choice Mobile storefront."""
from bs4 import BeautifulSoup

REMOVE_MODULE_IDS = [
    "gsGSTORE.mod_HJru1qPt6q.US.en",
    "gsGSTORE.mod_t1377WqpuS.US.en",
    "gsGSTORE.mod_l7HHNVPn2t.US.en",
    "gsGSTORE.mod_nXTyh4AYWZ.US.en",
    "gsGSTORE.mod_D8d49Rjeru.US.en",
    "gsGSTORE.mod_kllbLxeZqx.US.en",
    "gsGSTORE.mod_vtehRcsnMe.US.en",
    "gsGSTORE.mod_85MFq5UyQd.US.en",
    "gsGSTORE.mod_ef3gNz5UmO.US.en",
    "gsGSTORE.mod_kD5cFp0wk6.US.en",
    "gsGSTORE.mod_pRdD7UYQ2w.US.en",
    "gsGSTORE.mod_6DyN5cxFC3.US.en",
    "gsGSTORE.mod_CjlKYXsgOB.US.en",
    "gsGSTORE.mod_tljIWj8mVX.US.en",
    "gsGSTORE.mod_uhZLv6jeEY.US.en",
    "gsGSTORE.mod_tF05McGDLZ.US.en",
    "gsGSTORE.mod_wXV8o4XCOT.US.en",
    "gsGSTORE.mod_g6O0lh629Z.US.en",
]

ACCESSORY_BADGES = {
    "Apple Watch Ultra 2": "Titanium",
    "Pixel Buds Pro 2": "Spatial Audio",
    "Pixel Watch 5": "Health + ECG",
    "Fitbit Edge Band": "7-Day Battery",
    "Choice Smart Tag": "UWB Precision",
    "Woven & Mesh Bands": "Quick-Release",
}

FEATURED_TAGLINES = {
    "Google Pixel 9 Pro": "Pro AI camera. Pure Google.",
    "Apple iPhone 16 Pro": "Grade-5 titanium. A18 Pro power.",
    "Samsung Galaxy S25 Ultra": "200MP precision. Built-in S Pen.",
}


def update_cta_links(container, primary_label: str, primary_href: str, secondary_label: str, secondary_href: str) -> None:
    links = container.find_all("a", attrs={"data-component-name": "cta"})
    if len(links) >= 1:
        links[0]["href"] = primary_href
        links[0]["aria-label"] = primary_label
        span = links[0].find("span", class_="xJxMcd")
        if span:
            span.string = primary_label
    if len(links) >= 2:
        links[1]["href"] = secondary_href
        links[1]["aria-label"] = secondary_label
        span = links[1].find("span", class_="xJxMcd")
        if span:
            span.string = secondary_label


def main() -> None:
    with open("index.html", "r", encoding="utf-8") as f:
        soup = BeautifulSoup(f.read(), "html.parser")

    # 1. Remove off-brand Google Pixel holiday blocks & Google Store location cards
    for mod_id in REMOVE_MODULE_IDS:
        el = soup.find(id=mod_id)
        if el:
            el.decompose()

    # 2. Refine Hero CTA blocks
    hero_cta = soup.find(id="gsGSTORE.mod_jOtf9zA4sA.US.en")
    if hero_cta:
        update_cta_links(hero_cta, "Shop Flagships", "#choice-mobile-catalog", "Explore All Phones", "./phones.html")

    hero_mobile = soup.find(id="gsGSTORE.mod_29jCEgKMmD.US.en")
    if hero_mobile:
        h2 = hero_mobile.find("h2")
        if h2:
            rich = h2.find("div", class_="FSM3Ab")
            if rich:
                rich.string = "Flagship tech. Your choice."
            else:
                h2.string = "Flagship tech. Your choice."
        update_cta_links(hero_mobile, "Shop Flagships", "#choice-mobile-catalog", "Explore All Phones", "./phones.html")

    # 3. Refine Accessories & Services section
    acc_mod = soup.find(id="gsGSTORE.mod_dmqFmp8F2q.US.en")
    if acc_mod:
        eyebrow = acc_mod.find("span", class_="cm-catalog-eyebrow")
        if eyebrow:
            eyebrow.string = "Choice Mobile · Essentials & Care"
        title = acc_mod.find("h2", class_="cm-catalog-title")
        if title:
            title.string = "Essential gear & care."
        sub = acc_mod.find("p", class_="cm-catalog-subtitle")
        if sub:
            sub.string = (
                "Wearables, spatial audio, smart trackers, instant trade-in credit, "
                "and Choice Mobile Care+ across every flagship brand."
            )
        for card in acc_mod.find_all("article", class_="cm-card"):
            h3 = card.find("h3")
            badge = card.find("span", class_="cm-badge-cutout")
            if h3 and badge:
                name = h3.get_text(strip=True)
                if name in ACCESSORY_BADGES:
                    badge.string = ACCESSORY_BADGES[name]

    # 4. Update Shop by category links to local storefront anchors
    cat_mod = soup.find(id="gsGSTORE.mod_pPgQXXCHJa.US.en")
    if cat_mod:
        sec = cat_mod.find("section")
        if sec:
            sec["id"] = "cm-categories"
        for a in cat_mod.find_all("a", class_="A1AFhf"):
            label = a.get_text(" ", strip=True)
            if label == "Phones":
                a["href"] = "./phones.html"
            elif label in ("Watches & Trackers", "Earbuds"):
                a["href"] = "#popular_on_gstore_ribbon"
            else:
                a["href"] = "#choice-mobile-catalog"

    # 5. Tighten Featured Phone card taglines
    feat_mod = soup.find(id="gsGSTORE.mod_aKrsT4jt9r.US.en")
    if feat_mod:
        for h2 in feat_mod.find_all("h2"):
            title = h2.get_text(" ", strip=True)
            if title in FEATURED_TAGLINES:
                card = h2.find_parent("div", class_="zQAcjf")
                if card:
                    desc = card.find("div", class_="FSM3Ab")
                    if desc:
                        desc.string = FEATURED_TAGLINES[title]

    # 6. Refine Companion Setup heading
    pair_mod = soup.find(id="gsGSTORE.mod_mzKXZ5C2un.US.en")
    if pair_mod:
        h2 = pair_mod.find("h2")
        if h2:
            rich = h2.find("div", class_="FSM3Ab")
            if rich:
                rich.string = "Complete your setup."
            else:
                h2.string = "Complete your setup."

    # 7. Refine Compare CTA
    cmp_mod = soup.find(id="gsGSTORE.mod_1pfMkoRxAi.US.en")
    if cmp_mod:
        for a in cmp_mod.find_all("a", attrs={"data-component-name": "cta"}):
            a["href"] = "./phones.html#cm-compare-root"
            a["aria-label"] = "Compare all flagship phone specs"
            span = a.find("span", class_="xJxMcd")
            if span:
                span.string = "Compare All Specs"

    # 8. Point Why Buy on Choice Mobile cards to local value showcase
    why_mod = soup.find(id="gsGSTORE.mod_uCAzxq5yw3.US.en")
    if why_mod:
        for a in why_mod.find_all("a"):
            a["href"] = "#choice-mobile-value-showcase"

    # 9. Refine Newsletter copy
    crm_mod = soup.find(id="gsGSTORE.mod_HowtwRmakZ.US.en")
    if crm_mod:
        h2 = crm_mod.find("h2")
        if h2:
            rich = h2.find("div", class_="FSM3Ab")
            msg = "Get early access to flagship drops, trade-in bonuses, and Choice Mobile offers."
            if rich:
                rich.string = msg
            else:
                h2.string = msg

    # 10. Clean up Footer labels & links
    footer = soup.find("footer")
    if footer:
        footer_text_map = {
            "Pixel for Business": ("Choice Mobile Business", "#choice-mobile-catalog"),
            "Official Merch": ("Accessories", "#popular_on_gstore_ribbon"),
            "Pixel Care+": ("Choice Mobile Care+", "#choice-mobile-value-showcase"),
            "Fi Wireless": ("5G Plans", "#choice-mobile-value-showcase"),
            "Trade-in": ("Trade-in", "#choice-mobile-value-showcase"),
            "Financing": ("Financing", "#choice-mobile-value-showcase"),
            "Find a Store": ("All Phones", "./phones.html"),
            "About": ("About Choice Mobile", "#GStore_Promise_headline"),
            "Magazine": ("Compare Specs", "./phones.html#cm-compare-root"),
        }
        for a in footer.find_all("a"):
            label = a.get_text(" ", strip=True)
            if label in footer_text_map:
                new_label, new_href = footer_text_map[label]
                a["href"] = new_href
                span = a.find("span")
                if span:
                    span.string = new_label
                else:
                    a.string = new_label

    with open("index.html", "w", encoding="utf-8") as f:
        f.write(str(soup))

    print("Enhanced index.html successfully.")


if __name__ == "__main__":
    main()
