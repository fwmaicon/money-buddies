/* Liberty Path: the study path. Units, illustrated stories (narrated "short videos"),
   plain-English explanations and memory tips for every one of the 128 official questions.
   img = an English Wikipedia article title; the app shows that article's main picture.
   art = one of the app's own drawn diagrams (see ART in app.js). */
window.PATH = {
  units: [
    {
      id: 'ideas', n: 1, title: 'The Big Ideas', kicker: 'Principles of American Government',
      from: 1, to: 15, color: '#2B4C8C', cover: 'Scene at the Signing of the Constitution of the United States',
      goal: 'Why America is built the way it is: a republic, a Constitution, and rights that belong to the people.',
      story: [
        { img: 'Declaration of Independence (painting)', title: '1776: a bold idea', text: 'In 1776, thirteen colonies told the King of Britain they were done. The Declaration of Independence said all people are created equal, with rights to Life, Liberty, and the pursuit of Happiness.' },
        { img: 'Articles of Confederation', title: 'A first try that failed', text: 'The first plan for a national government, the Articles of Confederation, was too weak. It could not collect taxes or keep the states working together.' },
        { img: 'Scene at the Signing of the Constitution of the United States', title: '1787: the Constitution', text: 'So leaders met in Philadelphia and wrote the Constitution. It is the supreme law of the land. It forms the government, defines its powers, and protects the rights of the people.' },
        { art: 'wethepeople', title: '"We the People"', text: 'The Constitution starts with three words: We the People. Power comes from the people. That idea is called self-government, or popular sovereignty.' },
        { art: 'branches', title: 'Three branches', text: 'Power is split into three branches so no one part becomes too powerful. Each branch checks the others. This is called checks and balances.' },
        { img: 'United States Bill of Rights', title: 'Changing the rules', text: 'The Constitution can be changed with amendments. The first ten are the Bill of Rights. Today there are 27 amendments in total.' }
      ],
      videos: [
        { label: 'The Constitution in 5 minutes', q: 'US Constitution explained for kids short' },
        { label: 'Declaration of Independence explained', q: 'Declaration of Independence explained short video' },
        { label: 'Checks and balances', q: 'checks and balances explained animated' }
      ]
    },
    {
      id: 'congress', n: 2, title: 'Congress & the Three Branches', kicker: 'System of Government',
      from: 16, to: 28, color: '#1F7A6B', cover: 'United States Capitol',
      goal: 'Who makes the laws, how Congress is built, and why big and small states share power.',
      story: [
        { art: 'branches', title: 'Legislative, executive, judicial', text: 'Congress writes the laws. The President carries them out. The courts explain them. Legislative, executive, judicial.' },
        { img: 'United States Capitol', title: 'The Capitol', text: 'Congress meets in the Capitol in Washington, D.C. It has two parts: the Senate and the House of Representatives.' },
        { art: 'congress', title: '100 and 435', text: 'There are 100 senators, two from every state, and 435 voting members of the House. States with more people get more representatives.' },
        { img: 'Connecticut Compromise', title: 'The Great Compromise', text: 'Big states wanted power based on population. Small states wanted equal power. Roger Sherman of Connecticut proposed a deal that gave us both: an equal Senate and a House based on population.' },
        { art: 'terms', title: '6 years and 2 years', text: 'Senators serve six-year terms. House members serve only two years, so they follow public opinion more closely.' }
      ],
      videos: [
        { label: 'How Congress works', q: 'how does Congress work explained short' },
        { label: 'The Great Compromise', q: 'Great Compromise 1787 explained' },
        { label: 'Three branches of government', q: 'three branches of government explained animated' }
      ]
    },
    {
      id: 'president', n: 3, title: 'Your Lawmakers & the President', kicker: 'System of Government',
      from: 29, to: 40, color: '#8C2B3E', cover: 'White House',
      goal: 'Who represents you, who elects them, and how the presidency works.',
      story: [
        { art: 'district', title: 'Your district, your voice', text: 'Every state is divided into congressional districts. The citizens of each district elect one member of the House. All the citizens of a state elect its two senators.' },
        { img: 'White House', title: 'The White House', text: 'The President lives and works in the White House. A President is elected for four years.' },
        { img: 'Franklin D. Roosevelt', title: 'Only two terms', text: 'George Washington stepped down after two terms. Franklin Roosevelt was elected four times. So in 1951 the 22nd Amendment made two terms the limit, to keep any president from becoming too powerful.' },
        { img: 'Vice President of the United States', title: 'Next in line', text: 'If the President can no longer serve, the Vice President becomes President.' }
      ],
      videos: [
        { label: 'How a president is elected', q: 'how is the US president elected explained short' },
        { label: 'What does the House of Representatives do', q: 'House of Representatives explained short' }
      ]
    },
    {
      id: 'executive', n: 4, title: 'Powers of the President', kicker: 'System of Government',
      from: 41, to: 49, color: '#B5651D', cover: 'Cabinet of the United States',
      goal: 'What the President can do, who advises the President, and how the Electoral College works.',
      story: [
        { art: 'veto', title: 'Sign or veto', text: 'When Congress passes a bill, the President can sign it into law, or veto it. Congress can override a veto with a two-thirds vote. That is checks and balances in action.' },
        { img: 'President of the United States', title: 'Commander in Chief', text: 'The President is Commander in Chief of the military, the chief diplomat, and appoints federal judges.' },
        { img: 'Cabinet of the United States', title: 'The Cabinet', text: 'The President\'s Cabinet is a team of advisers: the Secretary of State, the Secretary of the Treasury, the Attorney General, and more.' },
        { art: 'electoral', title: 'The Electoral College', text: 'Americans vote for President state by state. Each state has electors equal to its senators plus representatives. 270 of 538 electoral votes wins. It is a compromise between a popular vote and a vote by Congress.' }
      ],
      videos: [
        { label: 'The Electoral College explained', q: 'Electoral College explained short animated' },
        { label: 'What does the Cabinet do', q: 'President\'s Cabinet explained short' }
      ]
    },
    {
      id: 'courts', n: 5, title: 'Courts & the States', kicker: 'System of Government',
      from: 50, to: 62, color: '#4B3F8C', cover: 'United States Supreme Court Building',
      goal: 'How the Supreme Court works, and how power is shared between the nation and the states.',
      story: [
        { img: 'United States Supreme Court Building', title: 'The highest court', text: 'The Supreme Court is the highest court in the United States. It has nine seats. A majority, usually five justices, decides a case.' },
        { art: 'scale', title: 'Is it constitutional?', text: 'The judicial branch reviews and explains laws, settles disputes, and decides if a law goes against the Constitution.' },
        { img: 'John Roberts', title: 'Justices serve for life', text: 'Justices are appointed for life, so they can be independent and decide cases without political pressure. The Chief Justice now is John Roberts.' },
        { art: 'federalism', title: 'Nation and states', text: 'Only the federal government can print money, declare war, or make treaties. Only states run schools, give driver\'s licenses, and approve zoning. The 10th Amendment says other powers belong to the states or the people.' }
      ],
      videos: [
        { label: 'How the Supreme Court works', q: 'how the Supreme Court works explained short' },
        { label: 'Federalism explained', q: 'federalism explained short animated' }
      ]
    },
    {
      id: 'rights', n: 6, title: 'Rights & Responsibilities', kicker: 'Rights and Responsibilities',
      from: 63, to: 72, color: '#C8102E', cover: 'Oath of Allegiance (United States)',
      goal: 'Your rights, the promises of new citizens, and the duties that come with citizenship.',
      story: [
        { img: 'Voting in the United States', title: 'Who can vote', text: 'Four amendments widened the vote: the 15th (any male citizen of any race), the 19th (women), the 24th (no poll tax), and the 26th (citizens 18 and older). Only citizens vote in federal elections, run for federal office, and serve on juries.' },
        { img: 'United States Bill of Rights', title: 'Rights for everyone', text: 'Everyone living in the United States has freedom of speech, religion, assembly, and to petition the government, and the right to bear arms.' },
        { img: 'Oath of Allegiance (United States)', title: 'Your Oath', text: 'At your ceremony you will promise to give up loyalty to other countries, defend the Constitution, obey the laws, and serve the nation if needed.' },
        { art: 'duties', title: 'Serving your country', text: 'Citizens take part by voting, paying taxes, serving on juries, and joining their community. Men 18 to 25 register with the Selective Service.' }
      ],
      videos: [
        { label: 'The Bill of Rights explained', q: 'Bill of Rights explained short animated' },
        { label: 'What happens at a naturalization ceremony', q: 'naturalization ceremony oath of allegiance' }
      ]
    },
    {
      id: 'revolution', n: 7, title: 'Colonies & Revolution', kicker: 'Colonial Period and Independence',
      from: 73, to: 81, color: '#7A4B2B', cover: 'Washington Crossing the Delaware',
      goal: 'Who lived here first, why the colonists came, and how they won independence.',
      story: [
        { img: 'Native Americans in the United States', title: 'The first Americans', text: 'American Indians, also called Native Americans, lived here for thousands of years before Europeans arrived.' },
        { img: 'Mayflower', title: 'Why the colonists came', text: 'Colonists crossed the ocean for freedom, religious freedom, economic opportunity, and to escape persecution. Africans were taken by force and sold as slaves.' },
        { img: 'Boston Tea Party', title: 'No taxation without representation', text: 'Britain taxed the colonies through the Stamp Act and the Tea Act, but the colonists had no vote in Parliament. In 1773 they dumped British tea into Boston Harbor.' },
        { img: 'Declaration of Independence (painting)', title: 'July 4, 1776', text: 'Thomas Jefferson wrote the Declaration of Independence. It was adopted on July 4, 1776. The Revolutionary War had already begun.' },
        { img: 'Washington Crossing the Delaware', title: 'The Revolutionary War', text: 'General George Washington crossed the icy Delaware River and won at Trenton. After Valley Forge and Saratoga, the British surrendered at Yorktown in 1781.' },
        { art: 'colonies', title: 'The 13 original states', text: 'New Hampshire, Massachusetts, Rhode Island, Connecticut, New York, New Jersey, Pennsylvania, Delaware, Maryland, Virginia, North Carolina, South Carolina, and Georgia.' }
      ],
      videos: [
        { label: 'The American Revolution in 5 minutes', q: 'American Revolution explained in 5 minutes' },
        { label: 'Boston Tea Party', q: 'Boston Tea Party explained short' },
        { label: 'The 13 colonies', q: '13 colonies explained short animated' }
      ]
    },
    {
      id: 'founders', n: 8, title: 'The Founders', kicker: 'Colonial Period and Independence',
      from: 82, to: 89, color: '#2B6B8C', cover: 'Constitutional Convention (United States)',
      goal: 'The people who built the country and what each one is famous for.',
      story: [
        { img: 'Independence Hall', title: 'Philadelphia, 1787', text: 'In 1787 delegates met at Independence Hall in Philadelphia and wrote the Constitution. George Washington was president of the convention.' },
        { img: 'The Federalist Papers', title: 'Selling the Constitution', text: 'Madison, Hamilton, and John Jay wrote the Federalist Papers under the name Publius. They helped people understand the Constitution and supported passing it.' },
        { img: 'Benjamin Franklin', title: 'Benjamin Franklin', text: 'Inventor, diplomat, the first Postmaster General, and founder of the first free public libraries. He also helped write the Declaration.' },
        { img: 'George Washington', title: 'George Washington', text: 'General of the Continental Army, the first President, and the Father of Our Country.' },
        { img: 'James Madison', title: 'James Madison', text: 'The Father of the Constitution and the fourth President. He led the country during the War of 1812.' },
        { img: 'Alexander Hamilton', title: 'Alexander Hamilton', text: 'Washington\'s aide in the war, the first Secretary of the Treasury, and the founder of the First Bank of the United States.' }
      ],
      videos: [
        { label: 'The Founding Fathers', q: 'Founding Fathers explained short' },
        { label: 'The Federalist Papers', q: 'Federalist Papers explained short' }
      ]
    },
    {
      id: 'civilwar', n: 9, title: 'Growth, Civil War & the Vote', kicker: 'The 1800s',
      from: 90, to: 99, color: '#5C5C5C', cover: 'Battle of Gettysburg',
      goal: 'How the country grew, why it split apart, and how it came back together.',
      story: [
        { img: 'Louisiana Purchase', title: '1803: the country doubles', text: 'President Jefferson bought the Louisiana Territory from France in 1803. It doubled the size of the United States.' },
        { img: 'War of 1812', title: 'Wars of the 1800s', text: 'The United States fought the War of 1812, the Mexican-American War, the Civil War, and the Spanish-American War.' },
        { img: 'Battle of Gettysburg', title: 'North against South', text: 'From 1861 to 1865 the North and the South fought the Civil War. Slavery was the central issue. It started at Fort Sumter and ended at Appomattox.' },
        { img: 'Emancipation Proclamation', title: 'The Emancipation Proclamation', text: 'In 1863 President Lincoln declared the slaves in the Confederate states free. The Civil War ended slavery.' },
        { img: 'Abraham Lincoln', title: 'Abraham Lincoln', text: 'The 16th President saved the Union, freed the slaves, and gave the Gettysburg Address. He was assassinated in 1865.' },
        { img: 'Susan B. Anthony', title: 'Rights after the war', text: 'The 14th Amendment made everyone born or naturalized here a citizen. The 15th Amendment, in 1870, gave all men the vote. Women like Susan B. Anthony kept fighting for theirs.' }
      ],
      videos: [
        { label: 'The Civil War in 5 minutes', q: 'Civil War explained in 5 minutes' },
        { label: 'Louisiana Purchase', q: 'Louisiana Purchase explained short' },
        { label: 'Abraham Lincoln biography', q: 'Abraham Lincoln short biography' }
      ]
    },
    {
      id: 'worldwars', n: 10, title: 'World Wars & Cold War', kicker: 'Recent American History',
      from: 100, to: 111, color: '#3D5A3A', cover: 'Attack on Pearl Harbor',
      goal: 'The 1900s: two world wars, the Great Depression, and the fight against communism.',
      story: [
        { img: 'World War I', title: 'World War I', text: 'The United States entered World War I in 1917 after Germany attacked American ships. It joined the Allies against the Central Powers.' },
        { img: 'Voting in the United States', title: '1920: women vote', text: 'After World War I, the 19th Amendment gave all women the right to vote, in 1920.' },
        { img: 'Wall Street Crash of 1929', title: 'The Great Depression', text: 'The stock market crashed in 1929. The Great Depression became the longest economic recession in modern history. Franklin Roosevelt was President.' },
        { img: 'Attack on Pearl Harbor', title: 'Pearl Harbor', text: 'On December 7, 1941, Japan bombed Pearl Harbor. The United States entered World War II against the Axis Powers: Germany, Italy, and Japan.' },
        { img: 'Dwight D. Eisenhower', title: 'Dwight Eisenhower', text: 'Eisenhower was a general in World War II, then the 34th President. He ended the Korean War and created the Interstate Highway System.' },
        { img: 'Cold War', title: 'The Cold War', text: 'After the war, the Soviet Union became the main rival. The United States feared communism and nuclear war, and fought in Korea and Vietnam to stop communism from spreading.' }
      ],
      videos: [
        { label: 'World War II in 5 minutes', q: 'World War II explained in 5 minutes' },
        { label: 'The Great Depression', q: 'Great Depression explained short' },
        { label: 'The Cold War', q: 'Cold War explained short animated' }
      ]
    },
    {
      id: 'modern', n: 11, title: 'Civil Rights to Today', kicker: 'Recent American History',
      from: 112, to: 118, color: '#6B2B8C', cover: 'Martin Luther King Jr.',
      goal: 'The civil rights movement, September 11, and the people and inventions that shaped America.',
      story: [
        { img: 'Civil rights movement', title: 'The civil rights movement', text: 'In the 1950s and 1960s, Americans fought to end racial discrimination.' },
        { img: 'Martin Luther King Jr.', title: 'Martin Luther King, Jr.', text: 'Dr. King worked for equality for all Americans. He dreamed that people would not be judged by the color of their skin, but by the content of their character.' },
        { img: 'Gulf War', title: 'The Gulf War', text: 'In 1991 the United States led a coalition to force the Iraqi military out of Kuwait.' },
        { img: 'September 11 attacks', title: 'September 11, 2001', text: 'Terrorists took over four planes. Two hit the World Trade Center in New York, one hit the Pentagon, and one crashed in a field in Pennsylvania. The War on Terror followed, in Afghanistan and Iraq.' },
        { img: 'Apollo 11', title: 'American innovation', text: 'The light bulb, the airplane, the assembly line, skyscrapers, the integrated circuit, and the landing on the moon in 1969.' }
      ],
      videos: [
        { label: 'Martin Luther King Jr. biography', q: 'Martin Luther King Jr short biography' },
        { label: 'The civil rights movement', q: 'civil rights movement explained short' }
      ]
    },
    {
      id: 'symbols', n: 12, title: 'Symbols & Holidays', kicker: 'Symbols and Holidays',
      from: 119, to: 128, color: '#0F3460', cover: 'Statue of Liberty',
      goal: 'The flag, the anthem, the motto, and the holidays every American knows.',
      story: [
        { img: 'Washington, D.C.', title: 'The capital', text: 'Washington, D.C. is the capital of the United States.' },
        { img: 'Statue of Liberty', title: 'Lady Liberty', text: 'The Statue of Liberty stands on Liberty Island in New York Harbor. It was a gift from France in 1886.' },
        { art: 'flag', title: 'Stars and stripes', text: 'The flag has 13 stripes for the 13 original colonies, and 50 stars, one for each state.' },
        { img: 'The Star-Spangled Banner', title: 'The national anthem', text: 'The Star-Spangled Banner was written by Francis Scott Key in 1814, during the War of 1812.' },
        { art: 'motto', title: 'E Pluribus Unum', text: 'The nation\'s first motto, E Pluribus Unum, means out of many, one.' },
        { img: 'Independence Day (United States)', title: 'National holidays', text: 'Independence Day is the country\'s birthday. Memorial Day honors soldiers who died in service. Veterans Day honors everyone who served.' }
      ],
      videos: [
        { label: 'History of the American flag', q: 'history of the American flag short' },
        { label: 'Star-Spangled Banner story', q: 'story of the Star-Spangled Banner short' }
      ]
    }
  ],

  /* Per question: e = plain-English explanation, t = memory tip, img = picture for the card. */
  explain: {
    1: { e: 'A republic means the people elect representatives to make decisions for them. "Federal" means power is shared between the national government and the states.', t: 'Say "Republic". It is the shortest correct answer.', img: 'United States Capitol' },
    2: { e: 'The Constitution is above every other law. Any law, federal or state, that goes against it can be struck down by the courts.', t: 'Supreme = highest. The highest law is the Constitution.', img: 'Constitution of the United States' },
    3: { e: 'The Constitution is like the instruction manual for the government: it creates it, says what each part can do, and protects the people\'s rights.', t: 'Remember: "It forms the government."' },
    4: { e: 'The power of government comes from the people, not from a king. Citizens choose their leaders and agree to be governed.', t: 'We the People = the people govern themselves.' },
    5: { e: 'An amendment is a change or addition. It needs two-thirds of Congress and three-fourths of the states, so it is hard on purpose.', t: 'Amend = change.' },
    6: { e: 'The first ten amendments list the basic rights of everyone living in the U.S.: speech, religion, a fair trial, and more.', t: 'Bill of Rights protects rights. The answer is in the name.', img: 'United States Bill of Rights' },
    7: { e: 'Since 1789 the Constitution has been changed 27 times. The first ten (1791) are the Bill of Rights; the newest, the 27th, was ratified in 1992.', t: '27: think "2 and 7 make 9, like the nine Supreme Court seats."' },
    8: { e: 'It announced that the colonies were free from Britain and stated a powerful idea: all people are created equal and have rights no government can take away.', t: 'Say: "It says America is free from British control."', img: 'Declaration of Independence (painting)' },
    9: { e: 'Adopted July 4, 1776, the Declaration of Independence told the world the 13 colonies were now independent states.', t: 'Free from Britain = independence = Declaration of Independence.' },
    10: { e: 'Both documents are built on liberty and equality: people are born free and equal, and government is limited and comes from the people.', t: 'Two words: Equality and Liberty.' },
    11: { e: 'Jefferson wrote that all people have "unalienable rights" including Life, Liberty, and the pursuit of Happiness. That line is from the Declaration, not the Constitution.', t: 'Happiness was declared in 1776: Declaration.' },
    12: { e: 'In capitalism, people and private businesses own property and decide what to make and sell. Prices are set mostly by the free market.', t: 'Capitalism or free market economy.' },
    13: { e: 'Everyone must follow the law, including the President, Congress, and the government itself. No one is above the law.', t: 'Say: "No one is above the law."' },
    14: { e: 'The framers learned from earlier documents: the Declaration, the weak Articles of Confederation, colonial charters like the Mayflower Compact, and even the Iroquois Great Law of Peace.', t: 'Easiest: "Declaration of Independence."', img: 'Articles of Confederation' },
    15: { e: 'Splitting power lets each branch check the others, so no one person or group can take total control.', t: 'Say: "So one part does not become too powerful."' },
    16: { e: 'Legislative makes laws (Congress), executive carries them out (President), judicial explains them (courts).', t: 'L-E-J: Laws, Enforce, Judge.' },
    17: { e: 'The President leads the executive branch, which enforces the laws and runs the federal departments and agencies.', t: 'President = executive. "Execute" means carry out.' },
    18: { e: 'Congress, the legislative branch, writes and passes federal laws.', t: 'Legislate = make laws = Congress.', img: 'United States Capitol' },
    19: { e: 'Congress is "bicameral": two chambers. The Senate has 100 members, the House has 435 voting members.', t: 'Senate and House.' },
    20: { e: 'Congress writes laws, declares war, and controls the money: it makes the federal budget and sets taxes.', t: 'Say: "Writes laws."' },
    21: { e: '50 states times 2 senators each = 100 senators.', t: '50 x 2 = 100.', img: 'United States Senate' },
    22: { e: 'Senators serve six years. Elections are staggered, so about one-third of the Senate is elected every two years.', t: 'Senator = Six (both start with S).' },
    23: { e: 'Each state elects two senators. Pick your state in Settings and the app shows your senators here.', t: 'You only need to name one of them.' },
    24: { e: 'The number has been fixed at 435 since 1913. Seats are divided among the states by population after each census.', t: '4-3-5: count down "4, 3" then jump to "5".', img: 'United States House of Representatives' },
    25: { e: 'House members are elected every two years, in every even-numbered year.', t: 'House = two years. Short and frequent.' },
    26: { e: 'Because they face voters every two years, House members have to stay close to what people in their district want.', t: 'Say: "To more closely follow public opinion."' },
    27: { e: 'Every state, big or small, has exactly two senators.', t: 'Two senators per state.' },
    28: { e: 'At the 1787 Convention small states feared big states would control everything. The Great Compromise gave every state equal votes in the Senate.', t: 'Say: "Equal representation."', img: 'Connecticut Compromise' },
    29: { e: 'Your representative is elected by the citizens of your congressional district. Pick your state and district in Settings to see the name.', t: 'Not sure of your district? Search your ZIP code at house.gov.' },
    30: { e: 'The Speaker leads the House of Representatives and is second in line to become President after the Vice President.', t: 'The name can change. Check uscis.gov/citizenship/testupdates before your interview.' },
    31: { e: 'A senator represents everyone in the whole state.', t: 'Senator = the whole state.' },
    32: { e: 'Since the 17th Amendment (1913), the citizens of each state vote directly for their senators.', t: 'Citizens from their state.' },
    33: { e: 'A representative speaks for the people of one congressional district, a smaller area of the state.', t: 'Representative = the district.' },
    34: { e: 'Citizens who live in that congressional district elect their representative.', t: 'Citizens from their district.' },
    35: { e: 'House seats are divided by population. California has about 52 representatives; states with few people, like Wyoming, have just 1.', t: 'Say: "Because of the state\'s population."' },
    36: { e: 'Presidential elections happen every four years, on the Tuesday after the first Monday in November.', t: '4 years. Same as the Olympics.' },
    37: { e: 'Washington chose to serve only two terms, and presidents followed his example until Franklin Roosevelt won four. The 22nd Amendment (1951) made two terms the law.', t: '22nd Amendment = 2 terms. Two 2s.' },
    38: { e: 'The current President of the United States.', t: 'Last name is enough.', img: 'President of the United States' },
    39: { e: 'The Vice President is first in line to become President and also presides over the Senate.', t: 'Last name is enough.' },
    40: { e: 'The Vice President takes over if the President dies, resigns, or cannot serve. Then comes the Speaker of the House.', t: 'The Vice President.' },
    41: { e: 'The President signs or vetoes bills, enforces laws, leads the military, handles relations with other countries, and appoints federal judges.', t: 'Say: "Signs bills into law."' },
    42: { e: 'The Constitution puts a civilian, the President, in charge of the armed forces.', t: 'Commander in Chief = the President.' },
    43: { e: 'After Congress passes a bill, it becomes law when the President signs it.', t: 'The President.' },
    44: { e: 'A veto is the President\'s "no." Congress can still pass the law with a two-thirds vote in both chambers.', t: 'Veto = Latin for "I forbid". The President.' },
    45: { e: 'The President nominates federal judges, and the Senate must confirm them.', t: 'The President (with the Senate\'s approval).' },
    46: { e: 'The executive branch includes the President, the Cabinet, and federal departments and agencies like the FBI or the EPA.', t: 'Say: "The Cabinet."' },
    47: { e: 'Cabinet members run the big federal departments and advise the President.', t: 'Cabinet advises.', img: 'Cabinet of the United States' },
    48: { e: 'The Cabinet includes the Vice President and the heads of the executive departments, like the Secretary of State and the Attorney General.', t: 'Easiest pair: "Secretary of State and Attorney General."' },
    49: { e: 'Voters in each state choose electors, and the electors officially elect the President. 270 of 538 electoral votes wins.', t: 'Say: "It decides who is elected president."', img: 'Electoral College (United States)' },
    50: { e: 'The judicial branch is the Supreme Court and the other federal courts.', t: 'Supreme Court.' },
    51: { e: 'Courts review and explain laws, settle disagreements about the law, and can strike down laws that go against the Constitution (judicial review).', t: 'Say: "Reviews laws."' },
    52: { e: 'The Supreme Court is the final word on what the Constitution means.', t: 'Highest = Supreme.', img: 'Supreme Court of the United States' },
    53: { e: 'Nine justices: one Chief Justice and eight associate justices. The number has been nine since 1869.', t: '9 seats.' },
    54: { e: 'A majority of the nine justices, 5, decides a case.', t: '5 is the majority of 9.' },
    55: { e: 'Federal judges hold their jobs "during good behavior", which means for life unless they retire, resign, or are removed.', t: 'For life.' },
    56: { e: 'Without elections to win, justices can decide cases fairly, without political pressure.', t: 'Say: "To be independent."' },
    57: { e: 'The Chief Justice leads the Supreme Court. John G. Roberts, Jr. has been Chief Justice since 2005.', t: 'Roberts.', img: 'John Roberts' },
    58: { e: 'Some powers belong only to the national government: printing money, minting coins, declaring war, creating an army, and making treaties.', t: 'Say: "Print money."' },
    59: { e: 'States control schools, police and fire protection, driver\'s licenses, and zoning.', t: 'Say: "Give a driver\'s license." You got yours from your state.' },
    60: { e: 'The 10th Amendment says powers not given to the federal government belong to the states or the people.', t: 'Powers not given to the federal government belong to the states or the people.' },
    61: { e: 'Your state\'s governor leads the state\'s executive branch. Pick your state in Settings.', t: 'D.C. has no governor.' },
    62: { e: 'Each state has its own capital city where the state government meets. Pick your state in Settings.', t: 'Pick your state in Settings.' },
    63: { e: 'Four amendments expanded voting: 15th (1870, men of any race), 19th (1920, women), 24th (1964, no poll tax), 26th (1971, age 18).', t: 'Easiest: "Citizens 18 and older can vote."', img: 'Voting in the United States' },
    64: { e: 'Voting in federal elections, running for federal office, and serving on a federal jury are only for U.S. citizens.', t: 'Citizens.' },
    65: { e: 'The First and Second Amendments protect these rights for everyone in the country, not only citizens.', t: 'Speech, religion, assembly.', img: 'United States Bill of Rights' },
    66: { e: '"I pledge allegiance to the flag of the United States of America, and to the republic for which it stands..."', t: 'The flag.', img: 'Pledge of Allegiance' },
    67: { e: 'In the Oath of Allegiance new citizens promise to give up loyalty to other countries, defend the Constitution, obey U.S. laws, and serve the nation if needed.', t: 'Say: "Obey the laws, and be loyal to the United States."', img: 'Oath of Allegiance (United States)' },
    68: { e: 'You can be born a citizen in the U.S., become one through naturalization (like you are doing), or derive it from citizen parents.', t: 'Say: "Naturalize."' },
    69: { e: 'Civic participation means taking part in community and government life: voting, joining a group, contacting officials, helping a campaign.', t: 'Say: "Vote and join a community group."' },
    70: { e: 'Americans serve by voting, paying taxes, obeying the law, joining the military, or working in government.', t: 'Say: "Vote."' },
    71: { e: 'Federal taxes are required by law (the 16th Amendment allows an income tax) and pay for the federal government.', t: 'Say: "Required by law."' },
    72: { e: 'The Selective Service keeps a list of men who could be called if a draft is ever needed. Registering is required by law.', t: 'Say: "Required by law."', img: 'Selective Service System' },
    73: { e: 'Colonists came for freedom, religious freedom, economic opportunity, and to escape persecution.', t: 'Say: "Freedom."', img: 'Mayflower' },
    74: { e: 'American Indians, also called Native Americans, lived across the continent for thousands of years before Europeans came.', t: 'American Indians.', img: 'Native Americans in the United States' },
    75: { e: 'Millions of Africans were captured, shipped across the Atlantic, and sold into slavery.', t: 'Africans.', img: 'Atlantic slave trade' },
    76: { e: 'The American Revolution (1775-1783), also called the Revolutionary War or the War for Independence.', t: 'Revolution = independence.', img: 'American Revolutionary War' },
    77: { e: 'The colonists were taxed by a Parliament where they had no vote: "taxation without representation." The Stamp Act, Tea Act, and Boston Massacre pushed them toward war.', t: 'Say: "Taxation without representation."', img: 'Boston Tea Party' },
    78: { e: 'Thomas Jefferson wrote the first draft in 1776, when he was 33 years old.', t: 'Jefferson.', img: 'Thomas Jefferson' },
    79: { e: 'The Continental Congress adopted the Declaration on July 4, 1776. That is why the Fourth of July is Independence Day.', t: 'July 4, 1776.' },
    80: { e: 'Key moments: Bunker Hill (1775), the Declaration (1776), crossing the Delaware (1776), Saratoga (1777), Valley Forge (1777-78), Yorktown (1781).', t: 'Say: "Yorktown." That is where the British surrendered.', img: 'Siege of Yorktown' },
    81: { e: 'The 13 original states were along the Atlantic coast. Start from the north: New Hampshire, Massachusetts, Rhode Island, Connecticut, New York...', t: 'Learn five: New York, New Jersey, Pennsylvania, Virginia, Georgia.' },
    82: { e: 'The Constitution was written in Philadelphia in the summer of 1787 and went into effect in 1789.', t: '1787 = Constitution. 1776 = Declaration.', img: 'Constitutional Convention (United States)' },
    83: { e: 'Madison, Hamilton, and John Jay wrote 85 essays under the shared pen name "Publius".', t: 'Say: "Madison."', img: 'The Federalist Papers' },
    84: { e: 'The essays explained the new Constitution and argued for passing it, especially in New York.', t: 'Say: "They supported passing the Constitution."' },
    85: { e: 'Franklin was an inventor (the lightning rod, bifocals), a diplomat in France, the first Postmaster General, and founder of the first free public libraries.', t: 'Say: "Inventor."', img: 'Benjamin Franklin' },
    86: { e: 'Washington led the Continental Army, presided over the Constitutional Convention, and became the first President.', t: 'Say: "First president."', img: 'George Washington' },
    87: { e: 'Jefferson wrote the Declaration, was the third President, and doubled the country\'s size with the Louisiana Purchase.', t: 'Say: "Writer of the Declaration of Independence."', img: 'Thomas Jefferson' },
    88: { e: 'Madison drafted much of the Constitution and the Bill of Rights, and was the fourth President during the War of 1812.', t: 'Say: "Father of the Constitution."', img: 'James Madison' },
    89: { e: 'Hamilton was Washington\'s aide in the war, the first Secretary of the Treasury, and created the First Bank of the United States. He is on the $10 bill.', t: 'Say: "First Secretary of the Treasury." He is on the $10.', img: 'Alexander Hamilton' },
    90: { e: 'In 1803 the U.S. bought the Louisiana Territory from France for about $15 million, doubling the nation\'s size.', t: 'Louisiana.', img: 'Louisiana Purchase' },
    91: { e: 'The 1800s wars: the War of 1812, the Mexican-American War (1846-48), the Civil War (1861-65), and the Spanish-American War (1898).', t: 'Say: "Civil War."' },
    92: { e: 'The Civil War (1861-1865) was fought between the Northern states (the Union) and the Southern states (the Confederacy).', t: 'The Civil War.', img: 'American Civil War' },
    93: { e: 'It began at Fort Sumter in 1861. Gettysburg (1863) was a turning point. Lee surrendered at Appomattox in 1865, and Lincoln was assassinated days later.', t: 'Say: "Gettysburg."', img: 'Battle of Gettysburg' },
    94: { e: 'Lincoln was the 16th President. He led the nation through the Civil War, preserved the Union, freed the slaves, and gave the Gettysburg Address.', t: 'Say: "Freed the slaves."', img: 'Abraham Lincoln' },
    95: { e: 'Issued on January 1, 1863, it freed the slaves in the Confederate states.', t: 'Freed the slaves.', img: 'Emancipation Proclamation' },
    96: { e: 'The Union victory in the Civil War, and the 13th Amendment in 1865, ended slavery.', t: 'The Civil War.' },
    97: { e: 'The 14th Amendment (1868) says anyone born or naturalized in the U.S. is a citizen and guarantees equal protection of the laws.', t: '14th = citizenship. You will be a citizen by the 14th.', img: 'Fourteenth Amendment to the United States Constitution' },
    98: { e: 'The 15th Amendment (1870), during Reconstruction after the Civil War, said no man can be denied the vote because of his race.', t: 'Say: "15th Amendment."' },
    99: { e: 'Susan B. Anthony, Elizabeth Cady Stanton, Sojourner Truth, Harriet Tubman, Lucretia Mott, and Lucy Stone led the fight for women\'s rights.', t: 'Say: "Susan B. Anthony."', img: 'Susan B. Anthony' },
    100: { e: 'In the 1900s: World War I, World War II, the Korean War, the Vietnam War, and the Gulf War.', t: 'Say: "World War II."' },
    101: { e: 'German submarines sank American ships, so in 1917 the U.S. joined the Allies (Britain, France, Italy, Russia).', t: 'Say: "Because Germany attacked U.S. ships."', img: 'World War I' },
    102: { e: 'The 19th Amendment, ratified in 1920 right after World War I, gave women the right to vote.', t: '19th Amendment, 1920. 19 and 1920 look alike.', img: 'Voting in the United States' },
    103: { e: 'A huge economic collapse in the 1930s: banks failed and about one in four workers lost their job.', t: 'Say: "The longest economic recession in modern history."', img: 'Great Depression' },
    104: { e: 'It started with the stock market crash in October 1929.', t: '1929 stock market crash.', img: 'Wall Street Crash of 1929' },
    105: { e: 'Franklin D. Roosevelt (FDR) was elected four times and led the country from 1933 to 1945.', t: 'Roosevelt.', img: 'Franklin D. Roosevelt' },
    106: { e: 'Japan bombed the U.S. naval base at Pearl Harbor, Hawaii, on December 7, 1941. The U.S. joined the Allies against the Axis.', t: 'Pearl Harbor.', img: 'Attack on Pearl Harbor' },
    107: { e: 'Eisenhower commanded the Allied forces in Europe in World War II, then served as the 34th President (1953-1961).', t: 'Say: "General during World War II."', img: 'Dwight D. Eisenhower' },
    108: { e: 'The Cold War (about 1947-1991) was a long rivalry with the Soviet Union, without direct war between the two.', t: 'Soviet Union.', img: 'Cold War' },
    109: { e: 'The U.S. worried about the spread of communism and the danger of nuclear war.', t: 'Communism.' },
    110: { e: 'In 1950 communist North Korea invaded South Korea. The U.S. fought to stop the spread of communism.', t: 'Korea and Vietnam have the same answer: stop communism.', img: 'Korean War' },
    111: { e: 'The U.S. fought in Vietnam to stop communist North Vietnam from taking over South Vietnam.', t: 'Same as Korea: to stop the spread of communism.', img: 'Vietnam War' },
    112: { e: 'In the 1950s and 1960s, the movement fought to end racial discrimination and segregation, leading to the Civil Rights Act of 1964.', t: 'Fought to end racial discrimination.', img: 'Civil rights movement' },
    113: { e: 'Dr. King led peaceful protests for civil rights and gave the "I Have a Dream" speech in 1963.', t: 'Say: "Fought for civil rights."', img: 'Martin Luther King Jr.' },
    114: { e: 'In 1990 Iraq invaded Kuwait. In 1991 the U.S. led a coalition that forced the Iraqi military out.', t: 'Kuwait.', img: 'Gulf War' },
    115: { e: 'Terrorists hijacked four planes: two hit the World Trade Center, one hit the Pentagon, and one crashed in Pennsylvania. Nearly 3,000 people died.', t: 'Say: "Terrorists attacked the United States."', img: 'September 11 attacks' },
    116: { e: 'After 9/11 the U.S. fought the War on Terror, including the wars in Afghanistan and Iraq.', t: 'Say: "War in Afghanistan."', img: 'War in Afghanistan (2001–2021)' },
    117: { e: 'There are more than 570 federally recognized tribes, including the Cherokee, Navajo, Sioux, Apache, and Seminole.', t: 'Say: "Cherokee" or "Navajo."', img: 'Cherokee' },
    118: { e: 'America gave the world the light bulb, the airplane, the assembly line, skyscrapers, the integrated circuit, and the moon landing.', t: 'Say: "The light bulb."', img: 'Apollo 11' },
    119: { e: 'Washington, D.C. (District of Columbia) has been the capital since 1800. It is not part of any state.', t: 'Washington, D.C.', img: 'Washington, D.C.' },
    120: { e: 'The Statue of Liberty stands on Liberty Island in New York Harbor. It was a gift from France in 1886.', t: 'New York.', img: 'Statue of Liberty' },
    121: { e: 'The 13 red and white stripes stand for the 13 original colonies.', t: '13 stripes = 13 colonies.', img: 'Flag of the United States' },
    122: { e: 'One star for each of the 50 states. The 50-star flag has been used since Hawaii became a state in 1959.', t: '50 stars = 50 states.' },
    123: { e: 'Francis Scott Key wrote it in 1814 after watching the British attack Fort McHenry. It became the anthem in 1931.', t: 'The Star-Spangled Banner.', img: 'The Star-Spangled Banner' },
    124: { e: 'Latin for "Out of many, one": many states and many peoples become one nation. It is on the Great Seal and on coins.', t: 'Out of many, one.', img: 'E pluribus unum' },
    125: { e: 'July 4th celebrates the adoption of the Declaration of Independence in 1776: the country\'s birthday.', t: 'The country\'s birthday.', img: 'Independence Day (United States)' },
    126: { e: 'Federal holidays include New Year\'s Day, MLK Day, Presidents Day, Memorial Day, Juneteenth, Independence Day, Labor Day, Columbus Day, Veterans Day, Thanksgiving, and Christmas.', t: 'Say: "Thanksgiving, Christmas, Independence Day."' },
    127: { e: 'Memorial Day, the last Monday of May, honors soldiers who died in military service.', t: 'Memorial = remember those who died.', img: 'Memorial Day' },
    128: { e: 'Veterans Day, November 11, honors everyone who has served in the U.S. military.', t: 'Veterans = everyone who served.', img: 'Veterans Day' }
  }
};
