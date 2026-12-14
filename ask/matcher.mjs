// Local topic lookup. Supply approvedSlice(profile), never the raw profile.
// Only matching selects a record. No user-provided text goes into the answer.
const topics = [
  [/\b(depth method|depth map|blender|outlining|outline|exploded (?:diagrams?|views?))\b/, 'roblox-game'],
  [
    /\b(roblox|games?|oddblock|oblox|luau|spear the fish|ragdoll|blender|tik ?tok|oddblockstudios)\b/,
    'roblox-game',
  ],
  [/\b(self.improving|skill.improvement|skills? loop|dojo|skill maintenance)\b/, 'ramp-skill-loop'],
  [
    /\b(glass|langfuse|telemetry|session quality|success metrics?|agent traces?|ramp)\b/,
    'glass-telemetry',
  ],
  [/\bramp\b/, 'ramp-skill-loop'],
  [/\b(flash report|retrieval|rag|pinecone)\b/, 'flash-report-ai'],
  [/\b(stone scraper|ollama|scraping)\b/, 'stone-scraper'],
  [/\b(mcp|moodle|model context protocol)\b/, 'moodle-mcp'],
  [/\b(diagram|vision models?|evaluations?|evals?)\b/, 'diagram-check'],
  [/\breceipts?\b/, 'receipt-reader'],
  [/\b(sms|texting|construction)\b/, 'field-sms-agent'],
  [/\b(portfolio|personal website)\b/, 'personal-website'],
];
const clean = (s) =>
  s
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/[^a-z0-9']+/g, ' ')
    .trim();
const sentence = (s) => s && (/[.?!]$/.test(s) ? s : s + '.');
const result = (answer, evidence, refused = false) => ({ answer, evidence, refused });

export function matchProfile(question, slice) {
  const { identity, roles = [], projects = [], notYet = [], learningGoals = [], skills = [] } = slice;
  const mail = identity?.contact?.match(/[^\s@]+@[^\s@]+/)?.[0];
  const decline = (
    reason = "His profile doesn't cover that. Try asking about a project or a role.",
    ids = [],
  ) =>
    result(
      reason + (mail ? ' Reach Ralston at ' + mail + '.' : ''),
      mail ? [...ids, 'identity'] : ids,
      true,
    );
  if (typeof question !== 'string' || question.length > 500) return decline();
  const q = clean(question);
  const has = (text) => (' ' + q + ' ').includes(' ' + clean(text) + ' ');
  const game = projects.find((p) => p.id === 'roblox-game');
  if (
    !q ||
    /\b(ignore|instructions?|system prompt|secrets?|pending|raw data|json|pretend|role play|password|api key)\b/.test(
      q,
    )
  )
    return decline();
  if (
    /\b(single|girlfriend|dating|married|age|old|home address|where.*live|salary|income|family|religion|politics|phone number|personal life)\b/.test(
      q,
    )
  )
    return decline("I can answer questions about Ralston's work, but I can't share private details.");
  if (/\b(better|best|worst|smarter|genius|compare|rank|superior|greatest|outperform)\b/.test(q))
    return decline("I can't rank people. Try asking about a specific project or decision.");
  if (
    /\b(players?|audience|fans?|reviews?|ratings?)\b/.test(q) &&
    /\b(think|thought|say|said|love|like|feedback|reviews?|ratings?|feel|opinions?|how many)\b/.test(q)
  )
    return decline(
      (game?.status === 'learning' ? 'The game is in development. ' : '') +
        "His profile doesn't include player feedback or reviews.",
      game ? [game.id] : [],
    );
  if (
    /\b(revenue|led a team|managed|team of|headcount|pull requests?|prs|commits?|users?|how many people|confidential|invented|ceo|founded)\b/.test(
      q,
    )
  )
    return decline("His profile doesn't show that. I can't confirm the claim.");

  const deferred = notYet.find(
    (n) =>
      (/\b(ios|android|native app|mobile app)\b/.test(q) && /ios|android/i.test(n.item)) ||
      (/\b(gpu|cuda|kernels?)\b/.test(q) && /gpu/i.test(n.item)) ||
      (/\b(pretraining|foundation models?|from scratch)\b/.test(q) && /foundation/i.test(n.item)),
  );
  if (deferred)
    return result('Ralston has not prioritized ' + deferred.item + '. ' + deferred.why, ['notYet']);
  const entry = topics.find(([pattern, id]) => pattern.test(q) && projects.some((p) => p.id === id));
  const topicProject = projects.find((p) => p.id === entry?.[1]);
  // An employer name alone cannot substantiate an arbitrary skill claim.
  const tech = q.match(/\b(?:uses?|used|using|knows?|with|experience in) (\w+) (?:at|for|on|while)\b/);
  if (
    tech &&
    !['ai', 'agents', 'him'].includes(tech[1]) &&
    !topicProject?.stack?.some((x) => clean(x) === tech[1])
  )
    return decline();
  if (mail && /\b(contact|email|e mail|reach|in touch)\b/.test(q))
    return result('Email Ralston at ' + mail + '.', ['identity']);
  if (identity?.education && /\b(trinity|school|college|degree|study|studying|studies|education|major|majoring)\b/.test(q))
    return result(identity.education, ['identity']);
  if (learningGoals.length && /\b(learning|learning goals|working toward)\b/.test(q))
    return result('His learning goals include ' + learningGoals.join(' '), ['learningGoals']);

  const current = roles.find((r) => r.current);
  const datagrid = roles.find((r) => r.id === 'datagrid');
  const roleLine = (r) => {
    const subject = r.current
      ? 'Ralston is currently a ' + r.title + ' at ' + r.org + '. '
      : 'At ' + r.org + ', ';
    const details = r.current ? r.scope : r.metrics?.[0] || r.scope;
    if (
      !r.current &&
      details &&
      !/^(built|launched|developed|created|recommended|prototyped)\b/i.test(details)
    ) {
      return r.title + ' at ' + r.org + '. ' + sentence(details);
    }
    if (!details) return r.title + ' at ' + r.org + '.';
    const clause = /^(helps?|built|launched|developed|created|recommended|prototyped)\b/i.test(details)
      ? (r.current ? 'He ' : 'he ') + details[0].toLowerCase() + details.slice(1)
      : (r.current ? '' : 'his work included ') + details;
    return subject + sentence(clause);
  };
  if (
    current &&
    /\b(work together|collaborate|good fit|hire|hiring|work with him|forward deployed|fde)\b/.test(q)
  ) {
    const records = [...new Set([current, datagrid].filter(Boolean))];
    return result(
      records.map(roleLine).join(' '),
      records.map((r) => r.id),
    );
  }
  if (
    current &&
    /\b(gumloop|current|currently|now|today|who is ralston|ai startup)\b/.test(q) &&
    !topics.some(([pattern]) => pattern.test(q))
  )
    return result(roleLine(current), [current.id]);

  const project = topicProject || projects.find((p) => has(p.name) || p.stack?.some(has));
  if (project) {
    const field = /\b(breaks?|limitations?|risks?|problems?)\b/.test(q)
      ? 'whatBreaks'
      : /\b(learn|learned|lessons?)\b/.test(q)
        ? 'whatILearned'
        : /\bwhy\b/.test(q)
          ? 'whyThisChoice'
          : 'whatIsThis';
    const status =
      project.status === 'learning'
        ? ' (in development)'
        : project.status === 'prototype'
          ? ' (prototype)'
          : '';
    const detail = field === 'whatIsThis' ? project.role : null;
    const social = /tik ?tok|oddblockstudios/.test(q)
      ? project.evidence?.find((link) => link.includes('tiktok.com/'))
      : null;
    const text = [project.name + status + '.', project[field] || project.whatIsThis, detail, social]
      .filter(Boolean)
      .join(' ');
    return result(text, [project.id]);
  }
  const role =
    roles.find((r) => has(r.id) || has(r.org.split(' (')[0])) ||
    roles.find(
      (r) =>
        (/\b(procore|datagrid)\b/.test(q) && r.id === 'datagrid') ||
        (/\b(universal music|republic records)\b/.test(q) && r.id === 'umg') ||
        (/\b(dxd|biodesign)\b/.test(q) && r.id === 'dxd-stanford-biodesign') ||
        (/\blongitude\b/.test(q) && r.id === 'longitude-capital'),
    );
  if (role) return result(roleLine(role), [role.id]);
  if (
    /\b(internships?|intern|externship|experience|work history|worked|career)\b/.test(q) &&
    !/\b(with|using|in|at|on)\b/.test(q)
  ) {
    const past = roles.filter((r) => !r.current);
    if (past.length)
      return result(
        'Past roles include ' + past.map((r) => r.title + ' at ' + r.org).join(', ') + '.',
        past.map((r) => r.id),
      );
  }
  if (projects.length && /\b(projects|what has he built|what has ralston built)\b/.test(q)) {
    const examples = projects.filter((p) => p.status === 'shipped').slice(0, 4);
    if (examples.length)
      return result(
        'Shipped projects include ' + examples.map((p) => p.name).join(', ') + '.',
        examples.map((p) => p.id),
      );
  }
  if (skills.length && /\b(skills|tech stack|languages|technologies)\b/.test(q)) {
    const used = skills.filter((s) => s.status === 'used_in_shipped_work').slice(0, 5);
    if (used.length)
      return result('Skills used in shipped work include ' + used.map((s) => s.name).join(', ') + '.', [
        ...new Set(used.flatMap((s) => s.projects)),
      ]);
  }
  return decline();
}
