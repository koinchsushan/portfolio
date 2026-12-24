'use client'

import dynamic from 'next/dynamic'
import type { CSSProperties } from 'react'
import { identity } from '@/content'
import { ExternalLink } from '@/components/primitives/ExternalLink'

// The form and its validation are heavy for something at the foot of the page,
// so they load separately. The placeholder holds the form's height.
const ContactForm = dynamic(() => import('@/components/contact/ContactForm').then((m) => m.ContactForm), {
  ssr: false,
  loading: () => <div aria-hidden className="min-h-[29rem]" />,
})

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="border-t border-grid">
      <div className="room-inner mx-auto max-w-[1400px] px-6 pb-24 pt-20 sm:pt-28">
        <h2 id="contact-heading" className="font-display text-40 sm:text-64">
          Contact
        </h2>
        <a
          href={`mailto:${identity.email}`}
          className="email-link press mt-6"
          style={{ '--letters': identity.email.length } as CSSProperties}
        >
          {identity.email}
        </a>

        <div className="mt-14 grid grid-cols-1 gap-x-14 gap-y-12 lg:grid-cols-12">
          <div className="on-paper rounded-[2rem] p-6 sm:p-10 lg:col-span-7">
            <noscript>
              <p>The form needs JavaScript. Email me at {identity.email} instead.</p>
            </noscript>
            <ContactForm />
          </div>
          <div className="flex flex-col gap-8 text-18 lg:col-span-5">
            <p className="max-w-[34ch] leading-relaxed">
              {identity.availability}. I read every message myself.
            </p>
            <ul className="flex flex-col gap-3">
              <li>
                <ExternalLink href={`https://${identity.linkedin}`}>LinkedIn</ExternalLink>
              </li>
              <li>
                <ExternalLink href={`https://${identity.github}`}>GitHub</ExternalLink>
              </li>
              <li>
                <ExternalLink href="/resume">CV (PDF)</ExternalLink>
              </li>
            </ul>
            <p className="max-w-[40ch] text-16 leading-relaxed text-label">
              Nothing you send is stored beyond what it takes to deliver the email.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
