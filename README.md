# BinCursion

**A household waste sorting guide for Ward 48, Arera Colony, Bhopal.**

A clean pizza box and a grease-soaked one look similar. BinCursion asks you to check the condition before choosing a disposal route. The guide can identify a clean, uncoated box as dry waste. For a grease-soaked box, it shows **Unknown** because the current catalog has no verified rule for that condition.

[Run locally](#run-locally) · [Deployment](#deployment-and-configuration) · [Try the guide](#try-the-guide) · [Local testing](#local-testing) · [Sources](#sources) · [License](#license)

| Winter Hackathon ’26 | Project details |
| --- | --- |
| Team | s1mple |
| Track | Waste Management · Sustainability Impact Award |
| Problem statement ID | HLT-WM-07 |
| Problem title | [Segregation mistakes at source](https://hackathon.hyperlearningtech.in/documents/problem-statements.pdf#page=5) |
| Build status | Live demo ([bincursion.streamlit.app](https://bincursion.streamlit.app/)) · Ward 48 · Catalog version 3 |

## Problem description

Residents often have to decide what to do with a spent battery, a used sanitary product or food-stained packaging while standing at the bin. A wrong choice can contaminate recyclable material or expose collection workers to items that need separate handling.

## Proposed solution

Residents confirm their ward, type an item in English, Hindi or Hinglish, then choose the description that fits. BinCursion shows the category and the official source behind it. Residents can choose **I’m not sure** when the description does not fit.

A verified category and a local collection arrangement answer different questions. The guide can identify a spent AA battery as **Special care** while marking the Ward 48 handover point and pickup time as unverified.

## Explore BinCursion

| Page | What you can do |
| --- | --- |
| [Home](http://localhost:3016/) | Look up an item in English, Hindi or Hinglish, toggle `EN / हिं` UI mode, confirm conditions and explore the 3D bins. |
| [Bin studio](http://localhost:3016/bins) | Choose one of four waste categories, inspect its animated 3D bin, and search all 169 illustrated items in English, Hindi or Hinglish. |
| [Sorter](http://localhost:3016/sorter) | Check daily sorting habits, print a weekly A4 fridge sheet or sort up to 25 items together. |
| [Journey](http://localhost:3016/journey) | Trace each bin from kitchen prep to recovery, run 9 bilingual household-to-MRF handover checks with editable report drafts, and simulate how mixing mistakes contaminate a load. |
| [Daily Sorting Routine](http://localhost:3016/routine) | Follow a full day of sorting from morning chai to next-morning pickup, switch household views, and check the bin-washing schedule in English or Hindi. |
| [Quiz](http://localhost:3016/quiz) | Practise with 248 questions covering 169 catalog items, 64 additional examples and 15 cases requiring verification. Each answer links to a source. |
| [Map](http://localhost:3016/map) | Explore Bhopal and check which areas have local guidance. Only Ward 48 has an active catalog. |
| [Rankings](http://localhost:3016/rankings) | Compare saved cleanliness rankings for 2023, 2024–25 and 2025–26. |
| [Schemes](http://localhost:3016/schemes) | Check four official sources, assess household sorting habits or report a problem anonymously. Stewards can review reports in the restricted queue. |
| [Guide](http://localhost:3016/guide) | Read six bilingual household sorting guides with official sources. |
| [Components](http://localhost:3016/component) | Inspect the interface components, type and colours used across the app. |

### Interactive guide

- **At the bins**, drag to rotate a model, tap to toggle its lid or use the arrow keys and Space. A confirmed match highlights the corresponding waste stream.
- **Set up your home** with the four photo guides next to the Ward 48 radar. Select a waste stream to see where to keep it and open its 3D bin.
- **Inside the collection vehicle**, turn the yellow mini tipper to inspect both sides. Open the wet and dry hatches, cab doors and rear gate. The [vehicle](ui/vehicle.js) and [lakeside skyline](ui/lakeside.svg) illustrate Bhopal. The exact vehicle assigned to Ward 48 and its collection times remain unverified.
- **Explore each bin up close** by scrolling forward or back. As one bin turns away, the next rises into view. The text, group counts and examples change with it. Pick any smaller bin to jump directly to that category. On short screens, use those buttons to switch bins.
- Select an example to try it in search. Choose **Browse all** to open the full list for the selected stream.

### Ward 48 coverage

The [Ward 48 catalog](data/rules/ward_48_rules.json) contains **169 descriptions** across four waste streams. The counts describe catalog coverage, not the quantity of waste collected.

| Wet | Dry | Sanitary | Special care |
| ---: | ---: | ---: | ---: |
| 56 | 60 | 14 | 39 |

## Run locally

The app was tested on Windows with Python 3.14.6. Run these commands from the repository root in PowerShell. The local guide uses the bundled JSON catalog and runs without API keys or a database account.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m streamlit run streamlit_app.py --server.address localhost --server.port 3016
```

The local lookup uses Streamlit and RapidFuzz, pinned in [requirements.txt](requirements.txt). [Three.js](https://threejs.org/) (`0.170.0`, MIT) is bundled locally under [static/vendor/three-0.170.0.min.js](static/vendor/three-0.170.0.min.js) alongside [static/vendor/three-LICENSE.txt](static/vendor/three-LICENSE.txt); a network connection loads web fonts, icons, animation libraries and Leaflet map tiles. If WebGL is unavailable, the guide keeps the lookup, static previews, vehicle descriptions and category buttons available.

Reports are saved locally in `data/feedback.db`, a SQLite file excluded from Git. A note can contain up to 240 characters. Avoid personal details. The app suppresses duplicate submissions within the same UTC hour. To enable review on the Schemes page, set a private `BINCURSION_STEWARD_CODE` in the server environment before starting Streamlit. If it is missing or blank, the queue stays locked. Residents can still submit reports.

Open [BinCursion](http://localhost:3016/) in your browser. On macOS or Linux, use `python3` to create the environment and `.venv/bin/python` for the remaining commands. Stop the server with Ctrl+C.

## Deployment and configuration

BinCursion is a Python + Streamlit application backed by local JSON rules and optional SQLite feedback storage.

- **Primary cloud host (Streamlit Community Cloud):** Live at **[https://bincursion.streamlit.app/](https://bincursion.streamlit.app/)** (deployed from `main` via `streamlit_app.py`, Python 3.12, and [requirements.txt](requirements.txt)). No API keys are required for the core sorting flow.
- **Environment variables:** See [.env.example](.env.example) for optional runtime settings (`BINCURSION_STEWARD_CODE` to unlock the `/schemes` steward review queue, and optional `BINCURSION_SMTP_*` variables for email notifications). Never commit `.env` or `.streamlit/secrets.toml`.
- **Privacy & safety guarantees:** Resident lookup is anonymous (no login, no raw search logs, no stored photos, no automatic GPS tracking). Verified disposal categories are always displayed separately from unverified local pickup schedules and handover locations.
- **Performance:** All raster assets under `static/` are served in compressed WebP format with non-blocking `decoding="async"` and `loading="lazy"` on below-the-fold media, while Three.js (`0.170.0`, MIT) is bundled locally.

## Try the guide

1. Check that the ward selector shows **Ward 48**.
2. Type `batery`. Compare the three suggestions and select **Spent rechargeable NiMH AA battery**.
3. Choose **Yes, show guidance**. Check the **Special care** result and open the two official references.
4. Choose **Search again** and try `खिचड़ी` or `chai patti`. Confirm the description to see the wet waste result.
5. Search for `battery charger`. The guide should show **Unknown**. It should never classify a charger as a battery.
6. Select **Pizza box**. Confirm that the box is clean, dry, uncoated and free of oil or food to see **Dry**. Try again and choose **I’m not sure**. The result stays **Unknown**. The same check for a specific item type is available for `bulb`, `glass bottle` and `thermometer`.

## Local testing

With the app running, open a second PowerShell terminal in the project root.

```powershell
.\.venv\Scripts\python.exe -m pip install pytest
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe -m pytest -q
```

Run the browser checks with the local app still running. Chromium needs access to esm.sh for the interactive cases. The scripts also block Three.js to check the static views.

```powershell
.\.venv\Scripts\python.exe -m pip install playwright
.\.venv\Scripts\python.exe -m playwright install chromium
.\.venv\Scripts\python.exe tests/browser/guide_flow.py
.\.venv\Scripts\python.exe tests/browser/vehicle_flow.py
.\.venv\Scripts\python.exe tests/browser/showcase_flow.py
.\.venv\Scripts\python.exe tests/browser/conditions_flow.py
.\.venv\Scripts\python.exe tests/browser/sorter_flow.py
.\.venv\Scripts\python.exe tests/browser/journey_flow.py
.\.venv\Scripts\python.exe tests/browser/responsive_flow.py
```

### What the tests cover

| Check | Scope |
| --- | --- |
| [Guide](tests/browser/guide_flow.py) | Ward selection, typo correction, confirmation, Unknown, keyboard controls and bin studio |
| [Vehicle](tests/browser/vehicle_flow.py) | Loading hatches, rotation, touch, keyboard and static preview |
| [Bin guide](tests/browser/showcase_flow.py) | Forward and reverse scrolling, category links, example search, small screens and static previews |
| [Condition prompts](tests/browser/conditions_flow.py) | Positive, negative and unsure answers, citations, mobile layout and keyboard navigation in the guide |
| [Journey and routine](tests/browser/journey_flow.py) | Contamination simulation, quiz, Tools menu and bilingual sorting story |
| [Responsive layouts](tests/browser/responsive_flow.py) | Text collisions and horizontal overflow across 14 views from 360 to 2560 px. Set `BINCURSION_SHOTS` to a folder to save screenshots. |
| [Catalog audit](bincursion/evaluation.py) | Whether the expected rule appears among the suggestions and whether unsupported queries stay unresolved |

Run the audit independently from the project root.

```powershell
.\.venv\Scripts\python.exe -c "from bincursion.evaluation import run_ward48_audit; print(run_ward48_audit())"
```

On 27 December 2026, **383 automated tests** passed locally. Chromium checks covered the guide, category-first `/bins`, condition prompts, basket sorter, household-to-MRF journey checks, daily routine, splash/strip transitions, feedback review and rankings. In the separate catalog audit, the expected rule appeared in the suggestions for **169 of 169** catalog descriptions. All **24** additional checks passed, including seven queries that should return no match. These checks measure suggestion coverage on a fixed set. They do not measure first-choice accuracy or confirm local pickup arrangements.

### Ward 48 scenario evaluation

The [saved run](evaluation/ward48.json) covers 224 constructed descriptions using catalog version 3. The [offline runner](evaluation/ward48.py) calls the same [lookup](bincursion/lookup.py) as the resident page. It sends only the ward and description, confirms a single exact description match and compares the response with the expected category afterwards.

| Expected category | Cases | Correct category | Unresolved |
| --- | ---: | ---: | ---: |
| Wet | 56 | 56 | 0 |
| Dry | 60 | 60 | 0 |
| Sanitary | 14 | 14 | 0 |
| Special care | 39 | 39 | 0 |
| **Answerable** | **169** | **169** | **0** |

All **55 expected Unknown** cases stayed unresolved. The run recorded zero wrong categories, zero unexpected suggestions for these 55 cases and zero unsupported handover claims. Each of the 169 answers included an official source, covering 169 of 169 answerable cases (100%).

The reviewed CSV stays in the local research folder. With access to it, run the following command to compare both the dataset fingerprint and the outcomes with the saved report. Without it, pytest skips the full replay and checks the saved totals and evaluation logic.

```powershell
.\.venv\Scripts\python.exe -m evaluation.ward48 research/bhopal-waste-case-research.csv
```

### 20-case walkthrough

On 27 December, the [automated walkthrough](tests/test_walkthrough.py) matched all 20 expected outcomes. The 16 classified items included sources and the other four stayed **Unknown**. All 20 kept local handover unverified. Run `python -m pytest -q tests/test_walkthrough.py` in the project environment to repeat the check.

| Expected result | Inputs |
| --- | --- |
| Wet (5) | Banana peel, orange peel, loose used tea leaves without a bag, leftover plain cooked rice, leftover cooked vegetable sabzi |
| Dry (5) | Dry clean newspaper, dry plain cardboard shoebox, empty clean PET drinking-water bottle, clean metal bottle cap without residue, empty intact clean glass beverage bottle |
| Sanitary (3) | Used baby diaper, used disposable menstrual pad, used menstrual tampon without applicator |
| Special care (3) | Discarded small household paint can with paint residue, expired household paracetamol tablets, spent rechargeable NiMH AA battery |
| Unknown (4) | Grease-soaked pizza box, bulb with no indication whether it is LED or fluorescent, thermometer with unknown sensor type and broken casing, unidentified chemical in a reused water bottle |

## How the lookup works

[Streamlit](streamlit_app.py) hosts the [resident interface](ui/guide.js) and the [catalog browser](ui/components.py). The [locality check](bincursion/locality.py) gates access to the [catalog loader](bincursion/catalog.py). The [matcher](bincursion/matcher.py) normalizes Unicode, checks exact names and aliases, then ranks prefixes and spelling variants using RapidFuzz’s Damerau-Levenshtein distance. The guide offers up to three suggestions. Before returning a result, the server checks the ward and confirms that the selected rule belongs to the query. The confirmed catalog entry supplies the category and citations.

## Known limitations and next steps

- Coverage is limited to Ward 48. Collection schedules and item-specific handover locations still need local verification.
- The interface includes an `EN / हिं` bilingual mode toggle for navigation, hero controls, quiz headings and bin labels, alongside English, Hindi and Hinglish search aliases across the catalog. Each description represents a specific condition.
- The 224-case evaluation measures exact descriptions. More varied household phrasing and real-world sorting outcomes still need field testing.
- Residents and sanitation workers can submit anonymous reports on the Schemes page, and stewards can filter and resolve them behind a server-checked passcode. Optional photo identification to suggest an item name for confirmation remains pending.
- Live public demo is deployed at **[https://bincursion.streamlit.app/](https://bincursion.streamlit.app/)**; keep confirming exact pickup schedules and item-specific drop-off locations locally.

## Sources

- [Government summary of the Solid Waste Management Rules, 2026](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2219676&lang=1&reg=6) explains the four waste streams.
- [Solid Waste Management Rules, 2026, pages 81–83](https://swm.cpcb.gov.in/images/solid-waste-management-rules-2026.pdf#page=81) provide the definitions used to review the catalog.
- [Battery Waste Management Rules, 2022, Rule 5](https://eprbattery.cpcb.gov.in/upload/adminDoc/Battery-WasteManagementRules-2022.pdf#page=30) cover consumer responsibilities for waste batteries.

## AI assistance and external contributions

BinCursion uses its own [SVG mark](ui/mark.svg), Google Fonts and Phosphor icons via jsDelivr.

The yellow two-compartment van takes its proportions and colour from a [Bhopal collection vehicle photographed by Dainik Bhaskar](https://www.bhaskar.com/local/mp/bhopal/news/now-two-answers-will-have-to-be-given-while-giving-garbage-you-will-also-be-able-to-see-the-live-location-of-the-vehicle-129628377.html). The app renders its own 3D model and uses a still from that model as a fallback. The Hindi labels use [Mukta by Ek Type](https://fontsource.org/fonts/mukta), bundled under the [SIL Open Font License](static/fonts/Mukta-OFL.txt).

Team s1mple used OpenAI Codex to help research and structure the catalog, implement Python search and validation, build the Streamlit interface and interactive Three.js models, write tests, run browser checks and prepare this README. Antigravity helped implement the bin studio, illustrated item cutouts, civic pages, feedback tools, component library and visual polish. OpenAI and Gemini image generation (together with local Blender/Three.js studio renders) supplied the home bin scenes, the fictional civic building on the schemes page, the 24 item cutouts in `static/items/`, and the household object cutouts on the daily routine page. The team is responsible for reviewing the submitted work and explaining its behaviour.

The application uses [Streamlit](https://streamlit.io/) and [RapidFuzz](https://github.com/rapidfuzz/RapidFuzz). The local lookup runs against the versioned rules without calling a generative AI service.

## License

Released under the [MIT License](LICENSE). Bundled third-party assets retain their respective licenses (Three.js under [MIT](static/vendor/three-LICENSE.txt), Mukta font under [SIL OFL](static/fonts/Mukta-OFL.txt)).
