# BinCursion

**A household waste sorting guide for Ward 48, Arera Colony, Bhopal.**

A clean pizza box and a grease-soaked one look similar. BinCursion asks you to check the condition before choosing a disposal route. The guide can identify a clean, uncoated box as dry waste. For a grease-soaked box, it shows **Unknown** because the current catalog has no verified rule for that condition.

[Run locally](#run-locally) · [Try the guide](#try-the-guide) · [Local testing](#local-testing) · [Sources](#sources)

| Winter Hackathon ’26 | Project details |
| --- | --- |
| Team | s1mple |
| Track | Waste Management · Sustainability Impact Award |
| Problem statement ID | HLT-WM-07 |
| Problem title | [Segregation mistakes at source](https://hackathon.hyperlearningtech.in/documents/problem-statements.pdf#page=5) |
| Build status | Local prototype · Ward 48 · Catalog version 2 |

## Problem description

Residents often have to decide what to do with a spent battery, a used sanitary product or food-stained packaging while standing at the bin. A wrong choice can contaminate recyclable material or expose collection workers to items that need separate handling.

## Proposed solution

Residents confirm their ward, type an item in English, Hindi or Hinglish, then choose the description that fits. BinCursion shows the category and the official source behind it. Residents can choose **I’m not sure** when the description does not fit.

A verified category and a local collection arrangement answer different questions. The guide can identify a spent AA battery as **Special care** while marking the Ward 48 handover point and pickup time as unverified.

## Implemented features

| Feature | Current behaviour |
| --- | --- |
| Ward selection | Residents confirm Ward 48 manually. Other wards receive a coverage message. |
| Item search | The guide waits 250 ms after typing, then offers up to three matches using aliases, prefixes and spelling distance. |
| Confirmation | The server checks the ward and selected rule against the query. A suggestion becomes a result only after confirmation. |
| Disposal guidance | The result shows a category, source links and handling notes for sanitary or special-care items. Unsupported searches return **Unknown**. |
| Local developer preview | Set `BINCURSION_DEV=1` and bind Streamlit to localhost to inspect catalog entries, aliases and sources. |

The [Ward 48 catalog](data/rules/ward_48_rules.json) contains **60 descriptions** across four waste streams. The counts describe catalog coverage, not the quantity of waste collected.

| Wet | Dry | Sanitary | Special care |
| ---: | ---: | ---: | ---: |
| 27 | 20 | 6 | 7 |

## Run locally

The app was tested on Windows with Python 3.14.6. Run these commands from the repository root in PowerShell. The local guide uses the bundled JSON catalog and runs without API keys or a database account.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m streamlit run streamlit_app.py --server.address localhost --server.port 3016
```

For the optional developer tools, set `$env:BINCURSION_DEV = "1"` in PowerShell before starting Streamlit. Use **Components** in the bottom-left corner to choose a guest or account preview, then select **Open components**. Account preview lets you bookmark rules in this browser. It does not sign you in. Leave the variable unset for a public build. The server registers `/component` only when the flag is enabled and its address is loopback.

Open [BinCursion](http://localhost:3016/) in your browser. On macOS or Linux, use `python3` to create the environment and `.venv/bin/python` for the remaining commands. Stop the server with Ctrl+C.

## Try the guide

1. Select **Ward 48 · Arera Colony**.
2. Type `batery`. Compare the three suggestions and select **Spent rechargeable NiMH AA battery**.
3. Choose **Yes, show guidance**. Check the **Special care** result and open the two official references.
4. Choose **Search again** and try `खिचड़ी` or `chai patti`. Confirm the description to see the wet waste result.
5. Search for `battery charger`. The guide should show **Unknown**. It should never classify a charger as a battery.

## Local testing

With the app running, open a second PowerShell terminal in the project root.

```powershell
.\.venv\Scripts\python.exe -m pip install pytest
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe -m pytest -q
```

### Verification on 26 December 2026

| Phase | Method | Result |
| --- | --- | --- |
| Clean setup | Install dependencies in a fresh virtual environment and run `pip check` | Passed |
| Automated regression | [Ward and catalog checks](tests/test_catalog.py), [search checks](tests/test_matcher.py) and [component data checks](tests/test_components.py) | 99 passed |
| Browser walkthrough | Run the 20 descriptions below in Chrome. Confirm matching descriptions and check citations and handover status. | 16 expected categories and 4 expected Unknown results |
| Responsive checks | Open the guide and catalog browser on desktop and at a 390 px viewport. Check navigation, search and the unsure path. | Passed in Chrome emulation |

### 20-case walkthrough

These examples reproduce the selected pilot scenarios. They measure behaviour on this checklist. Broader coverage and real-world sorting outcomes require separate evaluation.

| Expected result | Inputs |
| --- | --- |
| Wet (5) | Banana peel, orange peel, loose used tea leaves without a bag, leftover plain cooked rice, leftover cooked vegetable sabzi |
| Dry (5) | Dry clean newspaper, dry plain cardboard shoebox, empty clean PET drinking-water bottle, clean metal bottle cap without residue, empty intact clean glass beverage bottle |
| Sanitary (3) | Used baby diaper, used disposable menstrual pad, used menstrual tampon without applicator |
| Special care (3) | Discarded small household paint can with paint residue, expired household paracetamol tablets, spent rechargeable NiMH AA battery |
| Unknown (4) | Grease-soaked pizza box, bulb with no indication whether it is LED or fluorescent, thermometer with unknown sensor type and broken casing, unidentified chemical in a reused water bottle |

## How the lookup works

[Streamlit](streamlit_app.py) hosts the [resident interface](ui/guide.js) and the [catalog browser](ui/components.py). The [locality check](bincursion/locality.py) gates access to the [catalog loader](bincursion/catalog.py). The [matcher](bincursion/matcher.py) normalizes Unicode, checks exact names and aliases, then ranks prefixes and spelling variants using RapidFuzz’s Damerau-Levenshtein distance. The confirmed catalog entry supplies the category and citations.

## Known limitations and next steps

- Coverage is limited to Ward 48. Collection schedules and item-specific handover locations still need local verification.
- The interface is in English. Hindi and Hinglish support covers selected search terms. Each description represents a specific condition.
- The full 224-scenario evaluation is pending. We will track missed matches, incorrect categories, unsafe suggestions and unsupported local directions separately.
- We plan to add condition-specific questions, resident and sanitation-worker feedback, and a restricted review queue. Optional photo identification would suggest an item name for confirmation.
- Public deployment and a signed-out mobile check are scheduled for the final phase.

## Sources

- [Government summary of the Solid Waste Management Rules, 2026](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2219676&lang=1&reg=6) explains the four waste streams.
- [Solid Waste Management Rules, 2026, pages 81–82](https://swm.cpcb.gov.in/images/solid-waste-management-rules-2026.pdf#page=81) provide the definitions used to review the catalog.
- [Battery Waste Management Rules, 2022, Rule 5](https://eprbattery.cpcb.gov.in/upload/adminDoc/Battery-WasteManagementRules-2022.pdf#page=30) cover consumer responsibilities for waste batteries.

## AI assistance and external contributions

The [Infirals Creators section](https://github.com/codeonoto/infiralsV5/tree/codex/oracle-production) inspired the handwritten accents and paper cards. BinCursion uses its own [SVG mark](ui/mark.svg), Google Fonts and Phosphor icons via jsDelivr.

Team s1mple used OpenAI Codex to help research and structure the catalog, implement Python search and validation, build the Streamlit interface, write tests, run browser checks and prepare this README. Antigravity assisted with implementation planning, UI direction and repository setup. The team is responsible for reviewing the submitted work and explaining its behaviour.

The application uses [Streamlit](https://streamlit.io/) and [RapidFuzz](https://github.com/rapidfuzz/RapidFuzz). The local lookup runs against the versioned rules without calling a generative AI service.
