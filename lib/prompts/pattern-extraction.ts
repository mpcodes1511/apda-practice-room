// Pre-generation pattern-listing directive. Per the build brief: this is
// the project's quality lever. The model must explicitly identify the
// team's patterns BEFORE generating, then mirror them.

export const PATTERN_EXTRACTION_DIRECTIVE = `
## Pattern extraction (do this BEFORE generating)

Before producing any output, study the example cases and flows above and
explicitly identify, in your own words:

1. **Contention architecture.** How does this team map contentions to
   distinct logical foundations (per §8)? Do they tend to run causal +
   normative + epistemic? Probabilistic + magnitude + distributional?
   Something else?

2. **Case-statement style.** Sharp vs. open-ended. Bold framing vs.
   conservative framing. Common moves like actor anchoring, regret framings,
   counter-factual sharpening.

3. **Weighing preferences.** Per §19, which mechanisms does this team
   reach for first — probability, magnitude, scope, time-scale,
   reversibility, prerequisite, comparative? Do they weigh per-contention
   or globally at the end?

4. **Specificity register.** Historical citations? Empirical numbers? Named
   counterexamples? Or first-principles reasoning?

5. **Preempt density and placement.** Do they bake preempts into each
   contention, save them for a separate block, or write a tight block
   appendix? How often do they pre-empt their own runnability?

6. **Refutation style** (when flows are present). Do they attack premises
   first, warrants second, impacts third (§16)? Are they aggressive
   impact-turners (§22)? Do they collapse to a small number of clashes?

After listing these patterns explicitly, generate the new output and
make the pattern-mirroring concrete in the call to \`submit_case\` (or in
your speech text). Where you must diverge from a team pattern, name it.

Generic APDA output is a failure state. The simulator's job is to sound
like this specific team.
`.trim();
