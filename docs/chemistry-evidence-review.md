# Chemistry evidence review: aqueous solubility model

**Date:** 2026-12-03
**Repository baseline:** `fix/chemistry-audit-1-7`, HEAD `713c16be299e19252384b5b822a330fe0e15ce90`
**Review mode:** read-only chemistry research/review of the baseline. The reviewer did not change application source, tests, package files or issues. The integrating agent subsequently changed the working tree; see the post-review status below.

> **Scope warning:** Sections 3–5 record evidence and application defects observed against the baseline SHA above. They are an audit trail, not a live description of the current dirty working tree. Do not copy their historical “currently” wording into a current status report without checking the post-review status and the source files.

## 1. Normative and project context

All three mandatory normative documents were read in full before the chemistry review:

| Document | Exact revision observed | Requirements applied in this review |
|---|---|---|
| `kanon_proektirovaniya.md` | 282 lines; no explicit version field; modified 2026-11-02 | The 15 project principles apply, especially unambiguous behavior, observable state, privacy by default, reproducible state, local-first operation, justified dependencies, recoverability and practical correctness. A claim is not implemented merely because it appears in documentation; important behavior must be evidenced. |
| `QUARTZ_CODING_AGENT_CONSTITUTION.md` | **Version 2.0**, review date 2026-11-02; 1251 lines | Apply the authority hierarchy, explicit owner scope, bounded permissions, least privilege, source trust boundaries, Action–Observation verification, and the rule that tests/builds do not establish domain correctness. Preserve user data and do not claim unverified results. |
| `PROMPT_ENGINEERING_CANON_REMINDER.md` | **Version 2.0**, updated 2026-11-28; 170 lines | Restore project context and inspect primary sources; distinguish `CONFIRMED`, `INFERRED`, `HYPOTHESIS`, `UNKNOWN`, `CONTRADICTED`; use exact tool schemas; separate read and write scopes; report evidence, limitations and handoff truthfully. |

Project materials read in full: `README.md`, `docs/update-2026-11-27-report.md`, and `docs/update-2026-11-27-fixes.md`. The README describes a client-only aqueous solubility constructor with cation × anion formula generation. The prior reports are historical handoff records, not chemical evidence. The README itself cautions that the project has not received a production-level manual review.

The repository was observed clean at the stated HEAD and branch before review. No project `AGENTS.md` was found in the repository root or project tree. A broad parent-directory `rg` search encountered permission-denied paths outside this repository; those unrelated folders were not accessed or changed.

## 2. Executive findings

1. **CONFIRMED — `Fe6` is incorrectly represented as a monatomic aqueous cation.** The catalog entry `Fe6` (`Fe`, charge `+6`, `isPolyatomic: false`) conflicts with the chemistry of Fe(VI): in water, Fe(VI) is present as ferrate oxo-species, principally `FeO4²⁻` and `HFeO4⁻` around neutral/alkaline pH, with protonated ferrate forms in acidic solution. A bare `Fe⁶⁺` cation is not an aqueous species. The code itself says this in its `Fe6` resolution branch, but still exposes the impossible ion in the cation catalog.
2. **CONFIRMED — the phosphide/phosphine model conflates a solid-state formal anion with a neutral molecular hydrolysis product.** `P3` is represented as monatomic `P³⁻`, while its display name says “Фосфид (фосфин, PH₃)” and `H1 + P3` formula generation returns `PH₃`. Metal phosphides are real solids, but the free `P³⁻` ion is not a stable ordinary aqueous anion: phosphides hydrolyse/protonolyse to phosphine. Dissolved phosphine can be protonated by hydrogen ions to form `PH₄⁺` in acidic solution. `PH₃` and `PH₄⁺` must remain distinct species.
3. **CONFIRMED — carbide requires at least three chemically distinct models.** `C2²⁻` is the acetylide ion and its hydrolysis gives acetylene. Methanide-type carbides such as `Al₄C₃` formally contain `C⁴⁻` and hydrolyse to methane. `SiC` is a covalent network solid. `TiC` and `WC` are interstitial/metal-like transition-metal carbides. Treating every carbide as a generic anion would generate fictional compounds and wrong hydrolysis products.
4. **CONFIRMED — simple aqueous `B³⁺` is not a legitimate cation.** Boron’s high ionization potential and covalent bonding chemistry mean it does not form a bare `B³⁺` cation in water. Common aqueous boron species are predominantly neutral boric acid, `B(OH)₃`, and borate `B(OH)₄⁻`, with polyborate speciation under appropriate concentration/pH conditions.
5. **CONFIRMED — simple aqueous `Si⁴⁺` is not a legitimate cation.** Dissolved silicon in ordinary water is represented by neutral orthosilicic acid `Si(OH)₄` and, as pH rises, negatively charged monosilicate/polysilicate species. Silicon tetrachloride is molecular/covalent and hydrolyses; it does not yield a persistent `Si⁴⁺` ion in water. `SiF₆²⁻` is a real silicon-centred anion in fluoride-rich media, subject to concentration- and pH-dependent hydrolysis.
6. **CONFIRMED — ligand-stabilized boron cations and non-aqueous silicon cations do exist.** Boronium/borinium/borenium species are genuine, but their existence does not justify a generic `B⁺`/`B³⁺` aqueous row. Specially ligand-stabilized boronium salts have been reported as water-stable; those are exact complex ions with defined ligands and counterions. Silylium ions `R₃Si⁺` are known in weakly coordinating-anion/non-aqueous chemistry and are highly electrophilic; they are not ordinary aqueous silicon cations.
7. **CONFIRMED — Frémy’s salt and potassium hydrogen difluoride are unrelated compounds.** Frémy’s salt is potassium nitrosodisulfonate, `K₂NO₇S₂` (CAS 14293-70-0). `KHF₂` is potassium hydrogen difluoride/potassium bifluoride (CAS 7789-29-9). The existing trivial-name mapping of `KHF₂` to “соль Фреми” is false.
8. **CONFIRMED — the gypsum/anhydrite/hemihydrate and mirabilite/thenardite labels must encode hydration state.** Gypsum is `CaSO₄·2H₂O`, anhydrite is `CaSO₄`, and bassanite/hemihydrate is `CaSO₄·0.5H₂O`. Mirabilite is `Na₂SO₄·10H₂O`; thenardite is anhydrous `Na₂SO₄`. A bare formula `Na₂SO₄` cannot be named mirabilite without the hydrate state. “Гипс (алебастр)” also conflates gypsum and plaster of Paris/hemihydrate.

## 3. Evidence by chemical question

### 3.1. `P³⁻`, `PH₃`, and `PH₄⁺`

**CONFIRMED — these are three different chemical entities.**

- `P³⁻` is the formal phosphide anion used to describe the bonding/stoichiometry of ionic metal phosphides. In water, metal phosphides undergo hydrolysis/protonolysis; representative reactions include `AlP + 3H₂O → PH₃ + Al(OH)₃`, `K₃P + 3H₂O → PH₃ + 3KOH`, and `Zn₃P₂ + 6H₂O → 2PH₃ + 3Zn(OH)₂`. These reactions show why `P³⁻` cannot be treated as a persistent dissolved anion in an ordinary aqueous solubility table.
- `PH₃` is phosphine, a neutral covalent molecule and gas. WHO/IPCS reports that it is slightly soluble in water and that dissolved phosphine forms a neutral solution under ordinary conditions.
- `PH₄⁺` is phosphonium (also called phosphanium), the conjugate acid of phosphine. WHO/IPCS explicitly states that dissolved phosphine reacts with hydrogen ions to form `PH₄⁺`. It is therefore a real, condition-dependent non-metal polyatomic cation in acidic aqueous media. The WHO passage does not provide an equilibrium constant or quantitative speciation range; those remain **UNKNOWN** from the cited evidence and should not be invented.

**Baseline application finding — CONFIRMED.** At the reviewed baseline, `P3` was described ambiguously as both “фосфид” and “фосфин, PH₃”; the formula test expected hydrogen/phosphide to become `PH₃`. That formula is a protonation/hydrolysis product, not a salt, and free `P³⁻` is not a stable aqueous ion. The subsequent working-tree changes separate the phosphide solid-state entry, neutral `PH₃`, and acid-dependent `PH₄⁺`, and represent `H1|P3` as reaction/gas evolution. This is a static code observation only; test execution is pending.

**Sources and exact limits**

1. *Phosphine and Selected Metal Phosphides*, Environmental Health Criteria 73, World Health Organization / International Programme on Chemical Safety (1988), https://www.inchem.org/documents/ehc/ehc/ehc73.htm. At pp. 1 and 14 (HTML lines 315–330 and 696–720), WHO/IPCS identifies phosphine as a gas, describes metal-phosphide hydrolysis and gives the aqueous solubility table; it explicitly states that dissolved `PH₃` reacts with `H⁺` to form `PH₄⁺`. Limits: this is a health/environmental assessment rather than a modern equilibrium-speciation study; it does not provide `PH₄⁺` pKa or a quantitative pH boundary.
2. *Phosphonium*, PubChem CID 5460504, U.S. National Library of Medicine, https://pubchem.ncbi.nlm.nih.gov/compound/phosphonium. Formula `H₄P⁺`; identifies phosphonium as the conjugate acid of a phosphane and gives `phosphanium` as computed IUPAC name. Limits: registry identity does not by itself establish abundance or persistence in a particular aqueous solution.
3. *Phosphine*, PubChem CID 24404, U.S. National Library of Medicine, https://pubchem.ncbi.nlm.nih.gov/compound/phosphine. Formula `PH₃`; neutral phosphine is slightly soluble in water. Limits: database summary; use WHO/IPCS for the detailed aqueous and hydrolysis statements.
4. *Table D-10: Hydrolysis of Metal Phosphides*, National Academies Press, https://www.ncbi.nlm.nih.gov/books/NBK207872/. Provides balanced hydrolysis reactions for AlP, K₃P, Na₃P, Zn₃P₂, Ca₃P₂ and Mg₃P₂. Limits: reaction examples do not imply that a free phosphide ion is stable in water.

### 3.2. Carbide taxonomy and hydrolysis

**CONFIRMED — the name “carbide” covers different bonding classes and products.**

| Class / representative | Chemical interpretation | Aqueous behavior supported by sources | Modelling consequence |
|---|---|---|---|
| Acetylide, `C₂²⁻`; e.g. `CaC₂` | Salt-like carbide with the discrete acetylide unit | `C₂²⁻ + 2H₂O → C₂H₂ + 2OH⁻`; calcium carbide produces acetylene | Keep the current `C2_carbide` identity for acetylides, but label it precisely. Its water interaction is a chemical reaction producing gas, not ordinary dissolution. |
| Methanide-type, e.g. `Al₄C₃` | Ionic/formal model uses `C⁴⁻`; the real solid has its own crystal structure | `Al₄C₃ + 12H₂O → 4Al(OH)₃ + 3CH₄`; hydrolysis occurs even at room temperature | Do not map `Al₄C₃` onto `C₂²⁻`. Give it a distinct solid-phase identity and methane-producing reaction. |
| Covalent/network, `SiC` | Strong covalent network solid | Purdue describes SiC as a covalent carbide with diamond-like properties and chemical inertness except at very high temperature | Do not create a fictitious `Si⁴⁺`/`C⁴⁻` aqueous salt pair or assign a routine aqueous solubility value. |
| Interstitial/metal-like, `TiC`, `WC` | Carbon occupies interstices in a transition-metal lattice; TiC is often non-stoichiometric `TiCₓ` | Purdue classifies WC and TiC among interstitial carbides that retain metal-like properties; the Ti–C review documents non-stoichiometric interstitial `TiCᵧ` | Treat as refractory solid phases/materials, outside the ordinary cation × anion salt matrix. No generic carbide hydrolysis equation is supported for these representatives. |

The `C₂²⁻` and formal `C⁴⁻` descriptions are useful bonding models for salt-like carbides, not evidence that these bare anions exist freely in water. Hydrolysis products depend on the actual carbide phase. A rule that maps every carbide to methane or every carbide to acetylene is chemically wrong.

**Baseline application finding — CONFIRMED.** The existing `C2_carbide` entry was a useful acetylide case, but the baseline did not encode explicit boundaries for Al₄C₃, SiC, B₄C, TiC and WC. The subsequent working-tree changes add separate methanide and solid-phase entries and constrain `C2_carbide` to its declared cation whitelist. Individual solid records now use class-specific references; remaining evidence limits are listed below. Static implementation only; tests not yet run.

**Sources and exact limits**

1. *The Chemistry of Carbon — Carbides: Covalent, Ionic, and Interstitial*, Purdue University Department of Chemistry, https://chemed.chem.purdue.edu/genchem/topicreview/bp/ch10/carbon.php. Explicitly distinguishes covalent SiC, salt-like acetylide/methanide examples and interstitial WC/TiC; gives the formal hydrolysis products for `C₂²⁻` and `C⁴⁻`. Limits: instructional reference, not a phase-specific thermodynamic database.
2. Niedermayer, S.; Ellersdorfer, M. *Combination of Autoclave Treatment and NDIR Process Analytics for Quantification of Aluminum Carbide in Powdery Samples*. **Analytica** 2022, 3(1), 106–119. DOI: https://doi.org/10.3390/analytica3010008. Confirms room-temperature hydrolysis of `Al₄C₃` to methane and aluminium hydroxide; the paper experimentally measures methane from hydrolysis. Limits: experimental quantification protocol, not a complete equilibrium model for all aluminium carbide conditions.
3. Gusev, A. I. *Phase equilibria, phases and chemical compounds in the Ti–C system*. **Russian Chemical Reviews** 2002, 71(6), 439–463. DOI: https://doi.org/10.1070/RC2002v071n06ABEH000721. Identifies group IV/V transition-metal carbides as non-stoichiometric interstitial compounds and describes `TiCᵧ`. Limits: Ti–C solid-state phase review; it does not supply aqueous solubility or hydrolysis constants.
4. *Covalent Network Solids*, OpenStax Chemistry: Atoms First 2e, https://openstax.org/books/chemistry-atoms-first-2e/pages/10-5-the-solid-state-of-matter. Identifies silicon carbide as a covalent network solid. Limits: general solid-state classification, not aqueous equilibrium data.

### 3.3. Boron: no simple aqueous `B³⁺`, but real ligand-stabilized boron cations

**CONFIRMED — do not add `B³⁺` as a normal aqueous cation.** Environment and Climate Change Canada / Health Canada state directly that, because of its high ionization potential, boron does not form `B³⁺` cations and instead covalently bonds with electronegative atoms. In dilute aqueous systems the assessment describes boric acid `B(OH)₃` in equilibrium with borate `B(OH)₄⁻`; at 25 °C and pH 5–8, boric acid is predominantly neutral. Other borate/polyborate forms depend on pH and concentration.

**CONFIRMED — boron-centred cations exist as ligand-stabilized complexes.** The term *boronium* covers cationic boron complexes with defined coordination and donor ligands; *borinium* and *borenium* describe other coordination classes. Examples include `L₂BH₂⁺` boronium ions and two-coordinate `R₂B⁺` borinium ions. These are chemically real species in specialized synthetic chemistry, often with weakly coordinating counterions and/or donor ligands. They are not bare elemental `B⁺` or `B³⁺` ions.

Two recent primary reports are especially relevant to the question of water stability:

- Crowley et al. (2025) report a specific DMAP-supported boronium(+3) salt. The cited primary paper supports stability of that compound over pH 1–13 at ambient temperature for the reported four-month observation period; pH 14 is not part of that stability claim and showed signs of decomposition after extended exposure. This is a highly specific ligand-stabilized cation family; the result must not be generalized to bare boron cations or unrelated boronium complexes.
- A separate 2025 RSC Advances paper reports urea-supported boronium(+1) iodide and `Tf₂N⁻` salts and describes them as air-, water- and thermally stable. Again, these are defined complexes, not bare `B⁺`.

**Application consequence — INFERRED from the chemistry and product scope.** Do not add a generic boron cation to the default aqueous salt matrix. If the application later supports specialist coordination compounds, add an exact species record with its ligand set, total charge, counterion, phase, solvent/pH, and evidence. A category label such as “Boron(III)” is not sufficient to construct formulas or infer water solubility.

**Sources and exact limits**

1. *Updated Draft Assessment — Boric Acid, its Salts and its Precursors*, Environment and Climate Change Canada / Health Canada, March 2025, https://www.canada.ca/en/environment-climate-change/services/evaluating-existing-substances/updated-draft-assessment-boric-acid-salts-precursors.html. Section 3 states that boron does not form `B³⁺` cations; lines 98–101 describe boric acid/borate equilibrium and predominance of neutral boric acid at pH 5–8. Limits: environmental assessment for ordinary aqueous/environmental conditions, not an exhaustive catalogue of synthetic boron cations.
2. Crowley, M. E. et al. *Salts of boronium (+3) ions with unprecedented hydrolytic stability*. **RSC Advances** 2025, 15, 19947–19953. DOI: https://doi.org/10.1039/D5RA02301G. Reports exact ligand-supported boronium(+3) salts, single-crystal structures and aqueous stability at pH 1–14. Limits: applies to the reported ligand architectures and experimental conditions; does not establish stability of naked `B³⁺` or arbitrary boron cations.
3. *Ureas are identified as the first neutral O-donors broadly effective in stabilizing ionic liquids and other salts of boron-centred cations: synthesis and detailed characterization*. **RSC Advances** 2025. DOI: https://doi.org/10.1039/D5RA05311K. Reports urea-ligated boronium(+1) salts and describes them as air-, water- and thermally stable. Limits: specific compounds and counterions only.
4. Shoji et al. *A two-coordinate boron cation featuring C–B⁺–C bonding*. **Nature Chemistry** 2014, 6, 498–503. https://doi.org/10.1038/nchem.1948. Reports a structurally characterized two-coordinate borinium species. Limits: specialized synthetic chemistry; does not imply aqueous stability.

### 3.4. Silicon: no simple aqueous `Si⁴⁺`, but special cationic silicon chemistry

**CONFIRMED — a free `Si⁴⁺` cation is not a legitimate ordinary aqueous species.** In dilute near-neutral water, dissolved silicon is predominantly neutral orthosilicic acid `Si(OH)₄`. It behaves as a weak acid (first pKa approximately 9.8 at 25 °C); at higher pH it deprotonates to anionic silicate species such as `SiO(OH)₃⁻` and `SiO₂(OH)₂²⁻`. At elevated dissolved-silica concentration, silicic acid condenses to oligomeric/polymeric silicate species. This chemistry does not produce a free silicon cation.

`SiCl₄` is a molecular covalent compound and reacts rapidly with water, yielding silicic/silica products and HCl. It must not be interpreted as a salt of a fictitious `Si⁴⁺` ion. In fluoride-rich acidic media, silicon-centred fluoroanions such as `SiF₆²⁻` are genuine; their hydrolysis depends on pH and concentration. A 2024 ACS study reports that a roughly 1 M ammonium hexafluorosilicate solution showed no detectable hydrolysis by ¹⁹F NMR, whereas at drinking-water fluoridation concentrations below 10⁻⁵ M and pH 6.5–8.5 the hexafluorosilicate was completely hydrolysed. This is a strong example of why medium and concentration must be recorded.

**CONFIRMED — cationic silicon species exist in specialized media.** Silylium ions are generally organosilicon cations of the form `R₃Si⁺`, often stabilized by bulky substituents, donor-solvent complexes or weakly coordinating anions. They are exceptionally electrophilic Lewis acids. Their existence in non-aqueous/superacid and weakly coordinating-anion chemistry does not make `Si⁴⁺` a water-stable cation. Water is a nucleophile and ordinary aqueous silicon speciation proceeds through hydroxylated neutral/anionic species.

**Application consequence — INFERRED.** Do not add a generic `Si⁴⁺` row. Keep aqueous silicate anions and neutral silicic acid in an appropriate speciation/reaction model. If exact silylium salts are ever included, they belong in a specialist non-aqueous compound catalogue and need exact organic substituents, counterion and solvent conditions.

**Sources and exact limits**

1. Belton, D. J. et al. *An overview of the fundamentals of the chemistry of silica with relevance to biosilicification and technological advances*. **FEBS Journal** 2012. DOI: https://doi.org/10.1111/j.1742-4658.2012.08531.x. Describes `Si(OH)₄` as the simplest soluble silica form, weakly acidic with pKa about 9.8, present in fresh and seawater at low concentrations; explains oligomerization/condensation. Limits: silica chemistry review, not a claim that one monomer is the only silicon species at every concentration and pH.
2. Sjöberg, S.; Nordin, A.; Ingri, N. *Equilibrium and structural studies of silicon(IV) and aluminium(III) in aqueous solution. II. Formation constants for the monosilicate ions SiO(OH)₃⁻ and SiO₂(OH)₂²⁻*. **Marine Chemistry** 1981, 10(6), 521–532. DOI: https://doi.org/10.1016/0304-4203(81)90005-0. Potentiometric study at 25 °C in 0.6 M NaCl and pH 2.5–11.7 establishes the two anionic monosilicate species and their formation constants. Limits: specified simplified seawater medium and concentration range.
3. *Where Fluoride Is Present, Hexafluorosilicate Might Be Encountered: Supramolecular Binding of the SiF₆²⁻ Anion by Nanojars*. **ACS Omega** 2024. DOI: https://doi.org/10.1021/acsomega.4c08535. Summarizes evidence for concentration- and pH-dependent hydrolysis of `SiF₆²⁻`, including the high-concentration and drinking-water-concentration cases. Limits: concerns fluorosilicate in fluoride-containing systems, not general silicate speciation.
4. *Reactive p-block cations stabilized by weakly coordinating anions*. **Chemical Society Reviews** 2016. DOI: https://doi.org/10.1039/C5CS00672D. Reviews silylium ions, their strong Lewis acidity, ligand/counterion stabilization and structurally characterized examples. Limits: specialized weakly coordinating-anion chemistry, not aqueous speciation.
5. *The Chemistry of Silicon: Hydrolysis of Silicon Tetrachloride*, chemistry reference excerpt, https://api.pageplace.de/preview/DT0400.9788132334132_A34069701/preview-9788132334132_A34069701.pdf. Gives the hydrolysis reaction of `SiCl₄` with water. Limits: reference excerpt rather than a dedicated aqueous equilibrium study.

### 3.5. Genuine non-metal polyatomic cations relevant to aqueous chemistry

**CONFIRMED — IUPAC’s onium definition explicitly includes several non-metal polyatomic cations.** The IUPAC Gold Book lists ammonium `NH₄⁺`, oxonium/hydronium `H₃O⁺`, phosphonium `PH₄⁺`, sulfonium `H₃S⁺`, and further pnictogen/chalcogen/halogen onium ions. The definition is structural/nomenclatural; it does not mean every listed species is stable or abundant in ordinary water.

For this water-solubility application, the useful distinctions are:

- `NH₄⁺`: common aqueous cation; already present in the project.
- `N₂H₅⁺` (hydrazinium): real protonated hydrazine cation; already present in the project. Its stability/speciation is pH-dependent.
- `H₃O⁺`: the conventional explicit representation of the hydrated proton in aqueous acid chemistry. Existing `H1` is an acid-equivalent bookkeeping entry, not a literal isolated bare proton in water. Decide whether the interface needs a separate hydronium identity or whether `H1` remains the conventional acid residue used for formula generation.
- `PH₄⁺`: supported by WHO/IPCS as formed when dissolved phosphine reacts with hydrogen ions. Include only with acid-medium/speciation metadata; the cited source does not establish a general quantitative abundance range.
- `H₃S⁺`, halonium and other onium ions: **UNKNOWN / condition-limited for this product scope**. IUPAC’s definition proves that the ion class is named and recognized, but does not establish that each is an ordinary stable aqueous cation. Do not populate the default table from the full onium list without species-specific aqueous evidence.

**Sources and exact limits**

1. *Onium compounds*, IUPAC Compendium of Chemical Terminology (Gold Book), 5th ed., 2025. DOI: https://doi.org/10.1351/goldbook.O04291. Defines onium compounds and explicitly lists `NH₄⁺`, `H₃O⁺`, `H₄P⁺`, `H₃S⁺` and other parent onium cations. Limits: nomenclature/class definition; it is not an aqueous stability or solubility table.
2. *Phosphine and Selected Metal Phosphides*, WHO/IPCS (1988), https://www.inchem.org/documents/ehc/ehc/ehc73.htm. Supports `PH₄⁺` formation from dissolved `PH₃` and `H⁺`. Limits: no quantitative pKa/speciation range in the cited passage.
3. PubChem *Phosphonium*, CID 5460504, https://pubchem.ncbi.nlm.nih.gov/compound/phosphonium. Supports formula and identity of `PH₄⁺`. Limits: registry identity alone does not determine aqueous stability.

### 3.6. Ferrate(VI)

**CONFIRMED — ferrate(VI) is an oxoanion/oxoacid speciation system, not a `Fe⁶⁺` monatomic cation.** The central iron has oxidation state +6 in `FeO₄²⁻`; the ion’s total charge is −2. In aqueous solution, the ferrate(VI) acid-base forms reported in the literature are `H₃FeO₄⁺`, `H₂FeO₄`, `HFeO₄⁻`, and `FeO₄²⁻`. The review reports pKa values around 1.6, 3.5 and 7.23 in the cited ferrate literature; protonated species dominate at sufficiently acidic pH, and `HFeO₄⁻`/`FeO₄²⁻` dominate at neutral/alkaline pH. The `H₃FeO₄⁺` species is a genuine polyatomic cationic ferrate form in acidic solution, but it is a protonated oxo-species, not bare `Fe⁶⁺`.

**CONFIRMED — dissolution and persistence are separate questions.** Ferrate salts can dissolve, but dissolved Fe(VI) is a strong oxidant and decomposes in water. Stability depends on pH, temperature, concentration and coexisting solutes. The 2023 review reports rapid instability under acidic conditions and comparatively improved `FeO₄²⁻` stability around pH 9–10; it gives an overall decomposition reaction producing Fe(OH)₃, oxygen and hydroxide. A primary 2020 kinetic study also measured Fe(VI) self-decay at pH 9 and 10 and found first-order decay under those alkaline conditions. A soluble ferrate salt therefore needs a condition-qualified statement about solution stability and redox reactivity.

**Application finding — CONFIRMED.** `chemistry.ts:522` exposes `Fe6` as a monatomic `+6` cation. `chemistry.ts:2601–2608` then says that unbound `Fe⁶⁺` instantly decomposes in water and that iron(+6) exists only as ferrate anion `FeO₄²⁻`. The catalog/test requirement at `chemistry.spec.ts:521–524` currently treats `Fe6` as a cation with charge 6. This is an internal domain-model contradiction. Keep Fe(VI) represented by the ferrate oxo-species and any justified protonated species; do not generate salts such as `FeCl₆` from an aqueous `Fe⁶⁺` row.

**Sources and exact limits**

1. Yu, J. et al. *A Review of Research Progress in the Preparation and Application of Ferrate(VI)*. **Water** 2023, 15(4), 699. DOI: https://doi.org/10.3390/w15040699. Section 2.2 reports the aqueous species, pKa values, pH-dependent predominance, decomposition and improved stability around pH 9–10. Limits: review article; for exact kinetic parameters use the cited primary studies and their buffers/conditions.
2. Luo, C.; Feng, M.; Sharma, V. K.; Huang, C.-H. *Revelation of ferrate(VI) unimolecular decay under alkaline conditions: Investigation of involvement of Fe(IV) and Fe(V) species*. **Chemical Engineering Journal** 2020, 388, 124134. DOI: https://doi.org/10.1016/j.cej.2020.124134. Primary kinetic/modeling study at pH 7, 9 and 10; reports first-order Fe(VI) decay at pH 9–10 and intermediate Fe(V)/Fe(IV) chemistry. Limits: experimental conditions and buffers in the paper constrain the kinetic result.
3. Sharma, V. K. *Potassium ferrate(VI): an environmentally friendly oxidant*. **Advances in Environmental Research** 2002, 6(2), 143–156. DOI: https://doi.org/10.1016/S1093-0191(01)00119-8. Review/source cited in the project’s existing ferrate reference; supports ferrate(VI) salt and aqueous stability context. Limits: not a source for a fictitious monatomic `Fe⁶⁺` cation.

### 3.7. Calcium sulfate: gypsum, anhydrite and hemihydrate

**CONFIRMED — these are distinct solid phases with the same anhydrous ion framework.**

- Gypsum: `CaSO₄·2H₂O` (dihydrate).
- Anhydrite: `CaSO₄` (anhydrous phase).
- Bassanite / calcium sulfate hemihydrate: `CaSO₄·0.5H₂O`.

The OECD Nuclear Energy Agency’s 2024 thermodynamic review explicitly states that hemihydrate is metastable at all temperatures in the phase set it evaluates, and focuses its solubility evaluation on gypsum and anhydrite. It gives the gypsum dissolution equilibrium `CaSO₄·2H₂O(s) ⇌ Ca²⁺ + SO₄²⁻ + 2H₂O` and the aqueous ion-pair equilibrium `Ca²⁺ + SO₄²⁻ ⇌ CaSO₄(aq)`. The average gypsum solubility in pure water at 298.15 K is reported as `0.0153 ± 0.0002 mol·dm⁻³`. The stable phase depends on temperature, pressure and solution composition; salts such as NaCl alter solubility and phase boundaries.

**Application finding — CONFIRMED.** `chemistry.ts:1337` calls `CaSO₄` “гипс (алебастр)”. That label conflates the dihydrate gypsum with plaster of Paris/alabaster terminology commonly associated with the hemihydrate. The formula generated by the current cation/anion pair is anhydrous `CaSO₄`, so it cannot by itself encode gypsum. The app should distinguish the ionic dissolution product from the exact solid hydrate phase and its phase-specific solubility. A single status for `CaSO₄` should state which solid phase and temperature/medium it refers to.

**Sources and exact limits**

1. *Chemical Thermodynamics of Selected Ancillary Compounds of Interest to Radioactive Waste Management*, OECD Nuclear Energy Agency, NEA No. 7626, 2024, chapter V.6.2.2.5, https://www.oecd-nea.org/upload/docs/application/pdf/2024-06/cts15-selected_ancillary_compounds-r-final-rev.pdf. Explicitly distinguishes anhydrite, hemihydrate and gypsum; identifies hemihydrate as metastable; gives dissolution/ion-pair equilibria and gypsum solubility at 298.15 K. Limits: the evaluated values are conditional on temperature, pressure, ionic strength and phase; the review itself notes limitations in available SIT modelling.
2. Van Driessche, A. E. S.; Stawski, T. M.; Kellermeier, M. *Calcium sulfate precipitation pathways in natural and engineered environments*. **Chemical Geology** 2019, article 119274. DOI: https://doi.org/10.1016/j.chemgeo.2019.119274. Describes gypsum, bassanite and anhydrite as distinct crystalline phases and identifies bassanite/hemihydrate as metastable in aqueous/high-humidity conditions. Limits: phase formation pathways and precipitation context, not a substitute for phase-specific solubility constants.

### 3.8. Sodium sulfate: mirabilite and thenardite

**CONFIRMED — the hydrate state is part of the identity.** Mirabilite is `Na₂SO₄·10H₂O`; thenardite is `Na₂SO₄`. Their equilibrium depends on temperature and water activity/humidity. A primary thermodynamic study at 0.1 MPa found the invariant point where mirabilite coexists with thenardite and solution at 305.53 K (about 32.38 °C). The study treats the dehydration reaction `Na₂SO₄·10H₂O(s) = Na₂SO₄(s) + 10H₂O(g)` and establishes the stability boundary over a defined temperature/humidity range. Other dissolved salts can shift the transition.

**Application finding — CONFIRMED.** `chemistry.ts:1317` assigns “глауберова соль (мирабилит)” to the `Na1|SO4` product, while formula generation yields anhydrous `Na₂SO₄`. That is a phase-identity mismatch. The common-name mapping must identify the decahydrate explicitly and preserve anhydrous thenardite as a separate phase. Do not silently use the decahydrate’s solubility curve for the anhydrous phase.

**Source and exact limits**

1. Wang, Y.; Chou, I.-M.; Zheng, M.; Hou, X. *Acquisition and evaluation of thermodynamic data for mirabilite-thenardite equilibria at 0.1 MPa*. **The Journal of Chemical Thermodynamics** 2017, 111, 221–227. DOI: https://doi.org/10.1016/j.jct.2017.03.028. Primary reversal/humidity-buffer measurements; identifies the 305.53 K invariant point and evaluates the dehydration equilibrium. Limits: 0.1 MPa and the temperature/humidity range of the experiment; not a universal transition temperature for arbitrary brines.
2. Rodriguez-Navarro et al. *Chemo-mechanics of salt damage in stone*. **Nature Communications** 2014. https://www.nature.com/articles/ncomms5823. Describes thenardite dissolution and mirabilite crystallization in wet/dry cycles. Limits: porous-material damage context, not a general quantitative solubility dataset.

### 3.9. Frémy’s salt versus potassium hydrogen difluoride

**CONFIRMED — these names and formulas must not be conflated.**

- Frémy’s salt: potassium nitrosodisulfonate / potassium nitrosyldisulfonate, `K₂NO₇S₂`, CAS `14293-70-0`; ACS reports approximately 30 g/L water solubility at 50 °C and a bright violet aqueous solution.
- Potassium hydrogen difluoride: potassium bifluoride, `KHF₂`, CAS `7789-29-9`; PubChem/CAMEO identify it as an acidic fluoride salt, water-soluble and capable of producing strongly acidic solutions containing some HF.

**Application finding — CONFIRMED.** `chemistry.ts:562` correctly represents the hydrogen difluoride anion `HF₂⁻`, and the formula test correctly generates `KHF₂`. However, `chemistry.ts:1326` calls `KHF₂` “бифторид калия (соль Фреми)”. Remove the Frémy alias; Frémy’s salt is a separate compound and cannot be represented by the `K⁺ × HF₂⁻` pair.

**Sources and exact limits**

1. *Frémy’s salt*, American Chemical Society, Molecule of the Week, https://www.acs.org/molecule-of-the-week/archive/f/fremys-salt.html. Gives CAS 14293-70-0, formula `K₂NO₇S₂`, identity as potassium nitrosodisulfonate and water solubility around 30 g/L at 50 °C. Limits: this is a concise chemical reference; the reported solubility is specifically at 50 °C.
2. *Potassium bifluoride*, PubChem CID 11829350, U.S. National Library of Medicine, https://pubchem.ncbi.nlm.nih.gov/compound/Potassium-bifluoride. Gives formula `KHF₂`, CAS 7789-29-9 and records its water solubility/acidic aqueous behavior from CAMEO Chemicals. Limits: the accessible record provides no single numerical equilibrium solubility value in the inspected extract.
3. *Potassium Nitrosodisulfonate*, Organic Reactions, Wiley, DOI: https://doi.org/10.1002/047084289X.rp243. Identifies potassium nitrosodisulfonate as Frémy’s salt and gives formula `K₂NO₇S₂`. Limits: reagent reference rather than a full aqueous solubility study.

## 4. Model-safety and data-integrity implications

These are domain-model conclusions, not code changes:

1. **Do not equate oxidation state with a free ion.** `Fe(VI)` is an oxidation-state description; the aqueous species is ferrate/oxoacid speciation. Similar caution applies to metalloids and high oxidation states. A numeric `charge` field is not sufficient to prove that a monatomic ion exists in the selected phase.
2. **Separate solid-state formal ions from aqueous species.** `P³⁻`, `C₂²⁻` and formal `C⁴⁻` are useful descriptions inside particular solid compounds. They are not stable free ions in water. Store the parent solid and the reaction/hydrolysis products separately.
3. **Do not call neutral molecules salts.** `PH₃`, `CH₄`, `C₂H₂`, `Si(OH)₄` and `B(OH)₃` are neutral molecules. Their appearance as products of an acid/anion formula-generation operation does not turn them into ionic salts.
4. **Represent hydrates as explicit phases.** Formula, hydrate number, phase name, temperature, pressure and solution composition can change the relevant solubility. A common name alone must not silently override the formula’s hydration state.
5. **Represent reactions separately from solubility.** A salt can dissolve and then undergo hydrolysis, redox decomposition, gas evolution or precipitation. A single `P/M/N/R` label cannot express all of these dimensions. In particular, ferrate solubility must be separated from Fe(VI) persistence, and metal phosphide/carbide reactions must not be presented as ordinary solubility.
6. **Require source and condition data for every numeric value.** A normalized 0–1 score is not a substitute for measured solubility. Store units, temperature, solvent, pressure, ionic strength/concentration, phase/hydrate and source. If the conditions are missing or conflict, label the value `UNKNOWN` rather than extrapolating.
7. **Keep the default table’s domain explicit.** If the product remains an aqueous solubility table, its default catalogue should contain species that are meaningful under stated aqueous conditions. Specialized superacid, non-aqueous silylium/boronium chemistry, refractory interstitial carbides and covalent network solids should be represented in a separate specialist reference layer if needed.
8. **Do not let passing tests certify chemistry.** Existing tests assert the present formula and catalogue behavior, including the `Fe6` cation and `PH₃` formula mapping. Those tests are software regression evidence only. They do not validate the chemical assumptions they encode.

## 5. Directly observed baseline application issues

The table below is intentionally frozen to the baseline commit listed in the header. Its file line numbers refer to that snapshot and may not match the current working tree. Remediation is summarized in the post-review section; the table is retained for traceability rather than as an outstanding-defects list.

| Location | Observed state | Evidence-based disposition |
|---|---|---|
| `src/app/chemistry.ts:522`; `chemistry.spec.ts:521–524` | `Fe6` is a monatomic cation with charge +6 and is explicitly asserted in tests. | **CONTRADICTED** by the aqueous ferrate chemistry and by the code’s own explanation at `chemistry.ts:2604`. Remove from the aqueous cation concept; retain Fe(VI) through ferrate oxo-speciation. |
| `src/app/chemistry.ts:585`; `chemistry.spec.ts:470–472, 554–558` | `P3` is a formal phosphide anion but its label conflates it with phosphine; `H1 + P3` yields `PH₃`. | **CONTRADICTED** as a salt model. Preserve phosphide solid chemistry separately from neutral `PH₃` and acid-dependent `PH₄⁺`. |
| `src/app/chemistry.ts:584`; `chemistry.spec.ts:470–496` | `C2_carbide` is acetylide and calcium carbide hydrolysis yields acetylene. | **CONFIRMED** for this narrow case. Explicitly prevent this entry from representing Al₄C₃, SiC, TiC or WC. |
| `src/app/chemistry.ts:1326` | `KHF₂` trivial name includes “соль Фреми”. | **CONTRADICTED**. Replace the incorrect synonym; Frémy’s salt has formula `K₂NO₇S₂`. |
| `src/app/chemistry.ts:1317` | Anhydrous `Na₂SO₄` product is labelled mirabilite/Glauber’s salt. | **CONTRADICTED** unless the decahydrate is explicitly represented. `Na₂SO₄` is thenardite; mirabilite is `Na₂SO₄·10H₂O`. |
| `src/app/chemistry.ts:1337` | `CaSO₄` product is labelled “гипс (алебастр)”. | **CONTRADICTED / ambiguous**. `CaSO₄` is anhydrite formula; gypsum is dihydrate; plaster of Paris is hemihydrate. Exact phase must be explicit. |
| `src/app/chemistry.ts:593` and ferrate entries | `FeO₄²⁻` is present as a polyatomic anion; potassium ferrate is represented as soluble. | **CONFIRMED with conditions** as a ferrate(VI) salt model. Add solution-stability and pH/redox qualifications; do not infer persistent dissolved Fe(VI) from a soluble-solid label. |

## 6. Unresolved questions and explicit unknowns

- **UNKNOWN:** A validated `PH₄⁺` pKa/speciation model and the fraction present over defined aqueous pH/ionic-strength ranges were not established from the sources inspected. The existence of the cation under acidic conditions is supported; a quantitative threshold is not.
- **UNKNOWN:** A comprehensive catalogue of all aqueous B-centred cationic complexes is outside the available sources. The reviewed 2025 examples prove that specific ligand-supported boronium ions can be water-stable, not that any generic B cation can be added.
- **UNKNOWN:** No aqueous solubility or hydrolysis constants for generic `R₃Si⁺` silylium ions were established; their specialist non-aqueous existence must not be extrapolated to water.
- **UNKNOWN:** A phase-complete quantitative solubility model for all gypsum/anhydrite/bassanite conditions is not established by this review. The NEA review gives a robust 298.15 K gypsum value and detailed phase conditions but explicitly notes modelling/data limitations.
- **UNKNOWN:** A single numerical solubility for `KHF₂` under the project’s intended reference temperature was not confirmed from the inspected PubChem extract. Do not copy a number without a source and specified temperature.
- **UNKNOWN:** Ordinary-water reaction rates for every TiC/WC composition and surface condition were not established. The sources support their interstitial/metal-like solid classification; do not invent a universal hydrolysis equation.
- **UNKNOWN:** The application’s exact intended reference temperature, pressure, ionic strength and rule for distinguishing dissolution from reaction/decomposition are not specified in the reviewed project documents. Those are required before numerical solubility comparisons can be considered chemically reproducible.

## 7. Recommended correction order for the integrating agent

1. Correct the unequivocal identity errors first: remove the Frémy alias from `KHF₂`; distinguish `Na₂SO₄`/thenardite from mirabilite decahydrate; distinguish gypsum, anhydrite and hemihydrate.
2. Correct the conceptual ion catalogue: do not expose `Fe⁶⁺` as a monatomic aqueous cation; separate formal phosphide solid-state chemistry from neutral phosphine and acidic phosphonium; retain `C₂²⁻` specifically as acetylide and prevent it from standing in for all carbides.
3. Add `PH₄⁺` only if the product can represent conditional aqueous speciation and source metadata. If the table cannot encode acid medium/speciation, keep it in explanatory chemistry rather than silently adding a universal cation row.
4. Add no generic `B³⁺` or `Si⁴⁺` aqueous cations. If specialist complex ions are later supported, require exact ligands/formula, charge, counterion, phase, medium and stability evidence.
5. Add a phase/reaction data model capable of distinguishing solid identity, hydrate state, dissolution products, aqueous speciation, hydrolysis/redox reaction, and solution persistence. Existing binary solubility status alone cannot faithfully express all these properties.
6. Update tests only after the chemical model is corrected; tests should assert species identity and conditions as well as formula rendering. A passing build is not chemical validation.

---

## 8. Post-review integration status (2026-12-03)

This section was added after the read-only review and records static changes in the dirty working tree. It is not a claim that the changes have passed the test suite or a complete chemistry audit.

| Area | Static working-tree change | Current validation state |
|---|---|---|
| `P³⁻`, `PH₃`, `PH₄⁺` | Separate solid-state phosphide, neutral phosphine and condition-dependent phosphonium; PH₄Cl/PH₄I remain the only permitted matrix pairings and are marked as decomposing in water. | Implemented; automated suite passes; PH₄⁺ pKa/speciation remains UNKNOWN. |
| Carbides | Distinguish acetylide `C₂²⁻`, methanide model for Al₄C₃, covalent/network SiC/B₄C and interstitial TiC/WC; disallow pairs outside each species whitelist. | Implemented; automated suite passes; detailed materials evidence and all pair combinations are not fully audited. |
| B/Si and formal oxidation states | Remove simple B³⁺/Si⁴⁺, As³⁺/Sb³⁺ and bare Fe⁶⁺ from selectable aqueous cations; expose defined ligand complexes and formal oxidation states through separate reference records. | Implemented in source/tests; no generic species are inferred from the reference records. |
| Fe(VI) | Retain ferrate `FeO₄²⁻`; remove monatomic Fe⁶⁺ from the matrix and keep Fe(VI) as a formal oxidation-state/speciation reference. | Implemented in source/tests; ferrate redox and pH-dependent persistence are not a full kinetic model. |
| Hydrate/solid names | Correct matrix labels to anhydrous thenardite and anhydrite; add separate mirabilite, bassanite and gypsum records with hydrate formulas and water counts; remove the Frémy alias from KHF₂. | Implemented in source/tests; phase boundaries and complete phase-specific solubility curves remain UNKNOWN. |
| Quantitative values | Remove synthetic hash/fallback estimates; retain only source-backed measurements with explicit units, temperature, phase and source metadata; missing values use the explicit no-data state. UI thresholds no longer rewrite qualitative P/M/N status. | The KIO₄ entry was independently checked against Hill (1928), Table II, p. 2682: 0.510 mass% of saturated aqueous solution at 25 °C. The Ba(IO₃)₂ entry was checked against CRC Table 8-113 and IUPAC Solubility Data Series vol. 14, Table 3: 0.702 mmol dm⁻³ at 293.2 K, equilibrium solid phase Ba(IO₃)₂·H₂O. This does not constitute a complete audit of every quantitative value or every pair in the application. |

Ba(IO₃)₂ source pages: [CRC Table 8-113](https://diverdi.colostate.edu/all_courses/CRC%20reference%20data/solubility%20of%20inorganic%20compounds.pdf#page=2) and [IUPAC-NIST Solubility Data Series vol. 14, “Barium iodate”](https://srdata.nist.gov/solubility/IUPAC/SDS-14/SDS-14.pdf#page=266). The IUPAC critical evaluation lists the 293.2 K recommended value and identifies the monohydrate as the equilibrium solid phase.
| Formula validation and references | Validate periodic-table element symbols and formula syntax; correct the Appelman perbromate title, Jiang–Lloyd ferrate reference, Al₄C₃ hydrolysis citation, and split carbide/phosphide references by scope. | Implemented; automated suite passes; all bibliography links have not been independently resolved. |
| Share-code persistence | Preserve baseline V2 bit positions in `PERSISTED_*` catalogs; use the historical V1 prefixes; add a golden V2 key for Fe6 bit 56. | Implemented; share-code tests pass. |
| User-visible reference list | Add search across separate fields, including Unicode superscripts; distinct read-only cards and descriptive source links; screen-reader result count. | Implemented; automated suite passes; no browser, keyboard-only or screen-reader run yet. |

Additional static consistency repair: removed dead `P3` supplementary status entries for cations excluded by the `P3.allowedCationIds` whitelist. `Ga3|P3` and `In3|P3` remain valid formula/catalogue identities, but their synthesis references do not establish aqueous solubility; their matrix statuses are `U`. Solid-state structural records for GaP, InP, GaN, the silver acetylide-containing crystal and Cu₂C₂ are kept in the separate solid catalogue. Ag₂C₂/Cu₂C₂ structural references are not used to assign `N`.

**Remaining UNKNOWN / NOT VERIFIED:** quantitative PH₄⁺ speciation; phase-complete calcium/sodium sulfate thermodynamics; exhaustive independent verification of supplementary chemistry entries outside the official FIPI 20 × 25 matrix; full browser/accessibility verification; production-build and CI equivalence. The Hill KIO₄ 0.510 mass% entry is separately transcribed and checked against Table II as recorded below; that single check does not validate all quantitative chemistry. The official FIPI 500-cell qualitative matrix is separately verified against the 2027 demonstration PDF in Section 10. Passing software tests will not by itself certify chemistry outside that exact matrix.

## 9. Solid-state anion status correction (2026-12-12)

The resolver treats anions explicitly marked `solid-state-ion` as formal units in solids. A status is returned only when an exact exception or exact supplementary pair exists; the general cation/anion fallback does not assign an aqueous `P/M/N/R` label to an unverified solid-state pair. At the time this note was written, the FIPI matrix still reflected the prior project copy; the official 2027 archive verification and full matrix replacement are recorded in Section 10 below. The frozen `PERSISTED_CATION_IDS` and `PERSISTED_ANION_IDS` positional arrays are unchanged.

- `H1|N3` is `R` with product `NH₃`, representing the reaction of acid with formal nitride to form ammonia. The product is not an aqueous nitride salt.
- The supplementary oxide (`O²⁻`) blanket entries were removed. Hydrogen/oxide retains the explicit water exception; unverified oxide pairs return `U`.
- Nitride `R` entries are retained only for the named solid phases Li₃N, Na₃N, Mg₃N₂, Ca₃N₂ and AlN, with hydrolysis to NH₃ represented as a reaction. Other unverified nitride pairs return `U`.
- Hydride reaction entries are retained only for named LiH, NaH, KH, CaH₂, BaH₂ and AlH₃ phases. Unlisted pairs return `U`; H⁺/H⁻ retains its explicit H₂ reaction exception.
- Acetylide reaction status is retained for CaC₂, with the separate `H1|C2_carbide` protonation exception producing C₂H₂. Ag₂C₂/Cu₂C₂ structural evidence is recorded separately and gives no aqueous solubility status; unsupported alkali-metal acetylide pairings are excluded from formula generation, and other unverified pairs return `U`.
- Phosphide hydrolysis entries are limited to named Li₃P, Na₃P, K₃P, Ba₃P₂, Ca₃P₂, Mg₃P₂, AlP and Zn₃P₂ solid phases. GaP and InP remain solid semiconductor records with `U` aqueous status.
- The previous broad peroxide and borate classifications were removed. H₂O₂ retains its specific sourced aqueous entry; unverified peroxide pairs return `U`. `BO₃³⁻` is labelled as an educational formal solid-state convention; ordinary aqueous boron chemistry is represented by B(OH)₃, B(OH)₄⁻ and condition-dependent polyborates, so all unverified `BO₃` pairs return `U`.

The 2014 *Dalton Transactions* borate speciation paper supports the aqueous distinction and pH/concentration dependence, not a universal free `BO₃³⁻` ion: https://pubs.rsc.org/en/content/articlehtml/2014/dt/c4dt00843j.

The KIO₄ numerical record was subsequently checked against the primary Hill paper, *Ternary Systems. VII. The Periodates of the Alkali Metals* (Arthur E. Hill, *Journal of the American Chemical Society* 50(10), 2678–2692, 1928; DOI `10.1021/ja01397a013`). Table II, p. 2682, “Solubility of KIO₄ in water”, lists `0.510` mass% for the 25 °C pure-water row. This is equivalent to `0.510 g KIO₄ per 100 g saturated solution`, matching the application's stored unit and value. The solid phase in the entry is crystalline KIO₄. This is a verification of that one transcription, not a full reconstruction of the paper's ternary-system curves or a global quantitative audit.

Validation for this correction: `npm run test -- --watch=false` — 4 test files, 87 tests passed (exit 0); `npm run lint` — all files pass (exit 0); `git diff --check` — exit 0.

**Review boundary:** This is a source-backed chemistry review of the named questions and the directly related existing catalogue entries, followed by a static integration note. It is not a complete audit of every solubility datum in the application, and it does not certify the full table’s numerical values.

## 10. Official FIPI 2027 matrix verification and replacement (2026-12-12)

The previous project matrix has been replaced cell-for-cell using the official current FIPI archive downloaded from `https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/hi_11_2027.zip`. The archive returned HTTP 200 and `Last-Modified: 2026-12-10`; its locally verified SHA-256 is `654ab244dbd5476955187d00d0cffc3ef4786e21ffc156282ae06050cbb0b2f0`. It contains the official FIPI PDF `ХИ-11 ЕГЭ 2027 ДЕМО.pdf` (17 pages). The 25 × 20 solubility table is printed on PDF page 3. The extracted official table text is `/tmp/fipi2027/official-table.txt` in the workspace.

The mapping used in `FIPI_MATRIX_ROWS` is exactly: `Р`/`P` → `P`; `М`/`M` → `M`; `Н`/`H` → `N`; printed dash `–` → `R`; the one blank cell at H⁺ × OH⁻ → `W`. The official definitions are `P` > 1 g per 100 g H₂O, `M` from 0.1 g through 1 g per 100 g H₂O, `N` < 0.1 g per 100 g water, and dash means “не может быть выделено из водного раствора или не существует”. Accordingly `STATUS_META.R` no longer labels every `R` case as decomposition; its label and description express the official non-isolable/non-existent meaning.

`FIPI_MATRIX_ROWS` now contains all 25 official row strings in the existing row order and all 20 official cation columns in the existing column order. A golden regression test iterates all 500 cells through `resolveSolubility`, asserts each exact expected status and verifies that every result reports `Официальная таблица ФИПИ` as its source. It also asserts the sole `W` cell. This ensures that local exceptions cannot override a cell in the official grid.

The resolver now checks the official FIPI grid before out-of-grid `SOLUBILITY_EXCEPTIONS`. Eight explicit exception entries previously intersected the official grid: H1|OH1, Ag1|OH1, Hg2|OH1, Fe3|CO3, Fe3|S2, Al3|S2, Cr3|S2 and Sn2|NO3. All eight duplicate entries were removed from the exception table so there is one authoritative resolution path for each official cell. Seven had the same status as the official cell; `Sn2|NO3` was the conflict: the local exception returned `R`, while the official table says `P`. It now resolves to `P` from FIPI. The FIPI-first ordering also guards every one of the 500 cells, as asserted by the golden test.

Comparison against the prior matrix found 130 differing cells: 110 prior `U` cells now have the official printed status, and 20 previously populated cells had a different status. Exact prior → official changes follow (the cation and anion IDs are the stable matrix IDs):

```text
Cr3|I1 U→P; Fe3|I1 U→R; Cu2|I1 U→R
Al3|HS1 U→R; Cr3|HS1 U→R; Fe2|HS1 U→R; Fe3|HS1 U→R; Mn2|HS1 U→R; Zn2|HS1 U→R; Ag1|HS1 U→R; Hg2|HS1 U→R; Pb2|HS1 U→R; Sn2|HS1 U→R; Cu2|HS1 U→R
Al3|SO3 U→R; Fe3|SO3 U→R; Mn2|SO3 U→N; Sn2|SO3 U→R; Cu2|SO3 U→R
Li1|HSO3 U→P; Al3|HSO3 U→R; Cr3|HSO3 U→R; Fe2|HSO3 U→R; Fe3|HSO3 U→R; Mn2|HSO3 U→R; Zn2|HSO3 U→R; Ag1|HSO3 U→R; Hg2|HSO3 U→R; Pb2|HSO3 U→R; Sn2|HSO3 U→R; Cu2|HSO3 U→R
Hg2|SO4 R→P
Ba2|HSO4 U→R; Ca2|HSO4 U→R; Mg2|HSO4 U→R; Al3|HSO4 U→R; Cr3|HSO4 U→R; Fe2|HSO4 U→R; Fe3|HSO4 U→R; Mn2|HSO4 U→R; Zn2|HSO4 U→R; Ag1|HSO4 U→R; Hg2|HSO4 U→R; Pb2|HSO4 N→R; Sn2|HSO4 U→R; Cu2|HSO4 U→R
Cu2|NO3 R→P
Al3|NO2 U→R; Cr3|NO2 U→R; Fe2|NO2 U→P; Fe3|NO2 U→R; Mn2|NO2 U→P; Zn2|NO2 U→P; Hg2|NO2 U→P; Pb2|NO2 U→P; Sn2|NO2 U→R; Cu2|NO2 U→R
Li1|HPO4 U→P; Al3|HPO4 U→N; Cr3|HPO4 U→N; Fe3|HPO4 U→N; Zn2|HPO4 U→N; Ag1|HPO4 U→N; Hg2|HPO4 U→N; Pb2|HPO4 M→N; Cu2|HPO4 U→N
Al3|H2PO4 U→P; Cr3|H2PO4 U→P; Fe3|H2PO4 U→P; Hg2|H2PO4 U→R; Pb2|H2PO4 R→P; Sn2|H2PO4 U→P; Cu2|H2PO4 U→P
Cr3|CO3 U→R; Sn2|CO3 U→R; Cu2|CO3 N→R
Ba2|HCO3 P→R; Mg2|HCO3 P→R; Sr2|HCO3 P→R; Al3|HCO3 U→R; Cr3|HCO3 U→R; Fe2|HCO3 P→R; Fe3|HCO3 U→R; Mn2|HCO3 U→R; Zn2|HCO3 U→R; Ag1|HCO3 U→R; Hg2|HCO3 U→R; Pb2|HCO3 P→R; Sn2|HCO3 U→R; Cu2|HCO3 U→R
Cr3|CH3COO P→R; Hg2|CH3COO P→R
NH4|SiO3 U→R; Al3|SiO3 U→R; Cr3|SiO3 U→R; Fe3|SiO3 U→R; Ag1|SiO3 U→N; Hg2|SiO3 U→R; Sn2|SiO3 U→R; Cu2|SiO3 U→N
Cr3|MnO4 U→R; Fe2|MnO4 U→R; Fe3|MnO4 U→R; Mn2|MnO4 U→R; Ag1|MnO4 U→M; Hg2|MnO4 U→R; Pb2|MnO4 U→R; Sn2|MnO4 U→R; Cu2|MnO4 U→P
Ba2|Cr2O7 M→R; Ca2|Cr2O7 P→R; Mg2|Cr2O7 U→R; Sr2|Cr2O7 N→R; Al3|Cr2O7 U→R; Cr3|Cr2O7 U→R; Fe2|Cr2O7 U→R; Mn2|Cr2O7 U→R; Zn2|Cr2O7 U→P; Pb2|Cr2O7 M→R; Sn2|Cr2O7 U→R
Al3|CrO4 U→N; Cr3|CrO4 U→R; Fe2|CrO4 U→R; Fe3|CrO4 N→P; Sn2|CrO4 N→R
Fe2|ClO3 P→R; Fe3|ClO3 U→P; Mn2|ClO3 U→P; Sn2|ClO3 U→R
Sn2|ClO4 U→P
```

The 110 former `U` cells above are now official printed statuses, not missing local chemistry estimates. No local `U` placeholders remain in the official 20 × 25 grid. Baseline commit `713c16be299e19252384b5b822a330fe0e15ce90` predates the `PERSISTED_*` declarations, so those declarations cannot be compared directly to baseline arrays. At the time of this FIPI matrix check, the 58-entry cation and 69-entry anion persistence arrays were compared against the baseline `CATIONS` and `ANIONS` ID sequences: all 57 and 68 baseline IDs were exact ordered prefixes, with `PH4` and `C4_methanide` appended respectively. Section 11 records a later append-only `IO2` addition (70 anion IDs total); existing positions remain unchanged. The persistence arrays are independent of FIPI matrix ordering.

The matrix replacement verifies the qualitative FIPI reference table only. It does not audit or certify other chemistry outside the official 500-cell grid. The separate KIO₄ Table II transcription is checked against the primary source in Section 9 above.

Validation for this replacement: `npm run test -- --watch=false` — 4 test files, 88 tests passed (exit 0); `npm run lint` — all files pass (exit 0); `npm run build` — Angular browser/server build and standalone HTML generation completed (exit 0; existing initial-bundle budget warning: 817.77 kB against 800 kB); `git diff --check` — exit 0. Both frozen persistence arrays were compared against their initial working-tree values: 58 cation IDs and 69 anion IDs match in order.

## 11. Focused halogen oxoanion catalogue review and iodite addition (2026-12-12)

The existing anion catalog was inspected at runtime (69 entries before this addition), including formula generation, acid-name mapping, picker search source arrays, persistence positions, and resolver precedence. The supported halogen entries were:

| Family | Existing catalog entries | Result |
|---|---|---|
| Fluorine | `F1` fluoride; `HF2` hydrogendifluoride | No fluorate-series oxoanion. Fluorine has oxidation state −1 in its compounds and does not form ordinary positive-oxidation-state oxoanions. |
| Chlorine | `ClO1`, `ClO2`, `ClO3`, `ClO4` | Hypochlorite, chlorite, chlorate, perchlorate — all four usual oxidation-state levels are represented. |
| Bromine | `BrO1`, `BrO2`, `BrO3`, `BrO4` | Hypobromite, bromite, bromate, perbromate — all four usual oxidation-state levels are represented. |
| Iodine | Before this change: `IO1`, `IO3`, `IO4`, `IO6` | Hypoiodite, iodate, metaperiodate and orthoperiodate were already present. The distinct `IO2−` iodite / `HIO2` iodous-acid species was the identified gap; it is added below. |

The absence of a fluorate entry is intentional, not an accidental missing matrix row: the EPA MARLAP manual's oxidation-state discussion says that halogens other than fluorine form oxygen compounds in positive oxidation states; OpenStax likewise states that fluorine does not form compounds with a positive fluorine oxidation state. This does not exclude complex fluoride anions such as fluorosilicate or tetrafluoroborate; those are a separate complex-anion catalogue scope, not fluorate oxoanions. References: https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P100GTO7.TXT and https://openstax.org/books/chemistry-atoms-first-2e/pages/18-4-structure-and-general-properties-of-the-nonmetals.

The missing iodine entry was added as `IO2` (`IO2−`, charge −1, name `Иодит`, `aqueous-ion`, `condition-dependent`). `buildSystematicName(H1, IO2)` produces `HIO2` / `иодистая кислота`; the acid-residue display name is `иодит`. Pepper et al. (2024), *Iodine behaviour in spent nuclear fuel dissolution*, Progress in Nuclear Energy 169, 105062, Table 1, lists `IO2−` iodite and `HIO2/HOIO` iodous acid among commonly found aqueous inorganic iodine species. Luther (2023), *Review on the physical chemistry of iodine transformations in the oceans*, Frontiers in Marine Science 10, 1085618, explicitly represents `IO3− ⇌ IO2− (HOIO)` and gives `pKa(HOIO) = 4.49`; this supports treating the acid/base speciation as pH-dependent. PubChem independently identifies `IO2−` as iodite and the conjugate base of iodous acid (CID 5460637; ChEBI:29230), and `HIO2` as iodous acid (CID 166623; ChEBI:29229): https://doi.org/10.1016/j.pnucene.2024.105062, https://doi.org/10.3389/fmars.2023.1085618, https://pubchem.ncbi.nlm.nih.gov/compound/Iodite, https://pubchem.ncbi.nlm.nih.gov/compound/166623.

**This is species-identity evidence only.** It does not establish a qualitative or quantitative solubility class for metal iodites, nor stability of an isolated solid phase. Accordingly `resolveSolubility()` explicitly returns `U` for every `IO2` pairing, including `HIO2`; it supplies a species-specific explanation and reference, keeps `normalizedSolubility` null, and uses the existing non-numeric text `нет подтверждённых количественных данных` for `concreteSolubility`. Formula generation may display a formal neutral formula (for example `NaIO2`), but that is not an assertion that the salt has been experimentally verified or has a known solubility. No `P/M/N/R` status, numeric measurement, precipitate, or trivial name was invented.

`IO2` was appended to the end of `PERSISTED_ANION_IDS`; no existing ID position, FIPI column, V1 bit, or Share Code V1/V2 layout was changed. The new ID occupied an available position inside the 72-bit V2 anion field. It is not part of the 25-column official FIPI matrix or default FIPI selection; it is available through the extended anion catalog/picker. Regression tests cover `HIO2` and `NaIO2` formula display, source metadata, `U` status and null numeric values, the append-only persistence tail, exclusion from FIPI defaults, and V2 key round-trip.

**Scope limitation:** this is a targeted review of fluorine, chlorine, bromine and iodine oxoanion families, not a complete audit of all acid residues. Other potentially useful anion families (for example arsenite/arsenate, selenite/selenate, tellurite/tellurate, vanadate, molybdate, tungstate, borate/polyborate and additional organic anions) remain outside this change and require separate evidence and phase/speciation review before inclusion.

## 12. Wider anion-family coverage benchmark (2026-12-12)

As a coverage benchmark, the existing catalog was compared by family name/formula against the table of contents in *Handbook of Anion* (the available publisher preview lists the book's principal anion families). This is a **coverage screen only**: the table of contents does not establish aqueous speciation, salt existence, phase identity or solubility.

| Family in the handbook contents | Current project coverage | Review result |
|---|---|---|
| Acetate, formate | `CH3COO`, `HCOO` | Present |
| Arsenate / arsenite | None | Missing; do not model free `AsO₄³⁻` / `AsO₃³⁻` as simple universal aqueous ions without speciation and protonation context |
| Borate | `BO3` formal entry | Present only as a formal solid-state reference; aqueous borate speciation remains a separate unresolved model |
| Carbonate / bicarbonate | `CO3`, `HCO3` | Present |
| Chromate / dichromate | `CrO4`, `Cr2O7` | Present; hydrogen chromate forms are not separately catalogued |
| Citrate | None | Missing (polyprotic organic anion family) |
| Cyanate | `NCO` | Added below as a condition-dependent aqueous anion; distinct from cyanide `CN1` and thiocyanate `SCN1` |
| Cyanide | `CN1` | Present |
| Fluorosilicate | None | Missing (complex fluoride-containing anion; not a fluorate oxoanion) |
| Hexacyanoferrate(II)/(III) | None | Missing (coordination-complex anions, not simple monatomic/oxoacid residues) |
| Hyponitrite | None | Missing |
| Molybdate | None | Missing (polyoxoanion family; protonated/polymeric forms matter) |
| Nitrate / nitrite | `NO3`, `NO2` | Present |
| Oxalate | `C2O4`, `HC2O4` | Oxalate was present; hydrogen oxalate is added below as the monoanion intermediate of diprotic oxalic acid |
| Permanganate | `MnO4` | Present; manganate `MnO4²⁻` is not present |
| Perrhenate / pertechnetate / perruthenate | None | Missing (high-valent transition-metal oxoanions) |
| Selenate / selenite | None | Missing; current `Se2` is selenide, not selenate/selenite |
| Selenocyanate | None | Missing (distinct from thiocyanate) |
| Silicate | `SiO3` formal entry | Present, but current single formula does not represent the full aqueous silicate speciation/polymerization family |
| Tartrate | None | Missing (polyprotic organic anion family) |
| Tellurate / tellurite | None | Missing; current `Te2` is telluride, not tellurate/tellurite |
| Tetrafluoroborate | None | Missing (complex anion; not a fluorate oxoanion) |
| Tetraphenylborate | None | Missing (large organoborate anion) |
| Thiocyanate | `SCN1` | Present |
| Tungstate | None | Missing (polyoxoanion family) |
| Vanadate | None | Missing (multiple pH-/concentration-dependent protonated and polymeric forms) |

The preview's contents list is a convenient broad discovery index, not a chemical authority for every aqueous species or solubility claim: https://api.pageplace.de/preview/DT0400.9781483192550_A23862068/preview-9781483192550_A23862068.pdf#page=10. The next catalogue expansion should be split into bounded family audits. For every candidate, first decide whether the entry represents a free aqueous species, a formal acid residue, a coordination complex, or a solid-state/polymeric phase; then record oxidation state, charge, protonation/polymerization context and source. Only after that should it become selectable or participate in formula generation. Exact salt-solubility statuses require pair-specific evidence; no blanket `P/M/N/R` defaults should be inferred from charge or the neighbouring periodic-table family.

## 13. PH₄⁺ and Cu(I) availability in the matrix UI (2026-12-12)

The apparent “empty row” behavior is partly a preset/selection issue, not absence from the underlying cation catalog:

- `Cu1` (copper(I)) exists in `CATIONS` and is in `OXIDATION_PRESET_CATION_IDS`, but it is not in `FIPI_CATION_IDS`. `createDefaultConfig()` starts from the official FIPI cation set, which contains `Cu2` (copper(II)), not `Cu1`. Therefore Cu(I) is not shown in the default 20-row FIPI matrix; it must be added from the oxidation-state preset or cation picker.
- `PH4` exists as a distinct, condition-dependent aqueous phosphonium species, but is not in the FIPI/default grid. Its explicit applicability whitelist currently allows only `Cl1` and `I1`. Those two exact salt pairs have `R` outcomes because the respective solid phosphonium salts decompose in water. All other anion pairings return `U` through whitelist rejection; the code does not model a general pH-dependent PH₄⁺ speciation equilibrium.
- After the append-only additions `IO2`, `HC2O4` and `NCO`, the catalog has 72 anions and consumes all 72 V2 anion bits. The Cu(I) resolver now preserves only eight exact pair records: `Cu1|OH1=R`, `Cu1|Cl1=N`, `Cu1|Br1=N`, `Cu1|I1=N`, `Cu1|S2=N`, `Cu1|CN1=N`, `Cu1|SCN1=N`, and `Cu1|NO3=R`. Its resulting software distribution is therefore `Cu1`: 2 `R`, 6 `N`, 64 `U`; these counts describe resolver outputs, not an independent chemistry validation. All other Cu(I) pairs return `U` because pair-specific phase/solubility evidence is not recorded; no numerical solubility is assigned (`normalizedSolubility` is null, and the concrete field is either null or the standard no-data text). Broad fallback heuristics are not treated as evidence. `PH4` remains 68 `U`, 2 `R`.

  This is a conservative resolver guard, not a claim that every unrecorded Cu(I) compound is impossible or insoluble. It is placed after FIPI, exact exceptions and supplementary exact-pair records, so existing exact entries keep their statuses. No generic Cu(I) `speciesContext` is added: the available evidence is ligand- and condition-dependent and does not justify a universal aqueous Cu(I) species model.

UI behavior: Cu(I) remains an optional oxidation-state preset, not part of the default FIPI grid. PH₄⁺ is excluded from the normal cation picker and remains available as a searchable reference card; a legacy saved selection of PH₄⁺ is retained with a `role=status` notice rather than presented as a normal matrix row. For `U` cells whose formula is invalid or absent, the tooltip shows the applicability reason/status description without an empty formula fragment.

## 14. Cu(I) nitrate: exception to the blanket nitrate rule (2026-12-12)

The generic nitrate branch returned `P` for every ordinary built-in cation except `Sn2`, which was an overbroad rule for Cu(I). The exact pair `Cu1|NO3` therefore incorrectly inherited `P` even though the simple unligated CuNO₃ phase is reported as unstable.

Fabris, Zambrini, Rosso and De Lucchi (2004), *Comparative Cyclotrimerisation of Enantiopure vic-Bromo(trimethylstannyl)bicycloalkenes Derived from (+)-Camphor, (+)-Fenchocamphorone and (−)-Epicamphor: Effect of the Bridgehead Methyl Group on the syn/anti Product Ratios*, *European Journal of Organic Chemistry*, 2004, 3313–3322, p. 3316, explicitly state that copper(I) nitrate becomes unstable without strong ligands such as phosphanes or arsanes. This is direct support for the narrow simple Cu(I)-nitrate limitation; it is not a general solubility measurement. Filinchuk and Mys’kiv (2000), *Copper(I) Nitrate π-Complexation: Synthesis and Crystal Structure*, *Polish Journal of Chemistry* 74, 927–933, pp. 927–928, provide a concrete example of ligand-stabilized copper(I)-nitrate complexation. The crystalline example contains allylguanidinium/unsaturated donor ligands; it is not simple unligated CuNO₃.

The resolver now has an exact `Cu1|NO3` exception with status `R`, placed ahead of the generic supplementary nitrate heuristic. Its explanation explicitly limits the result to the simple ion-pair/phase model and states that ligand-stabilized Cu(I)-nitrate complexes are a different scope. The result has no numerical solubility measurement. The pair's stored reference now points directly to Fabris et al. (2004), *European Journal of Organic Chemistry*, 2004, 3313–3322, p. 3316, which states that copper(I) nitrate becomes unstable without strong phosphane/arsane ligands. Filinchuk and Mys’kiv (2000) remains the contrasting crystallographic example of ligand-stabilized Cu(I)-nitrate complexation; its complex is not simple unligated CuNO₃. Regression coverage asserts `CuNO₃` formula display, `R`, the instability/ligand explanation, the source citation, null quantitative fields, and that ordinary `KNO₃` remains `P` while existing `CuCl` remains `N`.

Sources: https://onlinelibrary.wiley.com/doi/pdfdirect/10.1002/ejoc.200400120 (p. 3316); https://filinchuk.com/publ/FilArt18.pdf (pp. 927–928).

**Scope limitation:** this correction does not certify every Cu(I) pair. The runtime matrix still contains numerous non-`U` statuses from older exact and inferred rules; they remain candidates for separate pair-by-pair review. The established point here is narrower: the blanket nitrate rule must not label simple CuNO₃ as readily soluble.

## 15. Hydrogen oxalate and cyanate catalogue additions (2026-12-12)

Two distinct acid-derived anions were still missing from the extended catalog. Both are now available for selection and formula generation, but neither creates new solubility claims.

| ID | Aqueous species and formula | Acid relation | Source-backed context |
|---|---|---|---|
| `HC2O4` | Hydrogen oxalate / hydrogentoxalate, `HC₂O₄⁻` | Conjugate-base intermediate of diprotic oxalic acid; `H⁺ + HC₂O₄⁻` gives `H₂C₂O₄` | PubChem CID 3716971 identifies the monoanion and CID 971 gives oxalic-acid pKa1 1.46, pKa2 4.40 (HSDB/Patty’s source attribution). Relative abundance is pH-dependent. |
| `NCO` | Cyanate / isocyanate anion, formula `CNO⁻` (formula token order `NCO`) | Conjugate base of cyanic acid `HOCN` and isocyanic acid `HNCO` (tautomeric neutral forms) | PubChem CID 105034 identifies the cyanate/isocyanate anion and both conjugate-acid names; ChEBI:29195. |

The catalog marks each as `aqueous-ion` and `condition-dependent`, with the source attached to the species record. Formula generation returns `H₂C₂O₄` / `NaHC₂O₄` for hydrogen oxalate and `HNCO` / `KNCO` for cyanate. `resolveSolubility()` explicitly returns `U` for every pairing of these two entries with all built-in cations; there is no generic nitrate/oxidation-state/family fallback, no precipitate metadata, and no numerical estimate. Their formal neutral formula display is not proof of isolated-solid phase existence or salt solubility. Exact pair data are required before changing a `U` status.

The two IDs were appended after `IO2` in `PERSISTED_ANION_IDS`, using the final two previously free positions in the fixed 72-bit V2 anion field. All preceding positions remain unchanged; V1's frozen first 31 anion IDs and the 38-/29-character key layouts are unchanged. The V2 round-trip regression now encodes both `HC2O4` and `NCO`; V1 golden vectors remain unchanged. The field is now full: any additional anion ID requires a deliberate persistence version/field-width design and cannot be appended to V2 without breaking the schema budget.

Sources: [PubChem Hydrogen oxalate, CID 3716971](https://pubchem.ncbi.nlm.nih.gov/compound/3716971); [PubChem Oxalic acid, CID 971](https://pubchem.ncbi.nlm.nih.gov/compound/971); [PubChem Cyanate/Isocyanate, CID 105034](https://pubchem.ncbi.nlm.nih.gov/compound/CYANATE).

## 16. Familiar-name and appearance references (2026-12-12)

The lazy-loaded **Справочные материалы** area now exposes two additional searchable indexes:

- **Тривиальные и распространённые названия** enumerates the built-in `TRIVIAL_NAMES` mappings together with the actual formula generated by the matrix ion pair. These mappings are aliases and explanatory names, not an assertion that the alias describes the exact same mineral, hydrate, commercial mixture, suspension or aqueous preparation. The text now calls out examples where those differ: copper vitriol is `CuSO₄·5H₂O` while the matrix pair is anhydrous `CuSO₄`; malachite is basic carbonate `Cu₂CO₃(OH)₂`, not the formal matrix formula `CuCO₃`; lime milk and magnesia milk are suspensions; bleaching lime is a technical mixture; and Graham's salt is a variable-chain glassy polyphosphate `(NaPO₃)ₓ`, not a discrete hexamer.
- **Окраска веществ, растворов и осадков** keeps the phase, medium and time/temperature dependence with each record. Its color chips are explicitly illustrative, not measured colorimetry. The aqueous-solution colour is represented separately from a solid's and a precipitate's colour.

### Copper(II) colour distinction

Three different records must not be collapsed into one generic “blue CuSO₄” label:

1. **Aqueous Cu(II) solutions** are blue. A FIPI Chemistry methodological task's model answer explicitly says the solutions are голубого цвета and attributes it to Cu²⁺ cations. This supports the cell-level solution appearance indicator for a soluble CuSO₄ pair.
2. **Crystalline copper vitriol** is `CuSO₄·5H₂O`, whose crystals are bright blue.
3. **Anhydrous `CuSO₄`** is a grey powder in the cited 11th-grade textbook after dehydration. It is not the same solid phase as copper vitriol.

Thus a soluble CuSO₄ matrix cell keeps its `P` solubility background and may display a separate blue solution marker; the appearance index carries the blue pentahydrate crystals and the grey anhydrous powder separately. This avoids overwriting solubility semantics with a compound colour.

### Corrected precipitate colours

- Fresh `Fe(OH)₂` is white, turns green rapidly in air, and later becomes rust-brown. A single green swatch hid the chronology; it is now white by default and the note preserves the sequence.
- `Co(OH)₂` is not unconditionally pink: low-temperature precipitation gives a blue form; precipitation at 55–70 °C can partially oxidize Co(II) and produce the pink form. The reference now states this condition.
- Fresh basic copper carbonate is pale blue and greens over time. Its composition is `Cu₂(OH)₂CO₃`; it is not the simple pair formula `CuCO₃` and must not be called malachite based on that matrix formula alone.
- Water-reactive hydrides, nitrides, carbides and phosphides, as well as hydrolysing/decomposing acids and salts, keep their reaction notes/products but no longer receive a false “precipitate” colour swatch merely because their solid starting material has a colour.

### FIPI provenance limitation

The official FIPI methodological answer above directly supports the blue colour of Cu(II) solutions. It is not a comprehensive official FIPI colour chart for precipitates. The commonly shared colour-coded PDF identifies itself as an educational supplement and explicitly says its colour overlay is not part of the official demo; the application therefore labels general colour aids as supplemental sources rather than attributing them to FIPI.

**Sources**

1. FIPI, *60 заданий по химии*, task ХИ-1-9-05, sample answer, printed page 86: https://doc.fipi.ru/metodicheskaya-kopilka/zadaniya-dlya-5-9-klassov/himiya-60-zadanii.pdf#page=86. Supports blue aqueous Cu(II) solutions and attributes the colour to Cu²⁺.
2. Еремин В. В. и др., *Химия. Углублённый уровень. 11 класс* (2018), section on copper compounds, printed p. 61: https://djvu.online/file/mDsfXHC6nnM40. Supports bright-blue `CuSO₄·5H₂O` crystals and grey anhydrous `CuSO₄` after removal of crystallization water.
3. Еремин В. В. и др., *Химия. Углублённый уровень. 11 класс* (2018), §44, printed p. 207: https://ru.djvu.online/file/mDsfXHC6nnM40#page=207. Supports white → green → rust-brown sequence for `Fe(OH)₂` exposed to air.
4. Фоксфорд, *Строение и свойства соединений меди и серебра*: https://foxford.ru/wiki/himiya/stroenie-i-svoystva-soedineniy-medi-i-serebra. Supports blue `Cu(OH)₂`, blue pentahydrate, pale-blue fresh basic copper carbonate becoming green, and distinction between anhydrous Cu(II) salts and hydrates/solutions.
5. WHO / IARC, *Cobalt and Cobalt Compounds*, Environmental Health Criteria 69: https://www.ncbi.nlm.nih.gov/books/NBK506968/. Supports condition-dependent blue/pink `Co(OH)₂` forms.
6. Supplemental color reference: https://www.vpr-ege.ru/z7/ctr.pdf. Not an official FIPI specification or demonstration table; its own cover/note labels it a study supplement and disclaims official-demo status of the colour marking.

## 17. Independent Alice AI cross-check of the FIPI 2027 matrix (2026-12-23)

The official FIPI 2027 page-3 table image (`demo2027.pdf`, page 3, rendered to PNG) was uploaded as a file attachment to Alice AI and transcribed back into a 25 × 20 text matrix. The transcription was compared cell-for-cell with the PDF-derived matrix used in `FIPI_MATRIX_ROWS`:

- 499 of 499 text-transcribed cells matched the PDF-derived matrix exactly (0 differences).
- The remaining cell (H⁺ × OH⁻) is a vector dash in the PDF and is represented in the product as the blank `W` cell; Alice returned «–» for it.
- No `?` / `U` cells occur in the 2027 matrix; dash `–` means “не может быть выделено из водного раствора или не существует”.
- Value distribution across the 500 cells: Р 265, «–» 115, Н 104, М 16.

`FIPI_2027_MATRIX_PROVENANCE` (exported from `src/app/chemistry.ts`) records the official archive URL, the demo page reference and the Alice cross-check summary. A regression test in `src/app/chemistry.spec.ts` asserts the provenance constant and that all 500 cells still resolve with the `Официальная таблица ФИПИ` source.

## 18. Two FIPI table presets: legacy «ФИПИ» and current «ФИПИ (новая)» (2026-12-23)

The product now exposes two selectable FIPI 20 × 25 presets in the header «Таблицы» block:

- **«ФИПИ (новая)»** — the current official FIPI 2027 matrix (`FIPI_MATRIX_ROWS`), which is the default: the initial state, the default config, a full reset and configuration restore all select this preset.
- **«ФИПИ»** — the previous edition of the printed FIPI table, kept in `LEGACY_FIPI_MATRIX_ROWS` (exported from `src/app/chemistry.ts`) exactly as it existed in the product before the 2027 replacement (baseline commit `713c16b`). It contains the older statuses, including the 110 `U` cells that the 2027 edition later filled in.

Both presets use the same 20 cation and 25 anion columns; they differ only in which printed matrix supplies the cell statuses. `resolveSolubility` accepts an optional `{ legacyFipi: true }` flag used only while the legacy preset is active, so the two matrices are resolved independently without changing the 2027 (default) path or the 500-cell golden test. When the geometry of the selected ions no longer matches the 20 × 25 set (e.g. after adding or removing an ion), the legacy flag no longer applies and cells fall back to the default resolution order.

The «Справочные материалы» block is now a single bordered, rounded container under the table (summary row plus content share one border/background); its inner sections use the theme panel colour and the interface corner-rounding variable, so the reference cards no longer float outside a container. Verified in the standalone build: switching presets changes the 130 cells that differ between the two editions (e.g. Cu²⁺ × HCO₃⁻ is `U` in «ФИПИ» and `R` in «ФИПИ (новая)»).

### 18.1 Legacy matrix fidelity check

`LEGACY_FIPI_MATRIX_ROWS` reproduces the pre-2027 matrix cell-for-cell as it existed in commit `713c16b:src/app/chemistry.ts` (checked by extracting that file's `FIPI_MATRIX_ROWS` and comparing all 25 rows / 500 cells against the constant). Compared with `FIPI_MATRIX_ROWS`, exactly 130 of 500 cells differ: 110 `U` cells became printed statuses and 20 already-printed statuses changed. Switching between the presets in the built standalone page changes exactly those 130 cells.

### 18.2 Legend and exports omit the unknown «?» mark when there are none

The «?» legend entry («нет достоверных сведений») is now rendered only when the current table actually contains at least one `U` cell (`hasUnknownCells`). The default «ФИПИ (новая)» 2027 table has no `U` cells (all 500 cells are printed statuses), so both the normal and contrast legends, as well as the Word, PDF and CSV exports, contain no «?» entry while that table is active. Selecting the legacy «ФИПИ» preset (110 `U` cells) or adding custom ions with unverified pairings brings the entry back automatically, in the UI and in all export formats. Verified in the built standalone page: new table → 0 «?» cells and no «?» legend; legacy → 110 «?» cells and the legend entry present.
