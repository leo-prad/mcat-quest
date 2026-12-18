# MCAT Quest: Game Plan

A cozy, cute, hand-drawn MCAT study game. Phone browser first, PC second. Top-down straight isometric world, Candy Crush style roadmap, game UI modeled on the reference screenshots (Cloudberry Cove style top bar, quest card, bottom dock).

Status: plan only, nothing built (2026-12-18).

---

## 1. The real MCAT (source: AAMC content outline)

Source of truth: AAMC "What's on the MCAT Exam?" outline, saved in `research/`.

| Section | Questions / time | Foundational concepts (weight) | Discipline mix |
|---|---|---|---|
| Bio/Biochem | 59 q / 95 min | FC1 55%, FC2 20%, FC3 25% | Bio 65%, Biochem 25%, Gen chem 5%, Orgo 5% |
| Chem/Phys | 59 q / 95 min | FC4 40%, FC5 60% | Gen chem 30%, Biochem 25%, Physics 25%, Orgo 15%, Bio 5% |
| Psych/Soc | 59 q / 95 min | FC6 25%, FC7 35%, FC8 20%, FC9 15%, FC10 5% | Psych 65%, Soc 30%, Bio 5% |
| CARS | 53 q / 90 min, 9 passages (500 to 600 words) | Comprehension 30%, Reasoning within text 30%, Reasoning beyond text 40% | Humanities 50%, Social sciences 50% |

Science questions also test 4 reasoning skills: Skill 1 knowledge (35%), Skill 2 reasoning (45%), Skill 3 research design (10%), Skill 4 data and stats (10%).

Each section is scored 118 to 132, for a total of 472 to 528.

### Topic counts (checks Prad's 55 / 70 / 100 notes)
Counted from the AAMC outline text:

| Section | Top-level topics | Topics + tagged subtopics |
|---|---|---|
| Bio/Biochem | ~58 | ~85 |
| Chem/Phys | ~50 | ~73 |
| Psych/Soc | ~45 | ~117 |

The notes' 55 / 70 / 100 roughly match "topics to learn" per section. Game target: about 55 lessons in Bio, 70 in Chem/Phys and 100 in Psych/Soc, with big topics split into several lessons.

---

## 2. Worlds and chapters

World order (each one unlocks only when the previous world's exam is cleared):
1. Bio/Biochem
2. Chem/Phys
3. Psych/Soc
4. CARS (also playable as a **daily side path** from day 1: 2 passages a day, since CARS is a skill and builds slowly)

Chapter = AAMC content category. Lesson = AAMC topic (split if big).

### World 1: Bio/Biochem ("Cell Meadow"), 9 chapters
- **1A Proteins and amino acids:** Amino acids, Protein structure, Nonenzymatic protein function, Enzyme structure and function, Control of enzyme activity
- **1B Gene to protein:** Nucleic acid structure, DNA replication, DNA repair, Genetic code, Transcription, Translation, Eukaryotic chromosome organization, Gene expression in prokaryotes, Gene expression in eukaryotes, Recombinant DNA and biotech
- **1C Heredity and evolution:** Evidence DNA is genetic material, Mendelian concepts, Meiosis and variability, Analytic methods (Hardy-Weinberg), Evolution
- **1D Bioenergetics and metabolism:** Bioenergetics, Carbohydrates, Glycolysis/gluconeogenesis/pentose phosphate pathway, Metabolic regulation, Citric acid cycle, Fatty acid and protein metabolism, Oxidative phosphorylation, Hormonal regulation of metabolism
- **2A Cells and tissues:** Plasma membrane, Eukaryotic cells and organelles, Cytoskeleton, Tissues
- **2B Prokaryotes and viruses:** Cell theory, Prokaryote growth and physiology, Prokaryote genetics, Virus structure, Viral life cycle
- **2C Cell division and development:** Mitosis, Biosignaling, Reproductive system, Embryogenesis, Mechanisms of development
- **3A Nervous and endocrine systems:** Nervous system, Nerve cell, Electrochemistry, Biosignaling, Lipids, Endocrine system
- **3B Organ systems:** Respiratory, Circulatory, Lymphatic, Immune, Digestive, Excretory, Reproductive, Muscle, Skeletal, Skin

### World 2: Chem/Phys ("Volt Cove"), 10 chapters
- **4A Motion and energy:** Translational motion, Force, Equilibrium, Work, Energy, Periodic motion
- **4B Fluids and gases:** Fluids, Circulatory system, Gas phase
- **4C Electricity and electrochemistry:** Electrostatics, Circuits, Magnetism, Electrochemistry, Nerve cell specialization
- **4D Light and sound:** Sound, Light and electromagnetic radiation, Molecular structure and spectra, Geometrical optics
- **4E Atoms and nuclear:** Atomic nucleus, Electronic structure, Periodic table groups, Periodic trends, Stoichiometry
- **5A Water and solutions:** Acid/base equilibria, Ions in solution, Solubility, Titration
- **5B Molecules and bonding:** Covalent bonds, Stereochemistry, Intermolecular forces
- **5C Separations:** Separation and purification methods
- **5D Biological molecules (orgo):** Nucleotides, Amino acids and peptides, 3D protein structure, Nonenzymatic protein function, Lipids, Carbohydrates, Aldehydes and ketones, Alcohols, Carboxylic acids, Acid derivatives, Phenols, Polycyclic/heterocyclic aromatics
- **5E Thermo and kinetics:** Enzymes, Bioenergetics, Energy changes in reactions, Thermochemistry, Kinetics, Equilibrium

### World 3: Psych/Soc ("Mind Garden"), 12 chapters
- **6A Sensing:** Sensory processing, Vision, Hearing, Other senses, Perception
- **6B Making sense:** Attention, Cognition, Consciousness, Memory, Language
- **6C Responding:** Emotion, Stress
- **7A Individual behavior:** Biological bases of behavior, Personality, Psychological disorders, Motivation, Attitudes
- **7B Social influences:** Behavior in groups, Group decision-making, Normative and nonnormative behavior, Socialization
- **7C Learning and attitude change:** Habituation, Associative learning, Observational learning, Attitude and behavior change theories
- **8A Self-identity:** Self-concept and social identity, Formation of identity
- **8B Social thinking:** Attribution, Prejudice and bias, Stereotypes
- **8C Social interactions:** Elements of interaction, Self-presentation, Social behavior, Discrimination
- **9A Social structure:** Theoretical approaches, Social institutions, Culture
- **9B Demographics:** Demographic structure, Demographic shifts and social change
- **10A Inequality:** Spatial inequality, Social class, Health disparities, Health care disparities

### World 4: CARS ("Library Isle")
No content to memorize, so chapters are skill tracks instead of topics:
- Foundations of comprehension (main idea, meaning in context)
- Reasoning within the text (arguments, evidence, assumptions)
- Reasoning beyond the text (apply ideas to new situations, how new info changes the argument)
- Passage themes rotate: humanities (art, philosophy, literature, ethics, music) and social sciences (anthropology, economics, history, political science, linguistics)
- Daily goal: 2 passages. Timer target: about 10 min per passage.

---

## 3. Learning flow (Khan Academy style, gamified)

Per chapter path on the map:

1. **Lesson node:** one short video. It pauses 1 or 2 times for a **mid-video check** (1 question; you must answer to keep watching, with a rewatch option).
2. **Quiz node:** after every 2 or 3 lessons, 5 to 8 questions on those lessons.
3. **Chapter test (Boss Slime):** 15 to 20 questions across the whole chapter, mixing passage-style and standalone questions. Pass at 70% or more to unlock the next chapter.
4. **World exam (Slime King):** a full-length timed section exactly like the real one (59 q / 95 min, or 53 q / 90 min for CARS). You must pass to unlock the next world.

Stars per node (1 to 3) depend on accuracy, like Candy Crush.

### Slimes (enemies)
- Every missed question spawns a slime on the map near its chapter.
- Slimes return as review questions on a spaced repetition schedule (1, 3, 7, 14 days).
- Answer it right twice in a row and the slime pops (you get pearls).
- A question missed 3 or more times becomes a named **Archnemesis** slime (bigger, angrier). It shows on a "Most Wanted" board.

---

## 4. Look and UI

**Art style:** hand-drawn, cartoony, cute and cozy. Flat 2D illustration with soft shading, pastel colors and puffy shapes. No pixel art, no low poly, no 3D. Straight isometric top-down view.

**Biomes:** each world has its own island and color theme (Cell Meadow, Volt Cove, Mind Garden, Library Isle). Chapter nodes sit along a winding path with props that match the topic (mitochondria houses, circuit-board bridges, brain-shaped trees, book towers).

**Screens (layout from the reference screenshots):**
- **Map:** top bar (world name and dropdown, local time, pearl count, mail, settings); level badge with hearts and an XP bar; "Ask" help button; the winding node path; a "Next quest" card at the bottom with the current lesson, a "Start" button and a "Skip/Pass" ticket.
- **Bottom dock:** Map, Quests (daily goals), Slimes (review), Bag (items), Outfits, Fly (world travel).
- **Lesson player:** video with mid-video check pop-ups.
- **Quiz / test:** question card, answer bubbles, timer for tests.
- **Outfits:** dress-up screen with a character on a pedestal, slot buttons (hat, top, shoes, accessory) and an outfit set grid showing "Mine" and "0/4" progress.
- **Progress:** overall ring on the profile, plus a bar per world on the Fly screen.

**Character:** original customizable mascot (body color, face, ears) plus outfit sets bought with pearls and earned from bosses.

**Notifications:** Progressive Web App (PWA) push: daily goal reminder, "slimes are back" review alerts, CARS daily passages, and streak saver.

---

## 5. Content sources

- **Videos:** Khan Academy MCAT course (embedded YouTube). License: CC BY-NC-SA 3.0, so the game must stay **non-commercial**, credit Khan Academy and share alike.
- **Topic list:** AAMC outline (in `research/`).
- **Questions:** written per lesson and tagged by AAMC category plus skill (1 to 4). Khan Academy's MCAT practice passages are CC BY-NC-SA too, so they can be adapted with credit. AAMC official practice questions are paid and copyrighted, so we link to them and never copy them.
- **CARS passages:** public domain texts (Project Gutenberg essays, older journal articles) with our own questions.

---

## 6. Tech (simplest path)

- Vite + TypeScript, Document Object Model (DOM) and Scalable Vector Graphics (SVG) for the map and UI. No game engine.
- Installable PWA (works offline for progress; videos need internet).
- Data: JSON content files (worlds > chapters > lessons > questions). Progress saved in the browser (localStorage/IndexedDB) first, with optional Supabase sync later.
- Art: generated in ChatGPT through the debug port, then cut into layers (map backgrounds, nodes, slimes, character parts) and exported as WebP.
- Responsive: phone portrait first, with a centered wider layout on PC.

---

## 7. Build order

1. **Vertical slice:** World 1 map plus chapter 1A end to end (5 lessons, mid-video checks, 2 quizzes, boss test). This lets Prad play it on his phone.
2. Slime review system, stars, pearls and progress bars.
3. Character dress-up and outfit shop.
4. The rest of World 1 content, then the World 1 exam.
5. CARS daily path and notifications.
6. Worlds 2 and 3.

---

## Open questions
- Name of the game (working title: MCAT Quest).
- Mascot design (original character; needs art direction).
- Is it just for Prad or shared? (The Khan Academy license blocks selling it.)

## Updates (2026-12-18)

- **Lessons use real embedded videos** (YouTube or any mp4/webm), not narrated scenes. Any source works if it teaches the topic in detail. Each `Video` has timed `checks` (`at` seconds); the player pauses there and blocks skipping past unanswered checks. Data: `src/content/videos-<chapter>.ts`.
- **Coverage source of truth:** `research/coverage.json` (every AAMC topic and subtopic, 1,167 leaf items). Each chapter's video file needs a matching `research/videos-<chapter>-coverage.md` with no gaps.
- **Pearls:** first clear pays a lot, replays pay XP only, slime pops pay +5. Spent in the outfit shop (hats, clothes, boots, extras).
