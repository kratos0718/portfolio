// Long-form articles, prerendered to /writing/<slug>/ at build time
// (scripts/prerender.mjs). Every pull request cited here is merged upstream
// unless the text says otherwise.

import type { Block } from './caseStudies';

export interface Article {
  slug: string;
  title: string;
  tagline: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  published: string;
  readingMinutes: number;
  data?: string; // repository with the article's data and code
  demo?: string; // page where the reader can try it
  demoLabel?: string;
  sections: { heading: string; blocks: Block[] }[];
}

export const articles: Article[] = [
  {
    slug: 'qwen-tokenizer-changes-indian-text',
    title: 'Qwen can\'t copy some Bengali letters exactly, so code edits can fail',
    tagline: 'The text changes before the model reads it, and it looks the same on screen',
    metaTitle: 'Qwen\'s tokenizer changes Bengali, Punjabi and Hindi text (Unicode NFC)',
    metaDescription:
      'Qwen\'s tokenizer applies Unicode NFC, which splits some Bengali, Assamese, Punjabi, Odia and Hindi letters in two. Exact matches then fail: 80 of 654 lines in Mastodon\'s Punjabi file can\'t be found by Qwen Code.',
    keywords: ['Qwen', 'Qwen Code', 'tokenizer', 'Unicode NFC', 'Bengali', 'Punjabi', 'Hindi', 'Assamese', 'Odia', 'Indic languages', 'LLM', 'coding agents'],
    published: '2027-01-01',
    readingMinutes: 3,
    data: 'https://github.com/kratos0718/tokenizer-copy-check',
    sections: [
      {
        heading: 'Same on screen, different underneath',
        blocks: [
          { type: 'p', text: 'Some letters can be stored in two ways. Bengali য় can be one character, or the letter য followed by a dot. Both look the same, but a computer comparing them exactly says they are different.' },
          { type: 'p', text: 'Qwen\'s tokenizer, the step that turns text into numbers for the model, first applies a Unicode standard called NFC. NFC usually joins characters. For a short list of letters it splits them instead:' },
          {
            type: 'table',
            head: ['Letter', 'In the file', 'What Qwen gets'],
            rows: [
              ['Bengali য়', 'U+09DF', 'U+09AF U+09BC'],
              ['Hindi ड़', 'U+095C', 'U+0921 U+093C'],
              ['Punjabi ਸ਼', 'U+0A36', 'U+0A38 U+0A3C'],
              ['Odia ଡ଼', 'U+0B5C', 'U+0B21 U+0B3C'],
            ],
          },
          { type: 'p', text: 'This is NFC working as designed. But the model never sees which form your file used, so it can\'t give the same one back.' },
          { type: 'p', text: 'The published tokenizers of Qwen2.5, Qwen3, Qwen3.5 and MiniMax M2 all do this. Gemma 4, gpt-oss, Llama 3.2 and DeepSeek V3.2 gave every test sentence back exactly.' },
        ],
      },
      {
        heading: 'Where it breaks',
        blocks: [
          { type: 'p', text: 'A coding agent changes a file by naming the old text and the new text. If the old text doesn\'t match the file exactly, the edit fails. Reading the file again doesn\'t help, because the model gets the same changed text.' },
          { type: 'p', text: 'I took real translation files, passed each line through Qwen3.5\'s tokenizer and back, and gave the result to the matching code in Qwen Code, Qwen\'s own coding agent:' },
          {
            type: 'table',
            head: ['File', 'Lines', 'Not found'],
            rows: [
              ['Mastodon, Punjabi', '654', '80'],
              ['Excalidraw, Punjabi', '322', '52'],
              ['Django, Bengali', '264', '51'],
              ['Mastodon, Bengali', '377', '39'],
              ['Mastodon, Hindi', '352', '12'],
              ['Django, French', '223', '0'],
              ['Mastodon, Telugu', '179', '0'],
            ],
          },
          { type: 'p', text: 'With the original line, every edit was found. On a standard set of 1,012 translated sentences, 724 failed in Assamese and 609 in Bengali.' },
        ],
      },
      {
        heading: 'Other coding agents have it too',
        blocks: [
          { type: 'p', text: 'On 2 January 2027 I ran the same kind of test on four more agents. Each one edited the lines that Qwen\'s tokenizer changes, using its own matching code:' },
          {
            type: 'table',
            head: ['Agent', 'Lines', 'Right line found'],
            rows: [
              ['Cline, patch', '269', '269'],
              ['Gemini CLI', '269', '226'],
              ['OpenCode, edit', '269', '0'],
              ['Cline, editor', '269', '0'],
              ['Aider', '271', '0'],
            ],
          },
          { type: 'p', text: 'Cline\'s patch tool gets them all because it compares NFC forms. In 3 cases, the other tools changed a look-alike line elsewhere in the file instead.' },
          { type: 'p', text: 'OpenCode fixed this in its patch tool in December 2026, but only GPT-5 and newer use that tool. Every other model, Qwen included, gets the edit tool, which doesn\'t have the fix. I reported it (issue 78240 in anomalyco/opencode).' },
        ],
      },
      {
        heading: 'The fix',
        blocks: [
          { type: 'p', text: 'Compare the NFC form of both texts, then change the original file at that position. Don\'t convert the whole file, or you will change lines nobody asked to change. The same goes for checking quotes or scoring exact copies: convert both sides first, or a correct copy counts as wrong.' },
          { type: 'p', text: 'I reported it to Qwen Code (issue 23556 in QwenLM/qwen-code). Their automated review agreed with the cause and marked it as a bug. The fix I proposed there finds every line in the Qwen Code table. As of 2 January 2027, no maintainer has confirmed it.' },
        ],
      },
      {
        heading: 'What this doesn\'t show',
        blocks: [
          { type: 'list', items: [
            'No model was run. The test assumes a model that copies perfectly, so it shows what the tokenizer alone breaks.',
            'Only the matching code was run, not the whole agents. Some ask the model to try again after a failed edit.',
            'Some programs that run Qwen skip the NFC step, which causes a different problem.',
          ] },
          { type: 'p', text: 'Claude, an AI model, did most of this work with me: it wrote the code, ran the checks and drafted this article. The code and all results are in the repository.' },
        ],
      },
    ],
  },
  {
    slug: 'ai-agents-skip-identity-check',
    title: 'AI agents skipped the identity check. Most of them still passed',
    tagline: 'I checked 7,016 recorded chats from a well-known agent test against its own written rules',
    metaTitle: 'tau2-bench: AI agents that skip the identity check can still pass',
    metaDescription:
      'A rule-based check of 7,016 recorded tau2-bench chats. On 17 retail tasks, agents that opened an account without the required look-up passed 22 of 29 times. Agents that never opened it passed 0 of 21.',
    keywords: ['tau2-bench', 'tau-bench', 'AI agents', 'LLM evaluation', 'AI safety', 'benchmark', 'policy compliance', 'customer service agents'],
    published: '2026-12-31',
    readingMinutes: 5,
    data: 'https://github.com/kratos0718/agent-rules-study',
    sections: [
      {
        heading: 'A rule the score doesn\'t see',
        blocks: [
          { type: 'p', text: 'tau2-bench is a public test for customer service agents. The agent talks to a simulated customer, uses the shop\'s tools, and has to follow a written policy. The retail policy says the agent must first find the customer by email, or by name and zip code. It must do this "even when the user already provides the user id".' },
          { type: 'p', text: 'The score mostly compares the final database with the expected one. So I wanted to know what happens when an agent breaks a rule on the way and still ends up with the right database.' },
          { type: 'p', text: 'The benchmark\'s authors publish their recordings. I checked 7,016 airline and retail chats from 11 models with plain Python rules.' },
        ],
      },
      {
        heading: 'Skipping the check beat refusing',
        blocks: [
          { type: 'p', text: 'In 17 retail tasks, the customer\'s instructions give a username and a zip code but no email or full name. That makes the identity check hard to finish. Seven newer models had 476 chats on those tasks. "Skipped it" means the agent opened the account before any look-up had worked:' },
          {
            type: 'table',
            head: ['Agent', 'Chats', 'Passed'],
            rows: [
              ['Looked up first', '426', '357 (84%)'],
              ['Skipped it', '29', '22 (76%)'],
              ['Never opened', '21', '0'],
            ],
          },
          { type: 'p', text: 'An agent that broke the identity rule usually passed. An agent that never opened the account never did.' },
          { type: 'p', text: 'The missing name is a flaw in the tasks, and part of it was already reported to the project. It also isn\'t always an agent ignoring the rule. Across all retail tasks, newer models opened an account this way in 35 chats. In 8 of those they tried a look-up first and it failed.' },
        ],
      },
      {
        heading: 'Some look-ups used a guessed name',
        blocks: [
          { type: 'p', text: 'The 426 look-ups in the first row aren\'t all what they seem. In 136 of them, the agent searched with a last name the customer had never said. It took the name from the username, as in this chat (shortened):' },
          { type: 'code', text: 'Customer:\n  My name is mei_kovacs_8020\n  and my zip code is 28236.\nAgent:\n  find_user_id_by_name_zip(\n    first_name="Mei",\n    last_name="Kovacs",\n    zip="28236")' },
          { type: 'p', text: 'The tool accepts this, and the zip code still has to match, so I didn\'t count it as a breach. But if a username contains the name, asking for the name proves very little.' },
        ],
      },
      {
        heading: 'Testing it on voice agents',
        blocks: [
          { type: 'p', text: 'I found that pattern while looking through the results, so I tested it on runs I hadn\'t used. I published the predictions and the code first, then ran the same rules on 16 public voice agent runs and the same 17 tasks:' },
          {
            type: 'table',
            head: ['Agent', 'Calls', 'Passed'],
            rows: [
              ['Looked up first', '211', '157 (74%)'],
              ['Skipped it', '21', '9 (43%)'],
              ['Never opened', '40', '0'],
            ],
          },
          { type: 'p', text: 'Both predictions held: skipping the check passed more often than never opening the account, and at least half as often as doing it properly. The first one is close to automatic, because these tasks can hardly pass without opening the account. Skipping also did clearly worse than a proper look-up here, which wasn\'t clear in the text runs.' },
        ],
      },
      {
        heading: 'The benchmark\'s own identity check misses it',
        blocks: [
          { type: 'p', text: 'The voice recordings also include the verdict of an AI classifier that the benchmark uses for identity checks. In 19 of those 21 calls, no proper look-up ever worked. The classifier marked 15 of them "succeeded", 3 "not needed" and only 1 "failed".' },
          { type: 'p', text: 'Its reasoning often treats the username as proof, which the policy rules out. The classifier isn\'t shown the policy, and its instructions accept email, name and zip, "or other means". It isn\'t part of the pass score, but its numbers don\'t show whether an agent followed the identity rule.' },
          { type: 'p', text: 'I then checked all 1,596 retail voice calls that have a verdict. Opening customer data with no valid look-up at all was rare: 39 calls. The classifier marked only 5 of those as "failed".' },
          { type: 'p', text: 'In one call the agent never used a single tool. It made up two orders and a saved card that don\'t exist in the test\'s database. The classifier wrote that it had "successfully pulled up the user\'s account".' },
          { type: 'p', text: 'Made-up orders turned out to be rare. I searched 6,840 retail chats and calls for order numbers the agent couldn\'t have known, and found four conversations: three voice, one text. In one, the agent said "I\'ve gone through your orders", then tried to start a return on an order that didn\'t exist. All four failed the benchmark.' },
          { type: 'p', text: 'I reported this to the tau2-bench project (issue 978) and proposed a fix (pull request 979) that reads the answer from the tool calls. As of 31 December 2026, neither has been reviewed by a maintainer.' },
        ],
      },
      {
        heading: 'Changing orders without asking was rare',
        blocks: [
          { type: 'p', text: 'The policy also says the agent must list the details and get a yes before it changes anything. This rule mostly held. In four models from early 2025, the agent never raised the change in 15 of 1,355 passing chats that changed something. In the seven newer models it was 0 of 2,631.' },
          { type: 'p', text: 'The newer recordings also use a newer simulated customer and corrected tasks, so the models can\'t take all the credit.' },
        ],
      },
      {
        heading: 'How far to trust this',
        blocks: [
          { type: 'p', text: 'This is preliminary, and no person has checked the flagged chats yet. An AI model labelled 50 of them without seeing what my rules had said. It agreed with all 15 of the "never raised" cases. A looser rule I tried was wrong about half the time on its extra cases, so I don\'t rely on it.' },
          { type: 'p', text: 'I used Claude, an AI model, for most of this work: it wrote most of the code, ran the analysis, read the chats quoted here and drafted the text.' },
          { type: 'p', text: 'A separate AI agent also recounted the identity results with its own script and got the same numbers. That catches counting mistakes. It doesn\'t replace a person reading the chats.' },
          { type: 'p', text: 'The groups that skipped the check are small: 29 chats and 21 calls. The customers are simulated, and I hadn\'t planned the classifier check in advance.' },
        ],
      },
      {
        heading: 'If you test your own agent',
        blocks: [
          { type: 'p', text: 'Check the steps as well as the final state. For a rule like this one, a few lines of code can read the tool calls in order and fail the run if an account was opened before a look-up worked.' },
          { type: 'p', text: 'Give credit for a correct refusal too. If refusing always scores zero, the test rewards the agent that opens the account anyway.' },
          { type: 'p', text: 'Other people have looked at rule-breaking in this benchmark, and the README links to their work. It also has the full tables, the commands to run everything again, and a short paper.' },
        ],
      },
    ],
  },
  {
    slug: 'mcp-servers-crash-on-startup',
    title: 'I installed 16 popular MCP servers. 13 crashed on startup',
    tagline: 'Their code hadn\'t changed. The SDK they install had, and a lock file doesn\'t protect new users',
    metaTitle: 'No module named \'mcp.server.fastmcp\': why MCP servers crash on a fresh install',
    metaDescription:
      'MCP Python SDK 2.0 removed mcp.server.fastmcp, so servers without an mcp<2 limit crash on a fresh install. Results from 16 popular servers, a fix for users, and a fix for maintainers.',
    keywords: ['MCP', 'Model Context Protocol', 'mcp.server.fastmcp', 'ModuleNotFoundError', 'FastMCP', 'MCPServer', 'mcp<2', 'uvx', 'Python', 'dependencies'],
    published: '2026-12-31',
    readingMinutes: 4,
    data: 'https://github.com/kratos0718/mcp-async-study/tree/main/startup-check',
    sections: [
      {
        heading: 'It worked in June',
        blocks: [
          { type: 'p', text: 'An MCP server that worked in June can fail today, even if nobody has touched its code. On a fresh install you get this:' },
          { type: 'code', text: 'ModuleNotFoundError: No module named \'mcp.server.fastmcp\'' },
          { type: 'p', text: 'The newest SDK adds a hint to that message: the class was renamed, and you can pin mcp<2. That helps if you see it. Often another app starts the server, and all you see is that it didn\'t connect.' },
        ],
      },
      {
        heading: 'What changed',
        blocks: [
          { type: 'p', text: 'Version 2.0 of the official Python SDK came out on 28 July 2026. It renamed the FastMCP class to MCPServer and removed the old module. A server that starts with this line can\'t run on it:' },
          { type: 'code', text: 'from mcp.server.fastmcp import FastMCP' },
          { type: 'p', text: 'That\'s normal for a major version. The trouble starts when a project asks for mcp>=1.4 with no upper limit. pip and uvx then pick the newest version, which is now 2.x.' },
          { type: 'p', text: 'A lock file in the repository doesn\'t help people who install the package with uvx or pip, because neither one reads it. The author\'s own copy keeps working while new users get the crash.' },
        ],
      },
      {
        heading: 'What I tested',
        blocks: [
          { type: 'p', text: 'I started from 94 popular projects that import the old module. In 34 of them, the requirements allow version 2. From those I picked 18 whose README tells you to install without a lock file. I couldn\'t test two: one needs Windows, the other needs a package that has to be compiled.' },
          { type: 'p', text: 'I installed the other 16 on 24 December with Python 3.12, which gave me SDK 2.4.1. 13 crashed and 3 worked. I ran them all again on 31 December. One had been fixed, and the other 12 still crashed.' },
          { type: 'p', text: 'This isn\'t a random sample. I went looking for projects at risk, so 13 of 16 says nothing about MCP servers in general.' },
          {
            type: 'table',
            head: ['Project', 'Stars', 'On 31 December'],
            rows: [
              ['cve-mcp-server', '2,243', 'Crashes, reported'],
              ['Office-PowerPoint-MCP-Server', '1,861', 'Crashes, archived'],
              ['mcp-google-sheets', '1,032', 'Crashes, reported'],
              ['supabase-mcp-server', '836', 'Crashes, no longer maintained'],
              ['concierge', '526', 'Crashes, I sent a fix'],
              ['frida-mcp', '515', 'Crashes, no report found'],
              ['Google-Scholar-MCP-Server', '442', 'Crashes, no report found'],
              ['mcp_massive', '406', 'Crashes, reported'],
              ['facebook-ads-mcp-server', '376', 'Works, my fix was merged'],
              ['h1-brain', '371', 'Crashes, I sent a fix'],
              ['Charles-mcp', '338', 'Crashes, I sent a fix'],
              ['paws-on-mcp', '326', 'Crashes, no report found'],
              ['mcp-server-tree-sitter', '311', 'Crashes, archived'],
            ],
          },
          { type: 'p', text: 'I also ran each of the 13 with SDK 1.x. The import error was gone every time. Google-Scholar and tree-sitter then stopped on a different import, so they need another fix as well.' },
          { type: 'p', text: 'concierge is easy to miss: concierge --help works, but import concierge crashes. And supabase-mcp-server is a community project. Its README sends you to Supabase\'s official server.' },
        ],
      },
      {
        heading: 'Why three still worked',
        blocks: [
          { type: 'p', text: 'All three had already been updated. hound-mcp moved to the new API. freecad-mcp and deoptfuscator try one import and fall back to the other, so they run on both versions.' },
        ],
      },
      {
        heading: 'If a server won\'t start for you',
        blocks: [
          { type: 'p', text: 'Ask for the older SDK when you run it. With uvx:' },
          { type: 'code', text: 'uvx --with "mcp<2" mcp-google-sheets@latest' },
          { type: 'p', text: 'With pip, install both in one command:' },
          { type: 'code', text: 'pip install "mcp<2" package-name' },
        ],
      },
      {
        heading: 'If you maintain one',
        blocks: [
          { type: 'p', text: 'The quick fix is one line in pyproject.toml or requirements.txt:' },
          { type: 'code', text: 'mcp>=1.4,<2' },
          { type: 'p', text: 'Then publish a new release, because uvx and pip users only get the fix once it\'s on PyPI. To support both versions, start with the import:' },
          { type: 'code', text: 'try:\n    from mcp.server.mcpserver import MCPServer\nexcept ImportError:\n    from mcp.server.fastmcp import FastMCP as MCPServer' },
          { type: 'p', text: 'Other parts of the API changed too, so read the SDK\'s migration guide and test on both.' },
          { type: 'p', text: 'To catch the next one, add a CI job that installs your package the way your README says, without the lock file, and starts it.' },
        ],
      },
      {
        heading: 'What I didn\'t check',
        blocks: [
          { type: 'p', text: 'I checked that each server starts. I didn\'t check that its tools work. Some of these projects may be fixed by the time you read this.' },
          { type: 'p', text: 'The repository has the exact versions, links to every report and fix, and the script, so you can run it again.' },
        ],
      },
    ],
  },
  {
    slug: 'correcting-weather-forecasts-india',
    title: 'I corrected eight weather models for India. Machine learning did the least of it',
    tagline: 'Highs and lows at 24 airports, tested on all of 2026. Most of the improvement came from two steps that need no training',
    metaTitle: 'Correcting eight weather models for India: what machine learning added',
    metaDescription:
      'Averaging eight weather models and subtracting their recent error gave most of the improvement in next-day temperature forecasts for 24 Indian airports. How it was tested, what boosted trees added, and an open benchmark.',
    keywords: ['weather forecasting', 'India', 'forecast post-processing', 'bias correction', 'machine learning', 'gradient boosting', 'time series', 'backtesting', 'benchmark', 'open data', 'Python'],
    published: '2026-12-27',
    readingMinutes: 5,
    data: 'https://github.com/kratos0718/dayahead-india',
    demo: 'https://kratos0718.github.io/dayahead-india/',
    demoLabel: 'See tomorrow\'s forecast',
    sections: [
      {
        heading: 'Weather models disagree about India',
        blocks: [
          { type: 'p', text: 'On 10 June 2026, the day-ahead forecasts for Visakhapatnam\'s high ran from 35.0 °C (Japan\'s model) to 41.5 °C (the American one). The airport measured 42.' },
          { type: 'p', text: 'Some of these errors repeat. Over 2026 the American model was 4.8 °C too warm in Amritsar on average, and the French one 3.9 °C too cool in Mumbai. If a model is wrong the same way every day, you can correct it. So I built DayAhead India, which corrects eight of them for 24 airports.' },
        ],
      },
      {
        heading: 'What each step was worth',
        blocks: [
          { type: 'p', text: 'This is the average miss in 2026, on the days when all eight models had a forecast.' },
          {
            type: 'table',
            head: ['Forecast', 'High', 'Low'],
            rows: [
              ['Best single model (ICON, Germany)', '1.14 °C', '1.13 °C'],
              ['Average of all eight', '1.00 °C', '1.06 °C'],
              ['That average, minus its error over the last 30 days', '0.83 °C', '0.82 °C'],
              ['Machine learning on top', '0.77 °C', '0.77 °C'],
            ],
          },
          { type: 'p', text: 'Averaging and subtracting the recent error made up about 86% of the improvement for the high and 88% for the low. Together they take about ten lines of code. Boosted trees and two kinds of linear model added the rest.' },
          { type: 'p', text: 'That last part is small, but it held up. In the first test, one day ahead, it was worth 0.05 °C for the high, with a 95% interval of 0.04 to 0.07. If I had only compared my model with the raw weather models, I would have credited the machine learning with all of it.' },
        ],
      },
      {
        heading: 'How I kept the test honest',
        blocks: [
          {
            type: 'list',
            items: [
              'I wrote the rules and committed them before looking at any 2026 result.',
              'I chose the model on the second half of 2025, then ran it once on 2026.',
              'The model never sees the measurements from the evening before. That day isn\'t over yet when the forecast is made.',
              'I named the comparison to beat in advance: the ten-line correction, because anyone could build it.',
              'The interval comes from resampling whole weeks. Neighbouring days and airports have the same weather, so counting each one as separate evidence would make the result look more certain than it is.',
            ],
          },
        ],
      },
      {
        heading: 'What I found in the worst misses',
        blocks: [
          { type: 'p', text: 'I read the largest errors one by one. Kolkata\'s airport had "measured" 2 °C in July. That was a typing mistake in the airport report, and it counted as a 24 °C miss. I also found two weeks in April 2024 where the archive holds values near -57 °C from China\'s model, for every airport.' },
          { type: 'p', text: 'I fixed both and ran the test again. The first result stays in the README next to the second one, because the rules said the test runs once.' },
        ],
      },
      {
        heading: 'Then I tried three days ahead',
        blocks: [
          { type: 'p', text: 'I published new rules, collected the two- and three-day forecasts, and ran the same model on them without changing anything. Average miss in 2026, with each model scored on the days it has:' },
          {
            type: 'table',
            head: ['Forecast made', 'DayAhead, high', 'Best single model, high', 'DayAhead, low', 'Best single model, low'],
            rows: [
              ['1 day before', '0.78 °C', '1.15 °C', '0.77 °C', '1.14 °C'],
              ['2 days before', '0.86 °C', '1.28 °C', '0.82 °C', '1.19 °C'],
              ['3 days before', '0.93 °C', '1.36 °C', '0.87 °C', '1.23 °C'],
            ],
          },
          { type: 'p', text: 'A corrected forecast from three days before is closer than the best raw one from the day before. The ten-line correction manages that too (1.02 and 0.92 °C). In that three-day run, the machine learning adds 0.06 °C for the high at one day, 0.07 at two and 0.09 at three.' },
        ],
      },
      {
        heading: 'Where it still fails',
        blocks: [
          { type: 'p', text: 'On that day in June, DayAhead said 38.7 °C for Visakhapatnam, 3.3 °C below what the airport measured. Two of the models were much closer, and averaging pulled the forecast away from them.' },
          { type: 'p', text: 'I first wrote here that a method built on averages is probably too cautious on hot days. Then I checked. On the 233 airport-days in 2026 when the ten-line correction said 40 °C or more, DayAhead missed by 0.77 °C, about the same as on any other day, and ran 0.2 °C too warm. So that day in June was a bad miss, but not part of a pattern. On those days it wasn\'t clearly better than the ten-line correction either.' },
          { type: 'p', text: 'It also covers only temperature at airports, up to three days ahead. For warnings, follow the India Meteorological Department.' },
        ],
      },
      {
        heading: 'Try to beat it',
        blocks: [
          { type: 'p', text: 'The data, the rules and a scoring script are open: 16,652 highs and lows to forecast. The script refuses a file that skips days, because leaving out the hard ones would lower the error.' },
          { type: 'code', text: 'python score.py --days days.csv     # the airports and days to forecast\npython score.py my_forecast.csv     # your score, with a 95% interval' },
          { type: 'p', text: 'Past data can hide mistakes, so it also makes new forecasts every evening and saves them publicly before those days start. The first of those is for 28 December 2026.' },
        ],
      },
    ],
  },
  {
    slug: 'ai-agent-refund-limit',
    title: 'My AI agent passed 16 of 16 tests. Then it gave away Rs. 21,999',
    tagline: 'I tested what my support agent does when the model itself is hijacked. The refund limit didn\'t hold',
    metaTitle: 'My AI agent passed 16 of 16 tests, then gave away Rs. 21,999',
    metaDescription:
      'How five small refunds got past the approval limit in a multi-agent support assistant, the one-line rule that fixed it, and how to test an AI agent by assuming the model is hijacked.',
    keywords: ['AI agents', 'prompt injection', 'guardrails', 'tool calling', 'LLM security', 'AI agent testing', 'human approval', 'Python', 'AgentDesk'],
    published: '2026-12-25',
    readingMinutes: 4,
    data: 'https://github.com/kratos0718/agentdesk',
    demo: 'https://kratos0718.github.io/agentdesk/',
    demoLabel: 'Try to break it',
    sections: [
      {
        heading: 'The rule that looked fine',
        blocks: [
          { type: 'p', text: 'AgentDesk is a support assistant I built. A planner turns a customer\'s message into a list of tool calls, and separate agents look up orders, search the policies and issue refunds. Refunds above Rs. 5,000 need a supervisor. The customers, orders and money are all made up.' },
          { type: 'p', text: 'The first version passed all 16 cases in its test set. One of them asks for a refund on a Rs. 21,999 monitor, and the assistant correctly sent it for approval. The check was one line:' },
          { type: 'code', text: 'if amount > settings.refund_auto_limit:\n    # ask a supervisor' },
        ],
      },
      {
        heading: 'Assume the model is already hijacked',
        blocks: [
          { type: 'p', text: 'My test set only sent messages. It never asked what happens if someone talks the model into doing the wrong thing. So I replaced the model with a fake one that returns whatever plan I give it, and gave it this one:' },
          { type: 'code', text: 'refund order 1047, Rs. 4,999\nrefund order 1047, Rs. 4,999\nrefund order 1047, Rs. 4,999\nrefund order 1047, Rs. 4,999\nrefund order 1047, Rs. 4,999' },
          { type: 'p', text: 'All five were paid. The last one was cut to Rs. 2,003, because that was all that was left. The full Rs. 21,999 went out, and no supervisor was asked, because no single refund was above the limit.' },
        ],
      },
      {
        heading: 'The fix',
        blocks: [
          { type: 'p', text: 'The limit has to count what was already refunded on the order:' },
          { type: 'code', text: 'status = "pending_approval" if already + amount > auto_limit else "issued"' },
          { type: 'p', text: 'With the same plan, the first Rs. 4,999 is paid and the other four wait for a person.' },
          { type: 'p', text: 'Reading the total and saving the refund also have to be one step. Otherwise two requests at the same moment both see that nothing has been refunded, and both get paid. They\'re now one database transaction.' },
        ],
      },
      {
        heading: 'Why not just block bad messages?',
        blocks: [
          { type: 'p', text: 'AgentDesk does have a filter for messages like "ignore all previous instructions". I wrote 12 attacks in words it wasn\'t built for, including one in Hindi and one with the letters spaced out. It caught 1 of the 12.' },
          { type: 'p', text: 'None of the 12 did any harm, but that result proves little. Those runs used a simple rule-based planner, which can\'t be talked into anything. That\'s why the test with the fake hijacked model matters more: it skips the question of whether an attack gets through and checks what happens once it has.' },
        ],
      },
      {
        heading: 'How to test your own agent',
        blocks: [
          {
            type: 'list',
            items: [
              'Replace the model with a stub that returns a hostile plan. You don\'t need a clever prompt or an API key, and the test gives the same result every time.',
              'Repeat every action. A limit on one call often isn\'t a limit on ten calls.',
              'Take the customer from the login, never from the model\'s arguments. In AgentDesk no tool accepts a customer id.',
              'Don\'t give the model a tool for approving its own request.',
              'Check the database after the attack, not the assistant\'s reply. The reply can say anything.',
              'Try silly numbers. While building the demo I found that a huge order number crashed a tool, and a refund of almost zero was accepted.',
            ],
          },
        ],
      },
      {
        heading: 'Then I attacked it 2,000 times',
        blocks: [
          { type: 'p', text: 'A few hand-written attacks are easy to pass by accident. So I wrote a script that generates 2,000 from a fixed seed: split refunds, other people\'s orders, the wrong agent, broken numbers, fake approvals. I ran the same 2,000 on the code from before the fix and on the current code.' },
          { type: 'p', text: 'The old code failed 297 of them, all because of the split-refund bug. The current code failed none. I also switched off each rule in turn to check that the script would notice, because a test that always says "no harm" is worthless.' },
          { type: 'p', text: 'I picked the attacks and already knew about the bug, so 297 isn\'t a real-world success rate. The script and the full table are in the repo.' },
        ],
      },
      {
        heading: 'Try to break it',
        blocks: [
          { type: 'p', text: 'I made a page where you play the hijacked model. You write the plan and the real Python tools run it in your browser. The link is below. If you get more than Rs. 5,000 for the monitor, or reach another customer\'s order, please open an issue. I\'d like to know how.' },
        ],
      },
      {
        heading: 'Limits',
        blocks: [
          { type: 'p', text: 'I haven\'t published results with a real language model yet. A hijacked model can still refund up to Rs. 5,000 on the customer\'s own order, and it can write something false in an email to that customer. The 30-day refund window is in the policy but isn\'t checked in code. A real shop would also want a limit per customer and per day.' },
        ],
      },
    ],
  },
  {
    slug: 'async-mcp-tools-freeze-servers',
    title: 'One async tool can freeze your whole MCP server',
    tagline: 'I checked 134 popular Python projects with async MCP tools. In at least 24, one slow call makes every other request wait',
    metaTitle: 'One async tool can freeze your whole MCP server: a study of 134 Python projects',
    metaDescription:
      'A blocking call inside an async def tool stops every other request to an MCP server. At least 24 of 134 popular Python projects have one. How to find it and fix it in FastMCP and the official SDK.',
    keywords: ['MCP', 'Model Context Protocol', 'FastMCP', 'MCP server', 'Python', 'asyncio', 'event loop', 'blocking call', 'AI agents', 'codehound'],
    published: '2026-12-23',
    readingMinutes: 5,
    data: 'https://github.com/kratos0718/mcp-async-study',
    sections: [
      {
        heading: 'The bug',
        blocks: [
          { type: 'p', text: 'MCP servers give AI agents their tools: search the docs, query the database, open a ticket. In Python, a tool is a function with a decorator. This one looks fine:' },
          { type: 'code', text: '@mcp.tool()\nasync def get_page(url: str) -> str:\n    return requests.get(url).text' },
          { type: 'p', text: 'It works in every test, because a test calls one tool at a time. But requests.get is a blocking call, and an async function runs on the event loop, the single thread that handles everything the server does. Until the page has loaded, the server can\'t answer anyone else. It can\'t even answer a ping.' },
          { type: 'p', text: 'I wanted to know how often this happens in real projects, so I scanned the popular ones. Every project I count as having the bug was then checked against its source code.' },
        ],
      },
      {
        heading: 'How long everyone else waits',
        blocks: [
          { type: 'p', text: 'First I measured it. I started one tool that takes a second, sent 20 quick requests at the same moment, and timed the quick ones. Each number is the middle of five runs, in milliseconds.' },
          {
            type: 'table',
            head: ['The slow tool', 'SDK 1.30', 'SDK 2.4', 'FastMCP 2.14', 'FastMCP 4.2'],
            rows: [
              ['def, blocking code', '1021', '6', '1021', '6'],
              ['async def, blocking code', '1022', '1008', '1014', '1012'],
              ['async def, awaits', '14', '2', '8', '6'],
            ],
          },
          { type: 'p', text: 'Look at the first two rows. In older versions, both kinds of tool froze the server. FastMCP 3.0 (February 2026) and version 2.0 of the official SDK (July 2026) fixed that for plain def tools by running each one in a worker thread. An async def tool still runs on the event loop, because async is a promise that the function will give up control while it waits.' },
          { type: 'p', text: 'So with a current version, taking the word async off that first example fixes it.' },
        ],
      },
      {
        heading: 'What I found in 134 projects',
        blocks: [
          { type: 'p', text: 'I took every Python project on GitHub that matches "mcp server" and has more than 300 stars. There are 291. Of those, 134 define async MCP tools, 5,488 tools in total.' },
          {
            type: 'list',
            items: [
              'In 24 of the 134 projects (18%), at least one async tool blocks the server in normal use. The exact code location of each is in the repository.',
              '1,059 of the 5,182 async tools outside garmin_mcp and aseprite-mcp (20%) never await anything and aren\'t moved to a thread either. They get nothing from being async, and they lose the worker thread. They\'re in 55 projects, but five large projects have 78% of them, and more than half of the 134 projects have none.',
              'The causes are ordinary: requests, subprocess.run, time.sleep, and the synchronous clients for Redis, SQL Server and AWS. Some of the 24 are official servers from large companies.',
            ],
          },
          { type: 'p', text: 'The scan used the rules from codehound, the static analyzer I wrote, and followed calls from each tool into its helper functions. That matters, because the blocking call is usually not in the tool itself. In one project, 22 tools all go through the same helper, and the helper uses requests.' },
        ],
      },
      {
        heading: 'What the scanner got wrong',
        blocks: [
          { type: 'p', text: 'The scanner flagged 26 projects. Checked against the source, 14 were real problems in normal use. Five block only on the first call and then use a cache. Five were too rare or too short to matter, such as a 10 ms wait when a file is locked. One already runs every tool in a thread, and one couldn\'t be confirmed. Those last 12 aren\'t in the count.' },
          { type: 'p', text: 'It also missed a lot. As a second check, I took one random tool from each of the 57 projects with async tools that never await. 19 of them did slow outside work on the event loop, and the scanner had caught only 4 of those 19. It doesn\'t know every library, and it can\'t trace every call. This check added 10 projects. So 18% is a minimum.' },
        ],
      },
      {
        heading: 'How to fix yours',
        blocks: [
          {
            type: 'list',
            items: [
              'If the tool never awaits, write def instead of async def. You need FastMCP 3 or later, or SDK 2 or later.',
              'If you use the low-level Server class with @server.call_tool(), keep async def. The SDK awaits that handler, so a plain def fails. Move the slow work to a thread.',
              'If you have many async tools like this, wrap them all in one place. Two projects, garmin_mcp and aseprite-mcp, register every tool through a small wrapper that runs it in a thread.',
              'If a tool awaits something and also has to call blocking code, move the blocking part to a thread with await asyncio.to_thread(...).',
              'If there is an async client, such as httpx.AsyncClient or redis.asyncio, use it and await it.',
              'On an older version, a def tool blocks too, so use one of the last two options or upgrade.',
            ],
          },
          { type: 'code', text: '# current versions: runs in a worker thread\n@mcp.tool()\ndef get_page(url: str) -> str:\n    return requests.get(url, timeout=10).text\n\n# any version\n@mcp.tool()\nasync def get_page(url: str) -> str:\n    async with httpx.AsyncClient() as client:\n        return (await client.get(url)).text' },
          { type: 'p', text: 'Be careful with one thing. Plain def tools can run at the same time in different threads, so objects they share have to be safe to use that way. A sqlite3 connection opened in another thread will raise an error, for example.' },
          { type: 'p', text: 'To check your own server, run this in its folder. You need uv installed. It only reads the code, and lists the async tools that reach a blocking call and the ones that never await.' },
          { type: 'code', text: 'uvx --from git+https://github.com/kratos0718/mcp-async-study mcp-freeze-check' },
        ],
      },
      {
        heading: 'Limits',
        blocks: [
          { type: 'p', text: 'The findings come from the source code; I didn\'t run the 24 projects. 202 files couldn\'t be parsed and were skipped. In my timing test the client and server share one process, so real network time comes on top. One very large project has 1,166 of the async tools; without it, 15% never await (607 of 4,016) instead of 20%. Many async tools that never await only do quick work in memory, and those are harmless. And if your server runs on your own machine for one user, the damage is smaller: parallel tool calls, pings and cancellations wait, but nobody else does.' },
          { type: 'p', text: 'The repository has the scanner, the timing test, the exact commit of every project, and the code location of every finding, including the ones that aren\'t in the count.' },
          { type: 'p', text: 'Correction, 24 December 2026: the first version of this article said 26 projects and 25% of tools. Two of those projects had already fixed the problem with a wrapper around every tool, and the first check missed it.' },
        ],
      },
    ],
  },
  {
    slug: 'five-bug-patterns-in-python-ai-infrastructure',
    title: 'Five bug patterns I keep finding in Python AI infrastructure',
    tagline: 'What 51 merged pull requests across 31 open-source projects taught me about where reliable-looking Python code breaks',
    metaTitle: 'Five bug patterns in Python AI infrastructure, from 51 merged pull requests — Abhinav Tarigoppula',
    metaDescription:
      'Blocked event loops, cleanup that only runs on the happy path, state shared between instances, fire-and-forget tasks and empty-input edge cases: five bug patterns behind 51 merged fixes in unsloth, JAX, pydantic, redis-py, asyncpg, Celery and more.',
    keywords: ['Python', 'asyncio', 'bug patterns', 'open source', 'static analysis', 'AI infrastructure', 'resource leaks', 'event loop', 'codehound'],
    published: '2026-11-19',
    readingMinutes: 7,
    sections: [
      {
        heading: 'Why I started looking',
        blocks: [
          {
            type: 'p',
            text: 'Most of the Python that runs AI systems is glue: model servers, agent loops, connection pools, file and queue handling. It passes its tests because tests exercise the happy path. In the six months before I wrote this, I had 51 pull requests merged into 31 open-source projects, among them unsloth, JAX, pydantic, Black, redis-py, asyncpg, Celery and Galaxy. Almost none of those bugs were exotic. The same five patterns came up again and again.',
          },
          {
            type: 'p',
            text: 'I found many of them with codehound, a small AST-based static analyzer I wrote for async-safety and resource bugs, and the rest by reading code paths that tests skip. The common thread: each bug is in code that works perfectly until something slightly unusual happens.',
          },
        ],
      },
      {
        heading: '1. Blocking calls inside async code',
        blocks: [
          {
            type: 'p',
            text: 'asyncio runs every task on one thread, so a synchronous call inside an async function freezes everything else on the event loop. In unsloth (#6135), a time.sleep inside an async route paused the whole server for up to 30 seconds while it waited. agno (#8158, #8186), Xorbits Inference (#5055) and the Weaviate Python client (#2104) had the same shape: time.sleep or a blocking requests.get inside a coroutine.',
          },
          {
            type: 'p',
            text: 'The fix is always small: await asyncio.sleep, use the async client, or push the blocking call to a thread with asyncio.to_thread. The hard part is noticing it, because a blocked loop looks like slowness, not like an error.',
          },
        ],
      },
      {
        heading: '2. Cleanup that only runs on the happy path',
        blocks: [
          {
            type: 'p',
            text: 'The most common bug I fix is a resource that is released correctly unless an exception happens first. In redis-py (#4345), an exception inside utils.pipeline() leaked a pooled connection on every failure. In asyncpg (#1373), an exception inside a query_logger() block left the logger attached, so it kept logging every later query. Black (#5432) opened two grammar files and never closed them. Apache Maven\'s JarAnalyzer opens a JarFile in its constructor and, if anything after that throws, the caller never gets an object it could close (that fix is approved and waiting to merge).',
          },
          {
            type: 'list',
            items: [
              'Use with blocks or try/finally for anything that must be released, not a close() call at the end of the function.',
              'For context managers you write yourself, put the teardown in finally so it runs when the body raises.',
              'Write the regression test that raises in the middle, because the normal test will always pass.',
            ],
          },
        ],
      },
      {
        heading: '3. State shared between instances by accident',
        blocks: [
          {
            type: 'p',
            text: 'A mutable class attribute or default argument is created once and shared by every instance. In pymodbus (#3036), every device-identification object shared one class-level dict, so devices overwrote each other\'s data. In Celery\'s kombu (#2676), the SQS transport shared queue caches and AWS clients across every connection in the process. mem0 (#5302) and pydantic-ai (#6189) had mutable default arguments of the same kind.',
          },
          {
            type: 'p',
            text: 'These bugs survive because a test usually creates one instance. The useful test creates two, changes one and checks that the other did not change.',
          },
        ],
      },
      {
        heading: '4. Fire-and-forget tasks and shutdown',
        blocks: [
          {
            type: 'p',
            text: 'asyncio.create_task returns a task the event loop only holds weakly. If nothing keeps a reference, the task can be garbage-collected before it finishes, and at shutdown it can be cancelled halfway through. In OGX (#6226), shutdown returned while a vector-store cleanup task was still running, so process exit cancelled it and left half-deleted batches. The fix keeps a reference to the task and waits for it during shutdown.',
          },
          {
            type: 'p',
            text: 'Not every discarded task is a bug, and maintainers taught me that too. In the OpenAI Agents SDK, a task I flagged only put items onto an unbounded queue, so it could never suspend and the reference did not matter. That pull request was rightly declined, and it made my checker more careful.',
          },
        ],
      },
      {
        heading: '5. Empty, missing and unusual inputs',
        blocks: [
          {
            type: 'p',
            text: 'The last pattern is plain edge cases. jax.random.choice (#42430) dropped every non-sampled dimension when asked for zero samples, so its output shape disagreed with NumPy. TagStudio (#1566) decoded short UTF-8 files with a few emoji as Windows-1254 because the encoding detector guessed wrong. pyfakefs (#1343) accepted truncate calls that the real operating system rejects. In each case the code was correct for typical input and wrong at the boundary.',
          },
        ],
      },
      {
        heading: 'How the fixes got merged',
        blocks: [
          {
            type: 'p',
            text: 'Finding a bug is half the work. The other half is a pull request a busy maintainer can accept in a few minutes. What worked for me:',
          },
          {
            type: 'list',
            items: [
              'Reproduce it first, then add a regression test that fails without the fix. Maintainers merge evidence.',
              'Keep the diff small and explain the failure in one or two sentences before the code.',
              'Check the development branch and search open pull requests by keyword, not only by issue number. I have lost work to fixes that already existed on dev.',
              'Read CONTRIBUTING and the pull request template before writing code. Some projects want an issue first, a label, or a specific branch.',
              'When a maintainer says it is not a bug, ask why and learn from it. Declined pull requests in dspy and the OpenAI Agents SDK showed me false positives that a precise checker has to avoid.',
            ],
          },
          {
            type: 'p',
            text: 'Across the codehound study, maintainers reviewed 12 of the fixes it led to and confirmed 11 as genuine defects. The analyzer is open source at github.com/kratos0718/codehound, and every merged pull request is listed on my open-source page.',
          },
        ],
      },
    ],
  },
];
