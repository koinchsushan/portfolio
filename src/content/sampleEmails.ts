/**
 * Emails for the quote machine. Every sender, company and part number is made
 * up, and the page says so. `fields` are the details the machine lifts out;
 * a test checks each one really appears in the email's own text.
 */
export interface SampleEmail {
  from: string
  subject: string
  body: string
  fields: { part: string; quantity: string; needed: string }
}

export const sampleEmails: SampleEmail[] = [
  {
    from: 'Mo',
    subject: 'RE: RE: Fwd: asap!!',
    body: 'hi, any chance of 12 off ZX-4410 by Friday? ta',
    fields: { part: 'ZX-4410', quantity: '12', needed: 'Friday' },
  },
  {
    from: 'Priya',
    subject: 'quote pls',
    body: 'Morning! After 40 of the QR-07 seals. No rush, end of March is fine.',
    fields: { part: 'QR-07', quantity: '40', needed: 'end of March' },
  },
  {
    from: 'Lars',
    subject: 'plane stuck',
    body: 'Need 2 brackets, TT-918. Any chance of tomorrow? Call me!!',
    fields: { part: 'TT-918', quantity: '2', needed: 'tomorrow' },
  },
]
