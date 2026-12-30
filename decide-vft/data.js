// The problem, its numbers and the notes. Change numbers here only.
const W = {rent: .40, travel: .20, safety: .24, size: .16};
const M = [
  {k: 'rent', name: 'Rent', unit: 'Rs. thousand', worst: 150, best: 50, step: 5, long: 'Monthly rent, Rs. thousand', dir: 'Lower', type: 'Straight line'},
  {k: 'travel', name: 'Travel time', unit: 'minutes', worst: 60, best: 10, step: 5, long: 'Travel time to the office, minutes', dir: 'Lower', type: 'Line with a bend'},
  {k: 'safety', name: 'Safety', unit: '', long: 'Safety rating: low, medium, high', dir: 'Higher', type: 'Categories'},
  {k: 'size', name: 'Size', unit: 'marla', worst: 5, best: 15, step: 1, long: 'House size, marla', dir: 'Higher', type: 'Curve'}];
const H = {
  A: {rent: 110, travel: 15, safety: 'High', size: 7},
  B: {rent: 60, travel: 50, safety: 'Medium', size: 10},
  C: {rent: 80, travel: 30, safety: 'High', size: 8}};
const clamp = v => Math.min(1, Math.max(0, v));
const VF = {
  rent: x => clamp((x - 150) / (50 - 150)),
  travel: (x, bend = .8) => clamp(x >= 30 ? (60 - x) / 30 * bend : bend + (30 - x) / 20 * (1 - bend)),
  safety: x => ({Low: 0, Medium: .6, High: 1})[x],
  size: (x, r = 4) => clamp((1 - Math.exp(-(x - 5) / r)) / (1 - Math.exp(-10 / r)))};
const r2 = v => Math.round(v * 100 + 1e-9) / 100;
const val = (k, x) => r2(VF[k](x));           // values are read to 2 decimals, as in the notes
const V = (house, w = W) => M.reduce((s, m) => s + w[m.k] * val(m.k, house[m.k]), 0);
const reweight = r => { const o = {rent: r}; for (const k of ['travel', 'safety', 'size']) o[k] = W[k] * (1 - r) / (1 - W.rent); return o; };

const WORDS = [
  ['objective', 'What do we want?', '“Low cost.” A wish with a direction. It has no number.'],
  ['measure', 'How will we check it?', '“Monthly rent in Rs. thousand.” The ruler, not the result.'],
  ['alternative', 'Which options do we have?', 'House A, House B, House C.'],
  ['score', 'What did this option get on the ruler?', 'House A’s rent is 110. A fact, in real units.'],
  ['value', 'How good is that score, from 0 to 1?', 'A rent of 110 is worth 0.40. A mark, with no units.'],
  ['weight', 'How much does this measure matter?', 'Rent has 0.40, so it is 40% of the decision.']];
const cap = s => s[0].toUpperCase() + s.slice(1);
const kw = (k, t) => `<span class="k ${k}">${t || k}</span>`;

const LABELS = [
  ['V(x)', 'Overall value of alternative x', 'The final mark of House A, B or C'],
  ['Σ', 'Add up', 'Add the four results'],
  ['w<sub>i</sub>', 'Weight of measure i. All weights add up to 1', '0.40 for rent'],
  ['v<sub>i</sub>', 'Value function of measure i: the rule that turns a score into 0 to 1', 'The straight line for rent'],
  ['(x<sub>i</sub>)', 'Score of the alternative on measure i', '110 (Rs. thousand) for House A'],
  ['i', 'The number of the measure, from 1 to n', '1 rent, 2 travel time, 3 safety, 4 size'],
  ['n', 'How many measures there are', '4']];

const STEPS = [
  ['Problem identification', 'The decision', 'Rent a house for three years'],
  ['Create objectives hierarchy', 'Objectives', 'Low cost, easy commute, good living'],
  ['Develop evaluation measures', 'Measures', 'Rent, minutes, safety rating, marla'],
  ['Create value functions', 'Rules from score to 0-1', 'Line, bend, categories, curve'],
  ['Weight the hierarchy', 'Weights', '0.40, 0.20, 0.24, 0.16'],
  ['Generate alternatives', 'Alternatives', 'A, B and our own idea, C'],
  ['Score alternatives', 'Scores', '110, 15, high, 7 for House A'],
  ['Deterministic analysis', 'Values, then V(x)', 'A 0.659, B 0.683, C 0.771'],
  ['Sensitivity analysis', 'Test of the weights', 'C wins until rent is about 0.58'],
  ['Conclusions and recommendations', 'Advice', 'Rent C, after checking its rent and safety']];

const LIMITS = [
  ['Weights are subjective', 'Low cost got 0.40 because this family felt that way. The family next door would say 0.60.', 'If the weight of rent goes above about 0.58, the winner is B and not C.', 'Do a sensitivity analysis (step 9).'],
  ['One person’s bias', 'The father set all the weights alone. Travel time got a lot, and size got very little.', 'The result may show the father’s wishes, not the family’s.', 'Ask everyone for their weights, then calculate again.'],
  ['Weak or old data', 'The “high” safety rating of House C came from the property dealer.', 'If it is really “medium”, V(C) falls by 0.24 × 0.40 = 0.096 to 0.675. That is just below B (0.683), so B would win.', 'Check it with a recent, reliable source.'],
  ['Imagined alternatives', 'House C was the family’s own idea. Nobody has quoted a rent for it yet, so 80 is an estimate.', 'C stays ahead only while its rent is below about Rs. 102 thousand.', 'Get a real offer before deciding.'],
  ['Scores are treated as certain', 'The rent may rise next year, or the office may move.', 'Step 8 is deterministic, so it leaves this risk out.', 'Test other scores, or use a decision tree.'],
  ['Measures must be independent', 'Safety matters more to them if the father comes home late at night.', 'The additive formula only adds. It cannot show a link between travel and safety.', 'Combine the measures, or use a multiplicative function.'],
  ['Time and effort', 'A cousin wants to use all ten steps to choose a lunch box.', 'Ten steps are reasonable for a three-year home, but too much for a small choice.', 'Keep the hierarchy small. Use VFT for important decisions.'],
  ['Some values are hard to measure', 'Safety is rated low, medium or high. Two people may not agree on what “medium” means.', 'Our own scale may miss what the family really cares about.', 'Define every level of the scale clearly.']];

const ADVICE = '“House C is the best choice under the present weights, but the result has limitations. The weights are subjective, and C loses to B if rent has a weight above about 0.58. The lead of C is small enough that one wrong score, such as its safety rating, would change the ranking. C is also partly an estimate. The family should therefore confirm the rent and safety of House C before signing. VFT supports the decision, but it does not replace the family’s judgement.”';

const QUICK = [['Travel time in minutes', 'measure'], ['House B takes 50 minutes', 'score'], ['50 minutes is worth 0.27', 'value'], ['Upper portion in a guarded colony', 'alternative'], ['Good living', 'objective'], ['Easy commute', 'objective'], ['Safety counts for 0.24', 'weight'], ['10 marla, for House B', 'score'], ['High safety = 1', 'value'], ['House size in marla', 'measure']];

// What the player should know before each step.
const KNOW = [
  `<p>Say what must be decided, in one clear sentence. Name the <b>decision</b>, not the options.</p><p>If you write “A or B”, you close the door on better options. That is the old habit VFT wants to break: it starts with <b>what you care about</b>, and the options come later, in step 6.</p>`,
  `<p>An ${kw('objective')} is something you <b>want</b>. Test: it has a direction (low, easy, good) and <b>no number</b>.</p><p>Put the biggest wish on top. This is the <b>fundamental objective</b>. Break it into smaller wishes under it. That picture is the <b>hierarchy</b>. There are no houses in it yet.</p>`,
  `<p>A ${kw('measure')} is the <b>ruler</b> for an objective. Ask: “How will we check it?”</p><p>A good measure has three things: a <b>unit</b> or fixed levels, a <b>direction</b> (is lower or higher better?), and a <b>range</b> from worst to best. Two people must read it the same way. One objective can have more than one measure.</p>`,
  `<p>You cannot add rupees, minutes and marla. So each measure gets a ${kw('value', 'value function')}: a rule that turns a score into a mark from <b>0 (worst)</b> to <b>1 (best)</b>.</p><ul><li><b>Straight line (linear)</b>: every step is worth the same.</li><li><b>Piecewise linear</b>: straight pieces with a bend. Some steps are worth more.</li><li><b>Exponential</b>: a curve. The benefit rises fast and then slows down, or the reverse.</li><li><b>Discrete</b>: the score is a word or category.</li></ul><p>These are for <b>one</b> measure. The formula that joins them can be <b>additive</b> (we add) or <b>multiplicative</b>.</p><p>If your slide gives steps 3 and 4 the same name, write “Create value functions” as step 4.</p>`,
  `<p>A ${kw('weight')} says how much something <b>matters</b>. All the final weights must add up to <b>1</b>.</p><p>A <b>local weight</b> is the share inside one branch. A <b>global weight</b> is the one used in the formula. To get it, <b>multiply down</b> the branch.</p><p>Do not mix up weight and value. A weight belongs to the <b>measure</b> and is the same for every house. A value belongs to <b>one house</b>.</p>`,
  `<p>An ${kw('alternative')} is an option you can choose. They come only <b>now</b>, after the objectives.</p><p>Do not only pick from what is offered. Look at the objectives and ask: “What kind of option would do well on <b>all</b> of them?” Creating a better option is the real benefit of VFT.</p>`,
  `<p>A ${kw('score')} is what an option gets on the ruler. It is a <b>fact in real units</b>: 110 thousand rupees, 15 minutes, 7 marla.</p><p>Nothing is good or bad yet. Do not turn it into 0 to 1 in this step.</p>`,
  `<p>Two moves. <b>First</b>, turn each score into a ${kw('value')} with its function. <b>Then</b> use the additive value formula:</p><p class="big">V(x) = Σ w<sub>i</sub> v<sub>i</sub>(x<sub>i</sub>)</p><p>For each measure, multiply weight by value. Then add. The highest V(x) wins.</p><p><b>Deterministic</b> means every score is treated as certain. There are no probabilities, unlike in a decision tree.</p>`,
  `<p>Ask: “If the weights change, does the winner change?”</p><p>Raise or lower <b>one</b> weight. The others must shrink or grow in the same proportion, so that the total stays <b>1</b>. Look for the <b>tipping point</b>, where another option takes over.</p><p>If the winner holds over a wide range, the answer is stable.</p>`,
  `<p>Good advice has four parts: <b>which option</b>, <b>why</b> (its overall value), <b>when the answer would change</b> (from step 9), and a reminder that <b>the family decides</b>.</p><p>VFT supports a decision. It does not make it.</p>`,
  `<p>VFT is strong, but not perfect. In an applied question, do not only list limitations. <b>Name</b> it, <b>point to the fact</b> in the case, say <b>what it does to the answer</b>, and <b>how to reduce it</b>.</p><p>Memory line: “<b>W</b>ise <b>B</b>osses <b>D</b>on’t <b>A</b>ccept <b>T</b>he <b>I</b>nitial <b>S</b>core <b>M</b>eekly.” Weights, Bias, Data, Alternatives, Time, Independence, Scores certain, Measures.</p>`,
  `<p>Everything together: the order of the 10 steps, the six words, and the labels of the formula. A wrong answer comes back at the end until you get it right.</p>`];

// The labelled formula. Each part: symbol, short label, the steps that build it.
const PARTS = [
  ['V(x)', 'overall value of option x', [8, 10]],
  ['Σ', 'add up, for i = 1 to n', [3, 8]],
  ['w<sub>i</sub>', 'weight of measure i', [5, 9]],
  ['v<sub>i</sub>', 'value function of measure i', [4]],
  ['(x<sub>i</sub>)', 'score of x on measure i', [7]]];
// Only what matters in each level: what came before, what you do now, what it leads to, and the part of the formula it builds.
const LINK = [
  ['', 'State the <b>decision</b> in one sentence. Do not name the options, or you close the door on better ones.', 'Step 2 asks what the family wants from that home.', 'No symbol yet. You are deciding what the formula will be about.'],
  ['You have the decision: rent a house for three years.', `Write down the <b>wishes</b>. An ${kw('objective')} has a direction and no number. The biggest wish, the <b>fundamental objective</b>, goes on top.`, 'Step 3 gives each wish a ruler.', 'No symbol yet. But every measure and weight will hang from these objectives.'],
  ['You have three objectives. You cannot check a wish directly.', `Give each one a ${kw('measure')}: a ruler with a unit, a direction, and a worst and best end.`, 'Step 4 uses those worst and best ends as 0 and 1.', 'Each measure gets a number, <b>i</b>. There are <b>n</b> = 4 of them. Σ will run over all four.'],
  ['You have four rulers, but rupees, minutes and marla cannot be added.', `Make a rule for each ruler that turns a score into a ${kw('value')} from 0 to 1. Four shapes: <b>straight line</b> (every step is worth the same), <b>bend</b> (some steps are worth more), <b>curve</b> (the benefit slows down) and <b>categories</b> (the score is a word).`, 'Step 8 will push the real scores through these rules.', 'You are building <b>v<sub>i</sub></b>, the value function of measure i.'],
  ['You have four measures, but they are not equally important.', `Give each a ${kw('weight')}. All weights add up to 1. Inside a branch, use <b>local</b> weights, then <b>multiply down</b> to get the final ones.`, 'Step 8 multiplies each weight by a value. Step 9 tests the weights.', 'You are building <b>w<sub>i</sub></b>, the weight of measure i.'],
  ['You know what matters, how to check it, and how much it counts.', `Now bring in the ${kw('alternative', 'alternatives')}. Do not only take what is offered. Use the objectives to <b>create</b> a better one.`, 'Step 7 collects the facts about each option.', 'Each option is an <b>x</b>. So V(x) will be calculated three times: for A, B and C.'],
  ['You have three houses and four rulers.', `Read each house on each ruler. A ${kw('score')} is a <b>fact in real units</b>. Do not judge it yet.`, 'Step 8 turns these scores into values.', 'You are collecting <b>x<sub>i</sub></b>, the score of house x on measure i.'],
  ['You have everything: value functions (step 4), weights (step 5) and scores (step 7).', `Put each score into its function to get a ${kw('value')}. Then <b>weight × value</b>, and add. It is called deterministic because every score is treated as certain.`, 'Step 9 checks whether the winner is safe.', 'All the parts come together, and you get <b>V(x)</b>.'],
  ['House C won with V(C) = 0.771. But the weights were only the family’s opinion.', 'Change <b>one</b> weight. The others shrink or grow in proportion, so that the total stays 1. Find the <b>tipping point</b>, where the winner changes.', 'Step 10 puts that tipping point into the advice.', 'You are testing <b>w<sub>i</sub></b>. The scores and value functions stay the same.'],
  ['You have the winner (step 8) and its tipping point (step 9).', 'Say <b>which</b> house, <b>why</b>, <b>when the answer would change</b>, and that the <b>family decides</b>.', 'After the advice, be honest about its limitations.', 'You are using <b>V(x)</b> to give advice.'],
  ['Your advice is ready: rent House C.', 'Every step you took has a weak spot. <b>Name</b> the limitation, <b>point to the fact</b>, say <b>what it does to the answer</b>, and <b>how to reduce it</b>.', 'The final round checks the whole method.', 'A wrong w<sub>i</sub>, v<sub>i</sub> or x<sub>i</sub> gives a wrong V(x).'],
  ['You have done all ten steps and their limitations.', 'Now without help: the order of the steps, the six words and every label of the formula.', 'Next, use it on a decision of your own.', 'You should be able to label every part yourself.']];
