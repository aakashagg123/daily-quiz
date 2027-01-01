"""Hand-written English questions: (stem, [correct, other, other, other], why).

Original text only. 40 per level.
"""

def fill(sentence, options, why):
    return (f"Fill the blank: “{sentence}”", options, why)

def meaning(word, sentence, options, why):
    return (f"What does “{word}” mean here? “{sentence}”", options, why)

def error(options, why):
    return ("Which sentence is correct?", options, why)

def jumble(a, b, c, d, order, others, why):
    return (f"Put the sentences in order.\nA. {a}\nB. {b}\nC. {c}\nD. {d}", [order, *others], why)

def odd(a, b, c, d, answer, why):
    rest = [x for x in "ABCD" if x != answer]
    return (f"Which sentence does not belong in the paragraph?\nA. {a}\nB. {b}\nC. {c}\nD. {d}", [f"Sentence {x}" for x in (answer, *rest)], why)

def passage(text, question, options, why):
    return (f"{text}\n\n{question}", options, why)


ENGLISH = {
1: [
 fill("She has been living in Pune ___ 2019.", ["since", "for", "from", "by"], "Use “since” with a starting point in time."),
 fill("The baby slept ___ three hours.", ["for", "since", "from", "during"], "Use “for” with a length of time."),
 fill("Neither of the answers ___ correct.", ["is", "are", "were", "have been"], "In formal English, “neither of” takes a singular verb."),
 fill("He is good ___ solving puzzles.", ["at", "in", "on", "with"], "The fixed phrase is “good at”."),
 fill("If it rains, we ___ at home.", ["will stay", "would stay", "stayed", "had stayed"], "A likely condition takes “will” in the result."),
 fill("This is the ___ of the two routes.", ["shorter", "shortest", "most short", "more shorter"], "Compare two things with “-er”."),
 fill("The news ___ very encouraging.", ["is", "are", "were", "have been"], "“News” is singular."),
 fill("I look forward to ___ you.", ["meeting", "meet", "met", "have met"], "Here “to” is a preposition, so use the -ing form."),
 meaning("reluctant", "He was reluctant to leave the warm room.", ["unwilling", "eager", "ready", "unable"], "A reluctant person does not want to do the thing."),
 meaning("ample", "We have ample time to finish.", ["more than enough", "very little", "exactly enough", "borrowed"], "“Ample” means plenty."),
 meaning("fragile", "The parcel is fragile.", ["easily broken", "very heavy", "expensive", "late"], "Fragile things break easily."),
 meaning("candid", "She gave a candid opinion.", ["honest and direct", "rehearsed", "cautious", "unkind"], "Candid means frank."),
 meaning("tedious", "Copying the list was tedious.", ["long and dull", "exciting", "dangerous", "quick"], "Tedious work is boring."),
 meaning("diligent", "A diligent student revises every week.", ["hard-working and careful", "naturally gifted", "very quiet", "forgetful"], "Diligence is steady, careful effort."),
 meaning("scarce", "Water is scarce in summer.", ["in short supply", "very clean", "costly to boil", "plentiful"], "Scarce means there is not enough."),
 meaning("hesitate", "Do not hesitate to ask.", ["pause from doubt", "hurry", "forget", "refuse"], "To hesitate is to hold back."),
 error(["Each of the children has a bag.", "Each of the children have a bag.", "Each of the child has a bag.", "Each children has a bag."], "“Each of” takes a plural noun and a singular verb."),
 error(["I have seen that film.", "I have saw that film.", "I have see that film.", "I seen that film."], "“Have” takes the past participle “seen”."),
 error(["She does not like coffee.", "She do not like coffee.", "She does not likes coffee.", "She not like coffee."], "After “does”, use the base verb."),
 error(["There are fewer chairs than guests.", "There are less chairs than guests.", "There is fewer chairs than guests.", "There are fewer chair than guests."], "Use “fewer” for things you can count."),
 error(["The dog wagged its tail.", "The dog wagged it's tail.", "The dog wagged its’ tail.", "The dog wag its tail."], "“Its” shows possession. “It's” means “it is”."),
 error(["He is one of my best friends.", "He is one of my best friend.", "He is one of my better friend.", "He is one of mine best friends."], "“One of” takes a plural noun."),
 error(["We discussed the plan.", "We discussed about the plan.", "We discussed on the plan.", "We discussed over about the plan."], "“Discuss” needs no preposition before its object."),
 error(["Had I known, I would have come.", "Had I knew, I would have come.", "If I would know, I would have come.", "Had I known, I will have come."], "The past condition is “had known … would have”."),
 jumble("Then she added the tea leaves.", "First, Meera boiled some water.", "Finally, she poured the tea into two cups.", "After a minute, she stirred in milk.", "BADC", ["ABDC", "BDAC", "BACD"], "“First” opens and “Finally” closes. Leaves go in before milk."),
 jumble("So he now sets two alarms.", "Ravi used to miss his morning bus.", "He has not been late since.", "One day this cost him an interview.", "BDAC", ["BADC", "ABDC", "DBAC"], "Habit, then its cost, then the fix, then the result."),
 jumble("Soon small green shoots appeared.", "Tara planted coriander seeds in a pot.", "She used the first leaves in her dal.", "She watered them every morning.", "BDAC", ["BADC", "DBAC", "BDCA"], "Plant, water, sprout, harvest."),
 jumble("It was closed for repairs.", "We walked to the library on Sunday.", "There we found a bench and read our own books.", "So we went to the park instead.", "BADC", ["BDAC", "ABDC", "BACD"], "“It” is the library. “There” is the park."),
 jumble("However, the shop had run out.", "Arjun wanted to bake a cake.", "In the end he made it with jaggery.", "He went out to buy sugar.", "BDAC", ["BADC", "ADBC", "BDCA"], "Wish, errand, problem, solution."),
 jumble("This makes the food last longer.", "Pickling is an old kitchen skill.", "Fruit or vegetables are mixed with salt, oil or vinegar.", "That is why a jar can feed a family for months.", "BCAD", ["BACD", "CBAD", "BCDA"], "Topic, method, effect, conclusion."),
 jumble("Its first page was blank.", "Nisha found an old notebook.", "On the second, however, was a recipe.", "She cooked it that very evening.", "BACD", ["BCAD", "ABCD", "BADC"], "First page, then second page, then action."),
 jumble("Others learn best by doing.", "People learn in different ways.", "A good teacher offers both.", "Some like to read first.", "BDAC", ["BADC", "DBAC", "BCDA"], "“Some” comes before “Others”; “both” refers back."),
 odd("Walking is a gentle form of exercise.", "It needs no special equipment.", "Shoe factories employ many workers.", "Even ten minutes can lift your mood.", "C", "The paragraph is about walking as exercise, not factories."),
 odd("Libraries lend books free of charge.", "Many also offer quiet rooms for study.", "Some run story hours for children.", "Paper is made from wood pulp.", "D", "Three are about library services."),
 odd("Mangoes arrive in Indian markets in summer.", "My scooter needs a new tyre.", "Alphonso and Kesar are popular kinds.", "Families often turn them into aamras.", "B", "The scooter has nothing to do with mangoes."),
 odd("Honeybees visit flowers to collect nectar.", "In doing so they carry pollen.", "This helps plants make seeds.", "Some people are afraid of lizards.", "D", "Three sentences explain pollination."),
 passage("Ila waters her plants at dawn. At that hour the soil holds water longer, because the sun is weak.", "Why does Ila water at dawn?", ["Less water is lost in weak sun.", "Plants only drink at night.", "Water is free at dawn.", "She has no other work."], "The passage says the soil holds water longer then."),
 passage("The shop on our lane is always shut on Tuesdays. Today is a Tuesday, yet the shutter is up and the owner is selling milk.", "What can we conclude?", ["Today is an exception to the usual pattern.", "The shop has a new owner.", "The shop will never shut again.", "The shop sells milk only on Tuesdays."], "The usual pattern is broken today. Nothing tells us why, or what happens next."),
 passage("Kiran keeps a list of small wins: a call made, a page read. On hard days the list is proof that effort adds up.", "What is the main idea?", ["Recording small wins helps on hard days.", "Lists should be long.", "Phone calls are difficult.", "Hard days can be avoided."], "The list reminds Kiran that effort adds up."),
 passage("Sleep is not wasted time. While we rest, the brain sorts and stores what we learned during the day.", "Which title fits best?", ["Why rest helps learning", "How to stay up late", "The history of beds", "Dreams and their meaning"], "The text links sleep with storing what we learn."),
],
2: [
 fill("Scarcely had we sat down ___ the lights went out.", ["when", "than", "then", "that"], "The pair is “scarcely … when”."),
 fill("No sooner did he arrive ___ the meeting began.", ["than", "when", "then", "that"], "The pair is “no sooner … than”."),
 fill("The committee insisted that he ___ present.", ["be", "is", "was being", "will be"], "After “insist that”, formal English uses the base form."),
 fill("She is averse ___ taking shortcuts.", ["to", "from", "of", "with"], "The phrase is “averse to”."),
 fill("The new rule will come into ___ on Monday.", ["effect", "affect", "effort", "infect"], "“Come into effect” means to start applying."),
 fill("His advice was sound, ___ somewhat late.", ["albeit", "despite", "whereas", "lest"], "“Albeit” means “although”."),
 fill("Hardly anyone noticed the change, ___?", ["did they", "didn't they", "did he not", "isn't it"], "“Hardly” is negative, so the tag is positive."),
 fill("Walk carefully ___ you should slip.", ["lest", "unless", "until", "whether"], "“Lest … should” means “so that you do not”."),
 meaning("ambivalent", "He felt ambivalent about moving cities.", ["having mixed feelings", "strongly opposed", "very excited", "unaware"], "Ambivalent means pulled both ways."),
 meaning("meticulous", "Her notes are meticulous.", ["extremely careful about detail", "very brief", "hard to read", "copied"], "Meticulous means precise."),
 meaning("mitigate", "Trees mitigate the summer heat.", ["reduce the severity of", "increase", "measure", "ignore"], "To mitigate is to soften."),
 meaning("pragmatic", "We need a pragmatic solution.", ["practical and realistic", "perfect in theory", "temporary", "costly"], "Pragmatic favours what works."),
 meaning("ubiquitous", "Phones are now ubiquitous.", ["found everywhere", "very fragile", "outdated", "affordable"], "Ubiquitous means everywhere."),
 meaning("tenacious", "A tenacious learner returns to hard problems.", ["persistent", "careless", "brilliant", "timid"], "Tenacious means not giving up."),
 meaning("lucid", "The doctor gave a lucid explanation.", ["clear and easy to follow", "long and technical", "doubtful", "hurried"], "Lucid means clear."),
 meaning("frugal", "They lead a frugal life.", ["careful with money and resources", "full of luxury", "very busy", "lonely"], "Frugal means sparing."),
 error(["The number of visitors has risen.", "The number of visitors have risen.", "A number of visitor has risen.", "The number of visitor have risen."], "“The number of” is singular."),
 error(["Between you and me, the plan is weak.", "Between you and I, the plan is weak.", "Between yourself and I, the plan is weak.", "Among you and I, the plan is weak."], "A preposition takes “me”, not “I”."),
 error(["Running for the bus, I dropped my keys.", "Running for the bus, my keys dropped.", "Running for the bus, the keys fell from me.", "My keys dropped running for the bus."], "The opening phrase must describe the subject, here “I”."),
 error(["She prefers tea to coffee.", "She prefers tea than coffee.", "She prefers tea over than coffee.", "She prefers more tea than coffee."], "The pattern is “prefer A to B”."),
 error(["Not only did he sing, but he also danced.", "Not only he sang, but he also danced.", "Not only did he sang, but also danced.", "Not only he did sing, but also he danced."], "Starting with “not only” inverts the verb."),
 error(["If I were you, I would rest.", "If I was you, I will rest.", "If I were you, I will rest.", "If I am you, I would rest."], "The unreal condition is “if I were … would”."),
 error(["Each member must submit a form by Friday.", "Each members must submit a form by Friday.", "Each member must submits a form by Friday.", "Each member must to submit a form by Friday."], "“Each” takes a singular noun, and “must” takes a base verb."),
 error(["The reason is that the road was closed.", "The reason is because the road was closed.", "The reason being is because the road was closed.", "The reason is due to that the road was closed."], "“The reason is that” avoids saying the cause twice."),
 jumble("Yet this freedom has a catch.", "Working from home saves hours of travel.", "Without a clear end to the day, work can spill into dinner.", "Those hours can go to family or rest.", "BDAC", ["BADC", "DBAC", "BDCA"], "“Those hours” follows travel; “this freedom” then turns to its catch."),
 jumble("Each time, the memory grows a little stronger.", "Reading a chapter once feels like learning.", "A better method is to close the book and recall it.", "Much of it, however, fades within days.", "BDCA", ["BCDA", "CBDA", "BDAC"], "Claim, problem, remedy, effect."),
 jumble("They did so without any central plan.", "Old city lanes often look confusing.", "Over centuries, residents built where they needed to.", "But they usually follow shade, water and trade.", "BDCA", ["BCDA", "BADC", "CBDA"], "“But” answers the confusion; “did so” refers to building."),
 jumble("So the second reading goes faster and deeper.", "Our first reading of a hard passage is slow.", "Once that map exists, the details find their place.", "This is because we are building a rough map of the argument.", "BDCA", ["BCDA", "BDAC", "DBCA"], "“This” explains the slowness, “that map” needs the map first, and “So” concludes."),
 jumble("The same is true of skills.", "A muscle grows when it is stretched and then rested.", "So a wise learner practises, pauses and returns.", "In both cases, effort with no break gives poor returns.", "BADC", ["BDAC", "ABDC", "BACD"], "The muscle, then skills, then what holds for both, then the advice."),
 jumble("Instead, she asked what each person feared.", "The two teams had argued for a week.", "Once the fears were named, a plan followed quickly.", "Farah did not try to pick a winner.", "BDAC", ["BADC", "DBAC", "BDCA"], "“Instead” needs the sentence about not picking a winner."),
 jumble("Such labels can mislead.", "Packets often say “no added sugar”.", "Check the list of ingredients instead.", "The food may still be rich in fruit concentrate.", "BADC", ["BDAC", "ABDC", "BACD"], "“Such labels” points back to the packet claim."),
 jumble("Gradually the hesitation faded.", "Dev was nervous about speaking English.", "He began by reading the newspaper aloud for five minutes.", "Today he leads the weekly meeting.", "BCAD", ["BACD", "CBAD", "BCDA"], "Problem, action, change, result."),
 odd("Stepwells stored water in dry regions of India.", "Their stairs let people reach the water as its level fell.", "Many were also cool places to gather.", "Modern lifts use electric motors.", "D", "Three sentences describe stepwells."),
 odd("A habit is easier to keep when it is small.", "Small habits ask for little willpower.", "Once steady, they can be enlarged.", "Some people dislike the colour green.", "D", "Three build one argument about habits."),
 odd("Monsoon rains feed India's rivers.", "Farmers plan sowing around their arrival.", "Umbrella shops sometimes sell phone covers.", "A late monsoon can reduce the harvest.", "C", "The paragraph is about the monsoon and farming."),
 odd("Maps flatten a round Earth onto paper.", "Printing presses once used movable type.", "Every flat map therefore distorts something.", "The choice of projection decides what is distorted.", "B", "Three are about map distortion."),
 passage("A study group found that members who explained an answer aloud remembered it better than those who only heard it. Explaining forces you to notice the gaps in what you know.", "Why does explaining help, according to the passage?", ["It exposes what you do not yet know.", "It takes less time.", "It makes others agree.", "It avoids the need to read."], "The second sentence gives the reason."),
 passage("Praise for being clever can make a child avoid hard tasks, to protect the label. Praise for effort and method invites the child to try again.", "What does the writer recommend?", ["Praise how a child works.", "Never praise children.", "Give only easy tasks.", "Praise cleverness often."], "The writer favours praise for effort and method."),
 passage("The new footbridge was meant to shorten the walk to the station. Most people still cross the road below, where there are no stairs.", "What is the likely problem?", ["The stairs cost more effort than the bridge saves.", "The station has moved.", "The road has no traffic.", "People do not know where the station is."], "The contrast points to the stairs."),
 passage("Forecasts give chances, not promises. A 70% chance of rain means that in many such situations it rains seven times in ten. A dry day does not by itself prove the forecast wrong.", "Which statement follows?", ["One dry day cannot judge the forecast.", "It will rain for 70% of the day.", "Forecasts are useless.", "It will rain on 70% of the city."], "A probability is judged over many cases."),
],
3: [
 fill("The minister's reply was deliberately ___, leaving both sides to hear what they wished.", ["equivocal", "emphatic", "candid", "terse"], "A reply open to two readings is equivocal."),
 fill("Far from being ___, the reform touched only a few offices.", ["sweeping", "modest", "limited", "marginal"], "“Far from” needs the opposite of what happened."),
 fill("Her argument is ___: each step follows from the one before.", ["cogent", "specious", "rambling", "tentative"], "A cogent argument is clear and convincing."),
 fill("The evidence does not ___ such a bold conclusion.", ["warrant", "wander", "waive", "waver"], "To warrant is to justify."),
 fill("He accepted the praise with a ___ that seemed entirely unforced.", ["humility", "humidity", "hostility", "haste"], "Unforced humility fits receiving praise."),
 fill("The two accounts are so ___ that both cannot be true.", ["discrepant", "discreet", "discrete", "diffident"], "Discrepant accounts conflict."),
 fill("A good editor will ___ a paragraph without losing its sense.", ["prune", "inflate", "obscure", "duplicate"], "To prune is to cut what is not needed."),
 fill("Interest in the scheme ___ once the free offer ended.", ["waned", "waxed", "swelled", "persisted"], "Interest that falls has waned."),
 meaning("specious", "The claim sounds sensible but is specious.", ["plausible but false", "obviously silly", "well proven", "very detailed"], "Specious reasoning looks right and is not."),
 meaning("ephemeral", "Online fame is often ephemeral.", ["short-lived", "profitable", "deserved", "widespread"], "Ephemeral means passing quickly."),
 meaning("sanguine", "She is sanguine about the results.", ["optimistic", "anxious", "indifferent", "angry"], "Sanguine means hopeful."),
 meaning("parochial", "The debate stayed parochial.", ["narrow in outlook", "religious", "heated", "international"], "Parochial means limited to local concerns."),
 meaning("obviate", "A clear label would obviate the need to ask.", ["remove", "create", "delay", "disguise"], "To obviate a need is to make it unnecessary."),
 meaning("laconic", "His laconic reply was “Fine.”", ["using very few words", "very rude", "full of joy", "confused"], "Laconic means brief."),
 meaning("exacerbate", "Delay will only exacerbate the problem.", ["worsen", "solve", "explain", "conceal"], "To exacerbate is to make worse."),
 meaning("tacit", "There was a tacit agreement to avoid the topic.", ["understood without being said", "written and signed", "reluctant and loud", "secretly broken"], "Tacit means unspoken."),
 error(["The data suggest that neither the manager nor the clerks were informed.", "The data suggest that neither the manager nor the clerks was informed.", "The data suggests that neither the manager or the clerks were informed.", "The data suggest that neither the manager nor the clerks was being inform."], "With “neither … nor”, the verb agrees with the nearer subject, “clerks”."),
 error(["She is one of those writers who revise endlessly.", "She is one of those writers who revises endlessly.", "She is one of those writer who revise endlessly.", "She is one of those writers whom revise endlessly."], "“Who” refers to “writers”, so the verb is plural."),
 error(["The report was as thorough as, if not more thorough than, the last one.", "The report was as thorough, if not more thorough than, the last one.", "The report was as thorough as, if not more thorough, the last one.", "The report was thorough as, if not more than, the last one."], "Both comparisons must be complete: “as … as” and “more … than”."),
 error(["Whom do you think we should invite?", "Who do you think we should invite him?", "Whom do you think should be inviting we?", "Who do you think should we invite them?"], "“Whom” is the object of “invite”."),
 error(["The course teaches students to read, to reason and to write.", "The course teaches students to read, reasoning and to write.", "The course teaches students reading, to reason and writing.", "The course teaches students to read, to reason and writing."], "Items in a list need the same form."),
 error(["Only after the test did she realise her strength.", "Only after the test she realised her strength.", "Only after the test did she realised her strength.", "Only after the test she did realise her strength."], "A fronted “only after” phrase inverts the verb."),
 error(["I would rather you came tomorrow.", "I would rather you will come tomorrow.", "I would rather you to come tomorrow.", "I would rather you coming tomorrow."], "“Would rather” plus another subject takes the past form."),
 error(["Its effect on morale was greater than its effect on sales.", "Its affect on morale was greater than its effect on sales.", "It's effect on morale was greater than its affect on sales.", "Its effect on morale was greater then its effect on sales."], "“Effect” is the noun and “than” compares."),
 jumble("That confidence, in turn, can be badly misplaced.", "Familiar text is easy to read.", "A test without the page in front of you reveals the difference.", "Ease is often mistaken for mastery, which breeds confidence.", "BDAC", ["BADC", "DBAC", "BDCA"], "Ease, mistake, “that confidence”, then the remedy."),
 jumble("The cost, however, falls on those who live downstream.", "A dam can store water for a whole region.", "Any honest account must therefore weigh both.", "It can also generate power.", "BDAC", ["BADC", "BACD", "DBAC"], "Two benefits, then the cost, then the judgement."),
 jumble("Its users soon learnt to work around it.", "The office brought in a strict rule on email.", "The lesson is that rules alone rarely change habits.", "Messages simply moved to personal phones.", "BADC", ["BDAC", "ABDC", "BACD"], "Rule, workaround, example of it, lesson."),
 jumble("What looks like talent is often this invisible stock of patterns.", "A chess master glances at a board and sees a plan.", "Years of play have stored thousands of positions.", "A beginner sees only separate pieces.", "BDCA", ["BCDA", "BADC", "CBDA"], "Contrast master and beginner, explain it, then generalise."),
 jumble("Yet forgetting has its uses.", "We usually treat forgetting as a fault.", "A mind that kept every detail would struggle to see patterns.", "By letting trivia fade, memory keeps what recurs.", "BACD", ["BCAD", "ABCD", "BADC"], "Common view, turn, support, mechanism."),
 jumble("Such a promise is easy to make and hard to test.", "Many apps claim to sharpen the whole mind.", "Practice tends to improve the task practised.", "Whether it carries over to daily life is far less clear.", "BACD", ["BCDA", "CBDA", "ABCD"], "Claim, comment on it, what is known, what is not."),
 jumble("In the second case, one stays free to change one’s mind.", "One may hold a belief as a possession or as a tool.", "In the first, any doubt feels like theft.", "Good thinkers try to practise the latter.", "BCAD", ["BACD", "CBAD", "BCDA"], "“First” comes before “second”; “the latter” closes."),
 jumble("Removing them often brought the problem back.", "Speed breakers were blamed for slowing ambulances.", "The town removed a few on a trial basis.", "The debate then turned from whether to have them to where.", "BCAD", ["BACD", "CBAD", "BCDA"], "Complaint, trial, outcome, new question."),
 odd("Translation is never a simple swap of words.", "Each language divides experience in its own way.", "A translator must often choose which shade of meaning to lose.", "Dictionaries are usually printed on thin paper.", "D", "Three argue that translation involves choices."),
 odd("Cities are warmer than the fields around them.", "Concrete stores heat by day and releases it at night.", "Trees lower temperatures through shade and moisture.", "Several cities have changed their names.", "D", "Three concern urban heat."),
 odd("Markets reward what can be measured.", "Care work is hard to measure.", "Stock exchanges open at fixed hours.", "As a result, care is often undervalued.", "C", "The argument runs from measurement to undervaluing care."),
 odd("A scientific theory must risk being proved wrong.", "Many scientists enjoy music.", "If no observation could count against it, it explains nothing.", "Good theories forbid as much as they predict.", "B", "Three concern testability."),
 passage("We admire the person who never changes course and call it conviction. But a navigator who ignores new readings is not steadfast; he is lost with confidence.", "What is the author's point?", ["Holding firm is no virtue if it ignores evidence.", "Navigators are usually stubborn.", "Conviction is always harmful.", "One should change course often."], "The author objects to firmness that ignores new readings, not to all conviction."),
 passage("Choice is usually counted as a good. Yet with thirty kinds of jam on a shelf, a shopper may spend longer deciding, and wonder afterwards about the twenty-nine left behind.", "Which best states the implication?", ["More options can reduce satisfaction.", "Shops should sell one product.", "Shoppers dislike jam.", "Choice always saves time."], "The passage qualifies the value of choice without rejecting it."),
 passage("The village that keeps records of its wells can argue with an engineer. The village that relies on memory can only disagree.", "What distinction is drawn?", ["Evidence gives disagreement force.", "Engineers distrust villages.", "Memory is always wrong.", "Wells need engineers."], "Records turn disagreement into argument."),
 passage("Expertise narrows as it deepens. The specialist sees what others miss, and may miss what any passer-by would see.", "Which statement is best supported?", ["Depth of knowledge can bring blind spots.", "Passers-by know more than experts.", "Experts should not specialise.", "Specialists see less than others in every way."], "The claim is balanced: more insight in one place, possible blindness in another."),
],
}
