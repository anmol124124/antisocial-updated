/** "Not anti-society · Anti-silence": the white half, then the red half. */
export type Statement = { lead: string; reply: string };

/**
 * The hero's rotating statements from the CMS (Home page → Hero lines): every
 * line after the two headline lines that reads "first half · second half".
 * Until the CMS has them in that form, the four from the brief.
 */
export const DEFAULT_STATEMENTS: Statement[] = [
  { lead: 'Not anti-society', reply: 'Anti-silence' },
  { lead: 'Not anti-people', reply: 'Anti-conformity' },
  { lead: 'Not anti-opinions', reply: 'Anti-censorship' },
  { lead: 'Not anti-debate', reply: 'Anti-division' },
];

export function statementsFrom(lines: string[]): Statement[] {
  const parsed = lines
    .map((line) => line.split(/\s+[·•|]\s+/))
    .filter((parts) => parts.length === 2 && parts[0].trim() && parts[1].trim())
    .map(([lead, reply]) => ({ lead: lead.trim().replace(/\.$/, ''), reply: reply.trim().replace(/\.$/, '') }));
  return parsed.length ? parsed : DEFAULT_STATEMENTS;
}

/** A headline line as shown: the brief drops the full stops ("They called us AntiSocial"). */
export const withoutFullStop = (line: string) => line.trim().replace(/\.+$/, '');
