"""Update More gifts, Wearables, Eyewear, Featured Phones, and Services sections in index.html."""
from bs4 import BeautifulSoup


def set_section_pictures(container, new_src: str, new_alt: str) -> None:
    for pic in container.find_all("picture"):
        for src in pic.find_all("source"):
            src["srcset"] = new_src
        img = pic.find("img")
        if img:
            img["src"] = new_src
            img["alt"] = new_alt


def main() -> None:
    with open("index.html", "r", encoding="utf-8") as f:
        soup = BeautifulSoup(f.read(), "html.parser")

    # 1. Update #storefront_intelligent_eyewear_warby_parker_5050 (Warby Parker -> Choice Mobile Studio)
    eyewear_sec = soup.find(id="storefront_intelligent_eyewear_warby_parker_5050")
    if eyewear_sec:
        for t in list(eyewear_sec.find_all(string=True)):
            s = t.strip()
            if s == "WARBY PARKER":
                t.replace_with("CHOICE MOBILE STUDIO")
            elif s == "Meet Intelligent Eyewear.":
                t.replace_with("Compare every flagship side by side.")
            elif "stylish glasses" in s:
                t.replace_with(
                    "Shop unlocked Google Pixel, Apple iPhone, Xiaomi, Vivo, Realme, and Samsung devices with transparent pricing, instant trade-in credit, and Choice Mobile Care+."
                )
        for a in eyewear_sec.find_all("a"):
            a["href"] = "#choice-mobile-catalog"
        set_section_pictures(
            eyewear_sec,
            "./src/assets/images/phones/samsung/galaxy-s25-ultra-3-angle.png",
            "Choice Mobile unlocked flagship smartphone showcase",
        )

    # 2. Update #pixel_3up_phones images cleanly
    phones_sec = soup.find(id="pixel_3up_phones")
    if phones_sec:
        phone_imgs = [
            ("./src/assets/images/phones/google/pixel-9-pro-4-showcase.png", "Google Pixel 9 Pro"),
            ("./src/assets/images/phones/iphone/iphone-16-pro-4-showcase.png", "Apple iPhone 16 Pro"),
            ("./src/assets/images/phones/samsung/galaxy-s25-ultra-3-angle.png", "Samsung Galaxy S25 Ultra"),
        ]
        pics = phones_sec.find_all("picture")
        for idx, pic in enumerate(pics):
            src_path, alt_text = phone_imgs[min(idx // 2, len(phone_imgs) - 1)]
            for s in pic.find_all("source"):
                s["srcset"] = src_path
            img = pic.find("img")
            if img:
                img["src"] = src_path
                img["alt"] = alt_text
        for a in phones_sec.find_all("a"):
            a["href"] = "#choice-mobile-catalog"

    # 3. Update #pixel_3up_wearables (Multi-brand accessories & wearables with transparent PNGs)
    wear_sec = soup.find(id="pixel_3up_wearables")
    if wear_sec:
        wear_titles = [
            ("Choice Mobile Flagship Watch 5", "Apple Watch Ultra 2"),
            ("Choice Mobile Flagship Buds Pro 2", "Wireless ANC Earbuds Pro"),
            ("Choice Mobile Fitbit Edge", "Pixel Watch & Fitness Band"),
        ]
        for h2 in wear_sec.find_all("h2"):
            cur = h2.get_text(" ", strip=True)
            for old_t, new_t in wear_titles:
                if cur == old_t:
                    h2.string = new_t
        wear_imgs = [
            ("./src/assets/images/accessories/apple-watch.png", "Apple Watch Ultra 2"),
            ("./src/assets/images/accessories/earbuds-studio.png", "Wireless ANC Earbuds Pro"),
            ("./src/assets/images/accessories/watch-studio.png", "Pixel Watch 5"),
        ]
        for idx, pic in enumerate(wear_sec.find_all("picture")):
            src_path, alt_text = wear_imgs[min(idx // 2, len(wear_imgs) - 1)]
            for s in pic.find_all("source"):
                s["srcset"] = src_path
            img = pic.find("img")
            if img:
                img["src"] = src_path
                img["alt"] = alt_text
        for a in wear_sec.find_all("a"):
            a["href"] = "#popular_on_gstore_ribbon"

    # 4. Update #popular_on_gstore_ribbon ("More gifts. More gasps.") with Choice Mobile Services & Accessories showcase
    ribbon = soup.find(id="popular_on_gstore_ribbon")
    if ribbon:
        ribbon.clear()
        showcase_html = """
        <div class="cm-catalog-section" style="padding-top:24px;padding-bottom:32px;">
          <div class="cm-catalog-header">
            <div>
              <span class="cm-catalog-eyebrow">Choice Mobile · Accessories &amp; Services</span>
              <h2 class="cm-catalog-title">More gifts. More gasps.</h2>
              <p class="cm-catalog-subtitle">All-brand accessories, wearables, audio, and Choice Mobile protection &amp; trade-in services — with clean background-removed studio visuals.</p>
            </div>
          </div>

          <div class="cm-grid">
            <article class="cm-card">
              <div class="cm-card-top">
                <span class="cm-brand-tag">Smartwatch</span>
                <span class="cm-badge-cutout">Transparent PNG</span>
              </div>
              <div class="cm-stage">
                <img class="cm-stage-img" src="./src/assets/images/accessories/apple-watch.png" alt="Apple Watch Ultra 2" loading="lazy">
              </div>
              <div class="cm-info">
                <h3>Apple Watch Ultra 2</h3>
                <p class="cm-specs">49mm Titanium Case · Dual-Frequency GPS · 36-Hour Battery</p>
              </div>
              <div class="cm-price-row">
                <span class="cm-price">$799</span>
                <span class="cm-monthly">0% APR available</span>
              </div>
              <div class="cm-card-actions">
                <a href="#choice-mobile-catalog" class="cm-btn cm-btn--outline" style="text-align:center;text-decoration:none;">Pair w/ iPhone</a>
                <button type="button" class="cm-btn cm-btn--primary" data-cm-quick-add="Apple Watch Ultra 2|Standard|799|./src/assets/images/accessories/apple-watch.png">Add to Cart</button>
              </div>
            </article>

            <article class="cm-card">
              <div class="cm-card-top">
                <span class="cm-brand-tag">Audio</span>
                <span class="cm-badge-cutout">Transparent PNG</span>
              </div>
              <div class="cm-stage">
                <img class="cm-stage-img" src="./src/assets/images/accessories/earbuds-studio.png" alt="Pixel Buds Pro 2" loading="lazy">
              </div>
              <div class="cm-info">
                <h3>Pixel Buds Pro 2</h3>
                <p class="cm-specs">Silent Seal 2.0 ANC · Spatial Audio · 30-Hour Charging Case</p>
              </div>
              <div class="cm-price-row">
                <span class="cm-price">$229</span>
                <span class="cm-monthly">Works with iOS &amp; Android</span>
              </div>
              <div class="cm-card-actions">
                <a href="#choice-mobile-catalog" class="cm-btn cm-btn--outline" style="text-align:center;text-decoration:none;">Pair w/ Pixel</a>
                <button type="button" class="cm-btn cm-btn--primary" data-cm-quick-add="Pixel Buds Pro 2|ANC Edition|229|./src/assets/images/accessories/earbuds-studio.png">Add to Cart</button>
              </div>
            </article>

            <article class="cm-card">
              <div class="cm-card-top">
                <span class="cm-brand-tag">Wearable</span>
                <span class="cm-badge-cutout">Transparent PNG</span>
              </div>
              <div class="cm-stage">
                <img class="cm-stage-img" src="./src/assets/images/accessories/watch-studio.png" alt="Pixel Watch 5" loading="lazy">
              </div>
              <div class="cm-info">
                <h3>Pixel Watch 5</h3>
                <p class="cm-specs">Actua AMOLED Display · All-Day Health &amp; ECG · Fast Charge</p>
              </div>
              <div class="cm-price-row">
                <span class="cm-price">$349</span>
                <span class="cm-monthly">Free 2-day shipping</span>
              </div>
              <div class="cm-card-actions">
                <a href="#choice-mobile-catalog" class="cm-btn cm-btn--outline" style="text-align:center;text-decoration:none;">View Phones</a>
                <button type="button" class="cm-btn cm-btn--primary" data-cm-quick-add="Pixel Watch 5|45mm Wi-Fi|349|./src/assets/images/accessories/watch-studio.png">Add to Cart</button>
              </div>
            </article>

            <article class="cm-card">
              <div class="cm-card-top">
                <span class="cm-brand-tag">Fitness</span>
                <span class="cm-badge-cutout">Transparent PNG</span>
              </div>
              <div class="cm-stage">
                <img class="cm-stage-img" src="./src/assets/images/accessories/fitbit-edge-studio.png" alt="Fitbit Edge Smart Tracker" loading="lazy">
              </div>
              <div class="cm-info">
                <h3>Fitbit Edge Band</h3>
                <p class="cm-specs">7-Day Battery · Sleep &amp; Readiness Score · Water Resistant 50m</p>
              </div>
              <div class="cm-price-row">
                <span class="cm-price">$179</span>
                <span class="cm-monthly">Syncs all phones</span>
              </div>
              <div class="cm-card-actions">
                <a href="#choice-mobile-catalog" class="cm-btn cm-btn--outline" style="text-align:center;text-decoration:none;">Explore</a>
                <button type="button" class="cm-btn cm-btn--primary" data-cm-quick-add="Fitbit Edge Band|Coral Gold|179|./src/assets/images/accessories/fitbit-edge-studio.png">Add to Cart</button>
              </div>
            </article>

            <article class="cm-card">
              <div class="cm-card-top">
                <span class="cm-brand-tag">Accessory</span>
                <span class="cm-badge-cutout">Transparent PNG</span>
              </div>
              <div class="cm-stage">
                <img class="cm-stage-img" src="./src/assets/images/accessories/smart-tag-studio.png" alt="Choice Smart Tracker Tag" loading="lazy">
              </div>
              <div class="cm-info">
                <h3>Choice Smart Tag</h3>
                <p class="cm-specs">Precision UWB Finder · Replaceable Battery · IP68 Sealed</p>
              </div>
              <div class="cm-price-row">
                <span class="cm-price">$29</span>
                <span class="cm-monthly">4-Pack available</span>
              </div>
              <div class="cm-card-actions">
                <a href="#choice-mobile-catalog" class="cm-btn cm-btn--outline" style="text-align:center;text-decoration:none;">Compatibility</a>
                <button type="button" class="cm-btn cm-btn--primary" data-cm-quick-add="Choice Smart Tag|Single|29|./src/assets/images/accessories/smart-tag-studio.png">Add to Cart</button>
              </div>
            </article>

            <article class="cm-card">
              <div class="cm-card-top">
                <span class="cm-brand-tag">Watch Straps</span>
                <span class="cm-badge-cutout">Transparent PNG</span>
              </div>
              <div class="cm-stage">
                <img class="cm-stage-img" src="./src/assets/images/accessories/tracker-studio.png" alt="Woven &amp; Mesh Watch Bands" loading="lazy">
              </div>
              <div class="cm-info">
                <h3>Woven &amp; Mesh Bands</h3>
                <p class="cm-specs">Breathable Nylon &amp; Gold Mesh · Quick-Release Lug Fit</p>
              </div>
              <div class="cm-price-row">
                <span class="cm-price">$49</span>
                <span class="cm-monthly">Champagne &amp; Obsidian</span>
              </div>
              <div class="cm-card-actions">
                <a href="#choice-mobile-catalog" class="cm-btn cm-btn--outline" style="text-align:center;text-decoration:none;">View Watches</a>
                <button type="button" class="cm-btn cm-btn--primary" data-cm-quick-add="Woven &amp; Mesh Bands|Universal|49|./src/assets/images/accessories/tracker-studio.png">Add to Cart</button>
              </div>
            </article>
          </div>

          <div class="cm-grid" style="margin-top:24px;">
            <article class="cm-card" style="background:#e8f0fe;border-color:#d2e3fc;">
              <div class="cm-card-top"><span class="cm-brand-tag" style="background:#ffffff;">Service · Trade-In</span></div>
              <div class="cm-info">
                <h3>Instant Multi-Brand Trade-In</h3>
                <p class="cm-specs">Get up to $750 instant credit when you trade in your old iPhone, Pixel, Xiaomi, Vivo, Realme, or Galaxy.</p>
              </div>
              <a href="#choice-mobile-catalog" class="cm-btn cm-btn--primary" style="text-align:center;text-decoration:none;margin-top:auto;">Estimate Trade-In</a>
            </article>

            <article class="cm-card" style="background:#e6f4ea;border-color:#ceead6;">
              <div class="cm-card-top"><span class="cm-brand-tag" style="background:#ffffff;color:#137333;">Service · Protection</span></div>
              <div class="cm-info">
                <h3>Choice Mobile Care+</h3>
                <p class="cm-specs">Unlimited screen repairs, accidental drop coverage, and next-day replacement across all 6 flagship brands.</p>
              </div>
              <a href="#choice-mobile-catalog" class="cm-btn cm-btn--primary" style="text-align:center;text-decoration:none;margin-top:auto;">Add Coverage</a>
            </article>

            <article class="cm-card" style="background:#fef7e0;border-color:#fde293;">
              <div class="cm-card-top"><span class="cm-brand-tag" style="background:#ffffff;color:#b06000;">Service · 5G &amp; Delivery</span></div>
              <div class="cm-info">
                <h3>0% APR &amp; Express Delivery</h3>
                <p class="cm-specs">Split any unlocked phone or accessory over 36 months at 0% APR with free insured express shipping.</p>
              </div>
              <a href="#GStore_Promise_headline" class="cm-btn cm-btn--primary" style="text-align:center;text-decoration:none;margin-top:auto;">View Benefits</a>
            </article>
          </div>
        </div>
        """
        ribbon.append(BeautifulSoup(showcase_html, "html.parser"))

    # 5. Update #holiday_googlemerch ("Gifts for true smartphone fans.") image
    merch_sec = soup.find(id="holiday_googlemerch")
    if merch_sec:
        set_section_pictures(
            merch_sec,
            "./src/assets/images/accessories/smart-speaker-studio.png",
            "Choice Mobile smart audio and desk accessories",
        )
        for a in merch_sec.find_all("a"):
            a["href"] = "#popular_on_gstore_ribbon"

    with open("index.html", "w", encoding="utf-8") as f:
        f.write(str(soup))

    print("Updated More gifts, Wearables, Eyewear, Featured Phones, and Services in index.html!")


if __name__ == "__main__":
    main()
