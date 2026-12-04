# Demo Day feedback change log (PO2 round 2)

| # | Feedback (Demo Day / D8) | Who gave it | What we changed, or why not |
|---|---|---|---|
| 1 | AI family summaries are shown unchecked and could hallucinate | Visitors at our booth, D8 "Problematic" | The weekly recap is held until the charge nurse approves it, and families see "Checked by Grace L., charge nurse" |
| 2 | Add citations so families and staff can verify the AI summary | Another team (they use citations in their app) | Every recap line links to the nurse-reviewed notes behind it (date, time, author, reviewer). Families can tap "Something not right?" to flag a line to the care team |
| 3 | Staff may keep pushing tasks to the next shift with no way to see it | Visitors, D8 "Problematic" | "Patterns to check" on the charge nurse board: same task handed off 3 shifts in a row, or one person handing off 2x the unit's typical amount. Only the charge nurse sees it, worded as workload, not performance |
| 4 | Set review times for I Noticed could miss urgent items | D8 "Problematic" | A form marked "nurse needed now" alerts the charge nurse at once with an "I'm on it" button and is logged. The paper slip still says to tell a nurse in person |
| 5 | We should have had a printout of the paper slip | Our own reflection (D8) | Printable I Noticed slip (2 per page) from the form page |
| 6 | CareShift is standalone; needs to connect to charting systems | Visitors, D8 "Problematic" | "Export shift to EHR" makes an HL7 FHIR R4 Bundle and CSV of tasks, handoffs and reviewed notes. A live PointClickCare connection needs vendor API access we don't have, so this is the import path for a pilot |
| 7 | Readability on older tablets; dark mode and high contrast; less clutter | Visitors, D8 Step-ups | Display menu with Dark and High contrast, plus A+ larger text |
| 8 | Pilot on a real unit and run PII scrubbing locally on old hardware | D8 Step-ups | Not done: a pilot needs a partner home and ethics approval. Names are already swapped for random IDs before anything reaches the AI, and the app falls back to rules-only when the AI is unavailable, so it works on a home's network without a GPU |
| 9 | Gemini sometimes timed out during the live demo | Our own testing on Demo Day | Default model is Gemini Flash-Lite, with a second model tried before falling back to the rules-only plan |
