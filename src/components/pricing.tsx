'use client'

import { useState } from 'react'
import { FAIR_USE_NOTE, OFFERS, YEARLY_DISCOUNT_LABEL, type BillingPeriod } from '@/lib/site'
import { CheckIcon, LaptopIcon } from './icons'

const ctaStyle = (highlighted?: boolean): string =>
  highlighted ? 'bg-fg text-bg hover:opacity-90' : 'border border-line-strong hover:bg-surface-2'

export function Pricing() {
  const [period, setPeriod] = useState<BillingPeriod>('monthly')

  return (
    <div>
      <div className="flex justify-center">
        <div role="radiogroup" aria-label="Période de facturation" className="inline-flex rounded-xl border border-line bg-surface-2 p-1 text-sm font-medium">
          {(['monthly', 'yearly'] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={period === value}
              onClick={() => setPeriod(value)}
              className={`flex h-9 items-center gap-2 rounded-lg px-4 transition ${period === value ? 'bg-surface text-fg shadow-sm' : 'text-fg-2 hover:text-fg'}`}
            >
              {value === 'monthly' ? 'Mensuel' : 'Annuel'}
              {value === 'yearly' && <span className="rounded-md bg-accent-soft px-1.5 py-0.5 text-xs font-semibold text-accent">{YEARLY_DISCOUNT_LABEL}</span>}
            </button>
          ))}
        </div>
      </div>

      <p className="mx-auto mt-8 flex max-w-xl items-start justify-center gap-2 text-center text-sm text-fg-2">
        <LaptopIcon size={18} className="mt-px flex-none text-ok" />
        <span>Dans toutes les offres, l’enregistrement et la transcription sont <strong className="text-fg">illimités</strong> : ils se font sur ton ordinateur. Le crédit ne concerne que le travail de l’IA (cours rédigé, fiches, fusions).</span>
      </p>

      <div className="mt-10 grid items-stretch gap-5 lg:grid-cols-3">
        {OFFERS.map((offer) => (
          <div
            key={offer.id}
            className={`relative flex flex-col rounded-2xl border p-6 sm:p-7 ${offer.highlighted ? 'border-fg bg-surface shadow-xl shadow-black/5 ring-1 ring-fg' : 'border-line bg-surface'}`}
          >
            {offer.highlighted && (
              <span className="absolute -top-3 left-6 rounded-full bg-fg px-3 py-1 text-xs font-semibold text-bg">La plus populaire</span>
            )}
            <h3 className="text-lg font-semibold">
              {offer.name}
              {offer.fairUse && <a href="#usage-raisonnable" className="text-accent" aria-label="Voir la mention usage raisonnable">*</a>}
            </h3>
            <p className="mt-1 text-sm text-fg-2">{offer.pitch}</p>
            <p className="mt-6 flex items-baseline gap-1.5">
              <span className="text-4xl font-semibold tracking-tight">{offer.price[period]}</span>
            </p>
            <p className="mt-1 text-sm text-fg-3">{offer.priceNote[period]}</p>
            <ul className="mt-6 flex-1 space-y-3 text-sm">
              {offer.features.map((feature) => (
                <li key={feature} className="flex gap-2.5">
                  <CheckIcon size={18} className="mt-px flex-none text-ok" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            {offer.href ? (
              <a href={offer.href} className={`mt-8 inline-flex h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold transition ${ctaStyle(offer.highlighted)}`}>
                {offer.cta}
              </a>
            ) : (
              // Pas connecté : la route renvoie vers l'inscription en gardant l'offre choisie.
              <form action="/api/stripe/checkout" method="post" className="mt-8">
                <input type="hidden" name="offre" value={`${offer.id}-${period}`} />
                <button type="submit" className={`inline-flex h-11 w-full items-center justify-center rounded-xl px-4 text-sm font-semibold transition ${ctaStyle(offer.highlighted)}`}>
                  {offer.cta}
                </button>
              </form>
            )}
          </div>
        ))}
      </div>

      <p id="usage-raisonnable" className="mx-auto mt-8 max-w-3xl text-center text-xs leading-relaxed text-fg-3">{FAIR_USE_NOTE}</p>
      <p className="mt-2 text-center text-xs text-fg-3">Prix TTC. Sans engagement : tu peux résilier quand tu veux.</p>
    </div>
  )
}
