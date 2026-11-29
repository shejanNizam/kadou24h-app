/**
 * Makes the CV PDF on the phone from the profile (expo-print renders an HTML
 * page to a PDF file), then it is uploaded and saved as `generatedCv`. The
 * contact lines (phone, e-mail) are in the file: recruiters only get the file
 * after paying the CV unlock.
 *
 * Layout (client, 2026-11-29: "like a Europass template"): A4, a coloured side
 * column (photo, contact, skills, languages) and the main column (name, job,
 * presentation, experience as a timeline, education, achievements).
 */
import * as Print from 'expo-print';
import type { TFunction } from 'i18next';
import { Platform } from 'react-native';

import { uploadFile } from '@/lib/upload';
import type { FileRef } from '@/types/api';

import type { MyCv } from './types';

const esc = (s?: string) =>
  (s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Line breaks the person typed stay line breaks */
const paragraphs = (s?: string) => esc(s).replace(/\n+/g, '<br/>');

const monthYear = (iso: string | undefined, lang: string) =>
  iso ? new Date(iso).toLocaleDateString(lang, { month: 'short', year: 'numeric' }) : '';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');

// Brand colours (constants/theme.ts), printed as they are
const SIDE = '#2E1B5F';
const ACCENT = '#8B5CF6';
const SIDE_WIDTH = '33%';

// Line icons drawn as SVG: text symbols (☎ ⌂) look different, or are missing, from phone to phone
const svg = (paths: string) =>
  `<svg class="ic" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="${ACCENT}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const ICON = {
  pin: svg('<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>'),
  phone: svg(
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  ),
  mail: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22,6 12,13 2,6"/>'),
};

export function cvHtml(cv: MyCv, person: { name: string; phone?: string; email?: string }, t: TFunction, lang: string): string {
  const main = (title: string, body: string) => (body ? `<section><h2>${esc(title)}</h2>${body}</section>` : '');
  const side = (title: string, body: string) => (body ? `<section class="side-section"><h3>${esc(title)}</h3>${body}</section>` : '');

  const experience = cv.profileExperience
    .map((e) => {
      const dates = [monthYear(e.startDate, lang), e.isCurrent ? t('cv.present') : monthYear(e.endDate, lang)].filter(Boolean).join(' – ');
      const where = [e.company, e.location].filter(Boolean).join(' · ');
      return `<div class="entry">
        <div class="dot"></div>
        ${dates ? `<div class="dates">${esc(dates)}</div>` : ''}
        <div class="entry-title">${esc(e.title)}</div>
        ${where ? `<div class="entry-where">${esc(where)}</div>` : ''}
        ${e.description ? `<p>${paragraphs(e.description)}</p>` : ''}
      </div>`;
    })
    .join('');
  const education = cv.profileEducation
    .map(
      (e) => `<div class="entry">
        <div class="dot"></div>
        ${e.year ? `<div class="dates">${esc(e.year)}</div>` : ''}
        <div class="entry-title">${esc(e.degree)}</div>
        ${e.institution ? `<div class="entry-where">${esc(e.institution)}</div>` : ''}
      </div>`,
    )
    .join('');
  const sideList = (items: string[]) => (items.length ? `<ul class="side-list">${items.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : '');
  const achievements = cv.achievements.length ? `<ul class="achievements">${cv.achievements.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : '';
  const contact = [
    cv.city && `<div class="contact-line">${ICON.pin}<span>${esc(cv.city)}</span></div>`,
    person.phone && `<div class="contact-line">${ICON.phone}<span>${esc(person.phone)}</span></div>`,
    person.email && `<div class="contact-line">${ICON.mail}<span>${esc(person.email)}</span></div>`,
  ]
    .filter(Boolean)
    .join('');

  return `<!doctype html><html lang="${esc(lang)}"><head><meta charset="utf-8"/>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  /* The side colour runs down every page */
  html { background: linear-gradient(to right, ${SIDE} 0, ${SIDE} ${SIDE_WIDTH}, #FFFFFF ${SIDE_WIDTH}, #FFFFFF 100%); }
  body { margin: 0; font-family: -apple-system, Roboto, 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1F1A2E; font-size: 11.5px; line-height: 1.5; }
  .page { display: flex; min-height: 297mm; }
  aside { width: ${SIDE_WIDTH}; padding: 32px 22px 28px; color: #EDE8FB; }
  main { flex: 1; padding: 36px 34px 28px 30px; }

  .photo { width: 128px; height: 128px; border-radius: 64px; object-fit: cover; display: block; margin: 0 auto 22px; border: 4px solid ${ACCENT}; }
  .initials { width: 128px; height: 128px; border-radius: 64px; margin: 0 auto 22px; background: ${ACCENT}; color: #FFFFFF; font-size: 40px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
  .side-section { margin-bottom: 20px; break-inside: avoid; }
  h3 { margin: 0 0 8px; padding-bottom: 5px; font-size: 11px; letter-spacing: 1.4px; text-transform: uppercase; color: #FFFFFF; border-bottom: 1px solid rgba(255,255,255,0.25); }
  .contact-line { display: flex; gap: 8px; margin-bottom: 6px; word-break: break-word; }
  .ic { flex: none; margin-top: 2px; }
  .side-list { list-style: none; margin: 0; padding: 0; }
  .side-list li { position: relative; padding-left: 14px; margin-bottom: 5px; }
  .side-list li::before { content: ''; position: absolute; left: 0; top: 6px; width: 6px; height: 6px; border-radius: 3px; background: ${ACCENT}; }

  h1 { margin: 0; font-size: 28px; line-height: 1.15; letter-spacing: 0.3px; color: ${SIDE}; }
  .role { margin-top: 6px; font-size: 15px; font-weight: 600; color: ${ACCENT}; text-transform: uppercase; letter-spacing: 1px; }
  .rule { height: 3px; width: 56px; background: ${ACCENT}; border-radius: 2px; margin: 16px 0 6px; }
  section { margin-top: 18px; }
  h2 { margin: 0 0 10px; font-size: 13px; letter-spacing: 1.4px; text-transform: uppercase; color: ${SIDE}; display: flex; align-items: center; gap: 10px; }
  h2::after { content: ''; flex: 1; height: 1px; background: #E4DEF5; }
  .summary { margin: 0; font-size: 12px; color: #3A3450; text-align: justify; }

  .timeline { border-left: 2px solid #E4DEF5; margin-left: 5px; padding-left: 16px; }
  .entry { position: relative; margin-bottom: 13px; break-inside: avoid; }
  .dot { position: absolute; left: -23px; top: 3px; width: 12px; height: 12px; border-radius: 6px; background: #FFFFFF; border: 3px solid ${ACCENT}; }
  .dates { font-size: 10.5px; font-weight: 600; color: ${ACCENT}; text-transform: uppercase; letter-spacing: 0.4px; }
  .entry-title { font-size: 12.5px; font-weight: 700; color: #1F1A2E; }
  .entry-where { color: #6B6680; font-style: italic; }
  .entry p { margin: 4px 0 0; color: #3A3450; }
  .achievements { margin: 0; padding-left: 18px; color: #3A3450; }
  .achievements li { margin-bottom: 4px; }
  footer { margin-top: 26px; color: #A39EB5; font-size: 9px; text-align: right; }
</style></head><body>
<div class="page">
  <aside>
    ${cv.photo?.url ? `<img class="photo" src="${esc(cv.photo.url)}"/>` : `<div class="initials">${esc(initials(person.name))}</div>`}
    ${side(t('cv.contact'), contact)}
    ${side(t('cv.skills'), sideList(cv.skills))}
    ${side(t('cv.languages'), sideList(cv.languages))}
  </aside>
  <main>
    <h1>${esc(person.name)}</h1>
    ${cv.profession ? `<div class="role">${esc(cv.profession)}</div>` : ''}
    <div class="rule"></div>
    ${main(t('cv.profile'), cv.summary ? `<p class="summary">${paragraphs(cv.summary)}</p>` : '')}
    ${main(t('cv.experience'), experience && `<div class="timeline">${experience}</div>`)}
    ${main(t('cv.education'), education && `<div class="timeline">${education}</div>`)}
    ${main(t('cv.achievements'), achievements)}
    <footer>${esc(t('cv.madeWith'))}</footer>
  </main>
</div>
</body></html>`;
}

/** null on web (the browser can only print); the app makes the file */
export async function makeCvPdf(cv: MyCv, person: { name: string; phone?: string; email?: string }, t: TFunction, lang: string): Promise<FileRef | null> {
  if (Platform.OS === 'web') return null;
  const { uri } = await Print.printToFileAsync({ html: cvHtml(cv, person, t, lang), base64: false });
  const safeName = person.name.normalize('NFD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'cv';
  return uploadFile(uri, { name: `cv-${safeName}.pdf`, type: 'application/pdf' });
}
