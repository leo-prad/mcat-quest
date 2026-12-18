# MCAT coverage summary

Source: AAMC *What's on the MCAT Exam* (2020), `research/aamc-whats-on-the-mcat-full.pdf`. Machine-readable checklist: `research/coverage.json`.

Counts: **topics** = bold topic headings; **subtopic nodes** = every bulleted item at any depth under a topic; **leaf items** = items with no children (a topic with no bullets counts as a leaf).

## Biological and Biochemical Foundations of Living Systems (`bio`): 61 topics, 575 subtopic nodes, 491 leaf items

| Category | Title | Topics | Subtopic nodes | Leaf items |
|---|---|---|---|---|
| 1A | Structure and function of proteins and their constituent amino acids | 5 | 50 | 40 |
| 1B | Transmission of genetic information from the gene to the protein | 10 | 61 | 60 |
| 1C | Transmission of heritable information from generation to generation and the processes that increase genetic diversity | 5 | 50 | 46 |
| 1D | Principles of bioenergetics and fuel molecule metabolism | 8 | 65 | 54 |
| 2A | Assemblies of molecules, cells, and groups of cells within single cellular and multicellular organisms | 4 | 50 | 41 |
| 2B | The structure, growth, physiology, and genetics of prokaryotes and viruses | 6 | 36 | 33 |
| 2C | Processes of cell division, differentiation, and specialization | 5 | 39 | 34 |
| 3A | Structure and functions of the nervous and endocrine systems and ways these systems coordinate the organ systems | 7 | 42 | 37 |
| 3B | Structure and integrative functions of the main organ systems | 11 | 182 | 146 |

## Chemical and Physical Foundations of Biological Systems (`chem-phys`): 46 topics, 423 subtopic nodes, 346 leaf items

| Category | Title | Topics | Subtopic nodes | Leaf items |
|---|---|---|---|---|
| 4A | Translational motion, forces, work, energy, and equilibrium in living systems | 6 | 24 | 23 |
| 4B | Importance of fluids for the circulation of blood, gas movement, and gas exchange | 3 | 29 | 25 |
| 4C | Electrochemistry and electrical circuits and their elements | 5 | 43 | 36 |
| 4D | How light and sound interact with matter | 4 | 45 | 38 |
| 4E | Atoms, nuclear decay, electronic structure, and atomic chemical behavior | 5 | 52 | 46 |
| 5A | Unique nature of water and its solutions | 4 | 26 | 22 |
| 5B | Nature of molecules and intermolecular interactions | 2 | 27 | 20 |
| 5C | Separation and purification methods | 1 | 16 | 12 |
| 5D | Structure, function, and reactivity of biologically relevant molecules | 12 | 101 | 76 |
| 5E | Principles of chemical thermodynamics and kinetics | 4 | 60 | 48 |

## Psychological, Social, and Biological Foundations of Behavior (`psych-soc`): 43 topics, 363 subtopic nodes, 301 leaf items

| Category | Title | Topics | Subtopic nodes | Leaf items |
|---|---|---|---|---|
| 6A | Sensing the environment | 5 | 28 | 24 |
| 6B | Making sense of the environment | 5 | 54 | 43 |
| 6C | Responding to the world | 2 | 21 | 17 |
| 7A | Individual influences on behavior | 5 | 72 | 58 |
| 7B | Social processes that influence human behavior | 4 | 18 | 16 |
| 7C | Attitude and behavior change | 4 | 20 | 18 |
| 8A | Self-identity | 2 | 7 | 6 |
| 8B | Social thinking | 3 | 13 | 11 |
| 8C | Social interactions | 4 | 37 | 29 |
| 9A | Understanding social structure | 3 | 40 | 35 |
| 9B | Demographic characteristics and processes | 2 | 34 | 26 |
| 10A | Social inequality | 4 | 19 | 18 |

## Critical Analysis and Reasoning Skills (`cars`): 8 topics, 23 subtopic nodes, 29 leaf items

| Category | Title | Topics | Subtopic nodes | Leaf items |
|---|---|---|---|---|
| CARS-1 | Foundations of Comprehension | 2 | 0 | 2 |
| CARS-2 | Reasoning Within the Text | 2 | 0 | 2 |
| CARS-3 | Reasoning Beyond the Text | 2 | 0 | 2 |
| CARS-P | Passage content disciplines (humanities and social sciences; 50% each; not an AAMC skill, listed for passage coverage) | 2 | 23 | 23 |

**Grand total: 158 topics, 1384 subtopic nodes, 1167 leaf items.**

## Ambiguities and extraction notes

1. **Plain-text extraction is unreliable for structure.** The PDF is two-column (narrative left, outline right), and the .txt interleaves the columns and prints each page footer before that page. All outline items, nesting, and bold topic headings were therefore re-read from the PDF with PyMuPDF using each line's x-position (indent) and font weight, then checked: the count of `▪`/`o` bullet lines in the .txt equals the parsed item count in every section (after discounting narrative bullets), and every title appears in the .txt.
2. **Nesting follows the printed indentation**, which sometimes differs from what the bullet glyphs alone suggest. Example: in 7A "Biological Bases of Behavior", `The brain` and `The spinal cord` are indented under "Structure and function of the central nervous system", and Forebrain/Midbrain/Hindbrain/etc. are nested under `The brain`. In 2A "Solute transport", Membrane channels/potential/receptors and Exocytosis/endocytosis are siblings of "Solute transport" (top-level bullets), not children of "Active transport". Review if you read the outline differently.
3. **"concepts" = AAMC content categories** (1A, 1B, ... 10A), as in the requested example ids. The AAMC "foundational concept" (1-10) is stored on each concept as `foundationalConcept` with its exam weight. `categories` is left as `[]` per the requested shape.
4. **Discipline tags** (BIO, BC, GC, OC, PHY, PSY, SOC) were stripped from titles and stored in `disciplines`. An empty `disciplines` on a subtopic means no tag printed (it inherits the parent topic's tags). Tags can sit mid-title: "Health Disparities (SOC) (e.g., ...)" became title "Health Disparities (e.g., ...)" with SOC.
5. **Line-wrap hyphens** rejoined without a space: "variable-ratio", "looking-glass self". The .txt shows these as "variable- ratio" style artifacts.
6. **Special characters** (alpha, Delta G degree, middle dot, the long dash in "Specialized Cell ― Muscle Cell", "The Periodic Table ― ...") were kept as printed. The AAMC source itself has typos kept as-is ("FOUNDATONS" in excerpt headers, "mucal protection", "phosphatids").
7. **Same topic title appears in multiple categories** (kept in each place, with its own tags and bullets, because the lists differ): Nonenzymatic Protein Function (1A, 5D); Principles of Bioenergetics (1D, 5E); Carbohydrates (1D, 5D); Biosignaling (2C, 3A); Reproductive System (2C, 3B); Electrochemistry (3A, 4C); Lipids (3A, 5D); Circulatory System (3B, 4B).
8. **Excluded on purpose:** the three example excerpts in the intro of each science section (Metabolism of Fatty Acids and Proteins, Separations and Purifications, Self-Presentation and Interacting With Others). They repeat topics that appear in the real lists. Narrative paragraphs and the percentage tables are not outline items.
9. **CARS has no content outline.** Only two sub-skills per skill are listed by AAMC, so those are the topics (no subtopics). The long explanatory text for each skill is not itemized. Extra concept `CARS-P` lists the passage-content disciplines (11 humanities, 12 social sciences) for completeness; it is not an AAMC skill.
10. **Heading-text variants:** content category titles come from the framework lists (e.g. "Structure and function of proteins and their constituent amino acids"), without trailing periods. Foundational concept 3 title uses the longer framework wording; the section intro page words it slightly differently ("maintain a stable internal environment").
