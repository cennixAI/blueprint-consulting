import React, { useState } from 'react'
import { descriptions } from './data'
export function Arrow({ side = 'next', size = 21 }) {
  return (
    <svg
      className={'arrow ' + side}
      width={size}
      height={size}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.55"
      aria-hidden="true"
    >
      <path d="M2 12h19m-8-8 8 8-8 8" />
    </svg>
  )
}
export function Brand() {
  return (
    <a className="brand" href="/" aria-label="Blueprint Consulting home">
      <svg width="33" height="28" viewBox="4 7 32 26" aria-hidden="true" fill="currentColor">
        <path d="m5 32 9-24h5l-9 24zm7 0 9-24h6a5.5 5.5 0 0 1 1 10.9A6.7 6.7 0 0 1 27 32H19l4-11h-2l-4 11z" />
      </svg>
      <span>
        Blueprint<span> Consulting</span>
      </span>
    </a>
  )
}
export function Patient({ interactive = false }) {
  const [step, change] = useState(0)
  const labels = ['My membership', 'Plan a visit', 'Visit checklist']
  const details = ['Coverage details', 'Your visit type', 'Intake form to review']
  return (
    <div className={interactive ? 'demo interactive' : 'demo'} data-ui="">
      <div className="device">
        <div className="notch" />
        <div className="device-top">
          <svg className="mini-symbol" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M9 1h6v8h8v6h-8v8H9v-8H1V9h8z" />
          </svg>
          Patient portal
        </div>
        <div className="device-title">{labels[step]}</div>
        <div className="device-card">
          <div>Member visit</div>
          <span>{['Included in your plan', 'Follow-up visit', 'Prepare for check-in'][step]}</span>
        </div>
        <div className="demo-row">{details[step]}</div>
        {interactive ? (
          <button onClick={() => change((step + 1) % 3)}>
            {['Plan a visit', 'View checklist', 'Back to plan'][step]}
          </button>
        ) : (
          <span className="demo-action">Plan a visit</span>
        )}
      </div>
    </div>
  )
}
export function Pic({ id, interactive, alt, ...props }) {
  return id === 'patient' ? (
    <Patient interactive={interactive} />
  ) : (
    <img src={'/images/' + id + '.webp'} alt={alt ?? descriptions[id]} draggable="false" {...props} />
  )
}
export function Invite({ label = 'Start a conversation', href = '/contact' }) {
  return (
    <a className="invite" href={href}>
      {label}
      <span className="round">
        <Arrow side="up" size={22} />
      </span>
    </a>
  )
}
