/**
 * CivicPulse — Legal Pages
 * Content for /privacy, /terms, /dpa, /dpdpa. Keep it in step with what the
 * app really collects and with docs/privacy-framework.md.
 */
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Legal.css';

const REPO_URL = 'https://github.com/TavishAgarwal/CivicPulse';

const PAGES = {
  '/privacy': {
    title: 'Privacy Policy',
    intro: 'What this demo stores about you, and what it sends to other services.',
    sections: [
      {
        heading: 'If you use the demo dashboard',
        body: ['You do not need an account. The Coordinator and Viewer demo roles run without signing in, and we do not ask for your name or email.'],
      },
      {
        heading: 'If you create an account',
        body: ['Firebase Authentication handles your email address and password. Your email, chosen role, display name and sign-up date are saved in Firestore so the dashboard can show the right pages.'],
      },
      {
        heading: 'If you use the volunteer app',
        body: ['The app signs you in anonymously and subscribes your phone to dispatch alerts through Firebase Cloud Messaging. It does not ask for your name, phone number or location.'],
      },
      {
        heading: 'In your browser',
        body: ['We save your light or dark theme choice. Firebase keeps you signed in using browser storage. There are no advertising cookies.'],
      },
      {
        heading: 'Services that receive data',
        list: [
          'Firebase and Google Cloud host the site, accounts and database.',
          'Google Maps loads the ward map, and Google Fonts loads the typefaces. Both receive your IP address.',
          'Google Gemini writes crisis briefs and dispatch messages. It receives the ward name, stress score and signal breakdown, and for dispatch messages the volunteer’s display name and skills.',
        ],
      },
      {
        heading: 'What anyone can see',
        body: ['Ward scores, volunteer handles and dispatches are publicly readable in this demo. Do not enter real personal details in them.'],
      },
    ],
  },
  '/terms': {
    title: 'Terms of Service',
    intro: 'The conditions for using this demo.',
    sections: [
      {
        heading: 'What CivicPulse is',
        body: ['CivicPulse is a demonstration project. It shows how anonymous community signals could help NGOs decide where to send volunteers. The seeded data is synthetic.'],
      },
      {
        heading: 'Do not rely on it in an emergency',
        body: ['Stress scores, forecasts and AI-written briefs can be wrong. Do not use them as the only reason to act, or to withhold help. In an emergency in India, call 112.'],
      },
      {
        heading: 'Using it fairly',
        list: [
          'Do not enter personal data about other people.',
          'Do not try to identify individuals from ward-level data.',
          'Do not disrupt the service or access accounts that are not yours.',
        ],
      },
      {
        heading: 'Availability and licence',
        body: ['The demo is provided as is, without warranty, and may change or go offline at any time. The source code is available under the MIT License.'],
      },
    ],
  },
  '/dpa': {
    title: 'Data Processing Agreement',
    intro: 'Where data-sharing agreements stand today.',
    sections: [
      {
        heading: 'No agreement is in force',
        body: ['This demo does not process data on behalf of any NGO or municipality, so there is no signed data processing agreement. This page describes the terms the project is designed around. It is not a contract.'],
      },
      {
        heading: 'What an agreement would need to cover',
        list: [
          'Which data is collected, and why.',
          'How it is anonymised before it is stored.',
          'How long it is kept.',
          'Who can access it, and which other services receive it.',
        ],
      },
      {
        heading: 'How the pipeline is designed',
        body: ['Every data connector removes names, contact details, addresses, government IDs and dates of birth before a signal is saved. Coordinates are rounded to about 100 metres.'],
      },
    ],
  },
  '/dpdpa': {
    title: 'DPDPA Compliance',
    intro: 'How the project relates to India’s Digital Personal Data Protection Act, 2023.',
    sections: [
      {
        heading: 'Current status',
        body: ['CivicPulse is designed with the Act in mind. It has not been legally reviewed or certified, and we do not claim full compliance.'],
      },
      {
        heading: 'What is built',
        list: [
          'Known personal fields are removed when a signal enters the pipeline.',
          'Analysis works on wards, not individuals.',
          'Automated checks fail the build if a data connector skips the anonymiser.',
        ],
      },
      {
        heading: 'What is still needed before real use',
        list: [
          'A legal review and a named grievance contact.',
          'Self-service access, correction and deletion for account holders.',
          'Private access rules for volunteer and dispatch records.',
        ],
      },
    ],
  },
};

export default function Legal() {
  const { pathname } = useLocation();
  const page = PAGES[pathname.replace(/\/+$/, '')] || PAGES['/privacy'];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <div className="legal">
      <main className="legal__inner">
        <Link to="/" className="legal__brand" aria-label="CivicPulse home">CivicPulse</Link>
        <h1 className="legal__title">{page.title}</h1>
        <p className="legal__intro">{page.intro}</p>

        {page.sections.map(({ heading, body, list }) => (
          <section key={heading} className="legal__section">
            <h2>{heading}</h2>
            {body?.map((text) => <p key={text}>{text}</p>)}
            {list && <ul>{list.map((item) => <li key={item}>{item}</li>)}</ul>}
          </section>
        ))}

        <section className="legal__section">
          <h2>Questions</h2>
          <p>
            Open an issue on <a href={`${REPO_URL}/issues`}>GitHub</a>. Issues are public, so leave out personal details.
          </p>
        </section>

        <nav className="legal__nav" aria-label="Legal pages">
          {Object.entries(PAGES).map(([path, { title }]) => (
            <Link key={path} to={path} aria-current={PAGES[path] === page ? 'page' : undefined}>{title}</Link>
          ))}
        </nav>
      </main>
    </div>
  );
}
