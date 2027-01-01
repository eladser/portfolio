// Three career chapters — used by the scroll hero. Numbers/dates/stacks are real (see CV).
// Code snippets are the *kind of code* he actually wrote in each chapter, not invented.

// How far you scroll through the pinned hero. Lives here because Portfolio needs the
// same number for its fast-scroll detector and the hero itself is lazy-loaded.
// 310 film frames at about 14px each.
export const HERO_PIN_DISTANCE = 4200;

export const CAREER = [
  {
    id: 'elbit',
    org: 'ELBIT SYSTEMS',
    years: '2014–18',
    yearStart: 2014,
    role: 'simulator instructor stations',
    detail: 'instructor consoles, WPF apps',
    stack: ['C#', 'C++', 'Java', 'WPF', 'WCF'],
    snippet: [
      'public static readonly DependencyProperty',
      '    StateProperty = DependencyProperty.Register(',
      '        nameof(State),',
      '        typeof(SimState),',
      '        typeof(InstructorPanel),',
      '        new PropertyMetadata(SimState.Idle, OnStateChanged));',
    ],
  },
  {
    id: 'kla',
    org: 'KLA · CPG DIVISION',
    years: '2019–24',
    yearStart: 2019,
    role: 'cleanroom fab tools',
    detail: 'worldwide field support',
    stack: ['C#', '.NET', 'Blazor', 'Angular', 'Python', 'SQL Server', 'Mongo'],
    snippet: [
      '@inject IHubContext<ToolHub> hub',
      '',
      'await hub.Clients',
      '    .Group($"fab-{fabId}")',
      '    .SendAsync("WaferLoaded", waferId, ct);',
    ],
  },
  {
    id: 'wem',
    org: 'WEM ENERGY',
    years: '2025–present',
    yearStart: 2025,
    role: 'VP R&D',
    detail: 'leads 2 engineers · LLM integration work',
    stack: ['C# microservices', 'React/TS', 'PostgreSQL', 'Terraform', 'AWS', 'Claude/Gemini'],
    snippet: [
      'await using var tx = await db.Database.BeginTransactionAsync(ct);',
      '',
      'var dispatched = await dispatcher.DispatchAsync(asset, plan, ct);',
      'await outbox.Publish(new AssetDispatched(asset.Id, dispatched.At), ct);',
      'await tx.CommitAsync(ct);',
    ],
  },
];
