import React, { useState } from 'react';
import markImg from './assets/careshift-mark.png';
import bearImg from './assets/bear.png';
import { KAMALA_WEEK, KAMALA_NOTES, KAMALA_RECAP, RecapItem } from './data';

export interface Visit { when: string; place: string }

export function FamilyPortal({ visits, setVisits, toast, recapApproved, onFlag }: {
  visits: Visit[]; setVisits: (f: (v: Visit[]) => Visit[]) => void; toast: (m: string) => void;
  /** V.2: the AI-drafted recap only shows after a nurse approves it */
  recapApproved: boolean;
  /** V.2: family says a recap line looks wrong; goes to the care team */
  onFlag: (line: string, note: string) => void;
}) {
  const [tab, setTab] = useState<'week' | 'visits' | 'notes'>('week');
  const [log, setLog] = useState(false);
  const [booking, setBooking] = useState(false);
  const [notes, setNotes] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const next = visits[visits.length - 1];

  return (
    <div id="fam">
      <div className="fh"><div className="brand"><img src={markImg} alt="" style={{ width: 26 }} /> CareShift <span className="pill">Family</span></div><div>Hi, Anjali</div></div>

      {tab === 'week' && (
        <div className="fwrap">
          <div className="fcard"><div className="k">Mom's week</div><h2>Kamala Rao</h2>
            <div className="wk"><button onClick={() => toast("Earlier weeks aren't in this demo")}>‹</button>Mon Nov 2 – Sun Nov 8<button style={{ color: '#bbb' }}>›</button></div></div>
          {/* V.2: the recap is drafted by AI from nurse-reviewed notes, checked by the charge nurse, and every line cites its notes. */}
          {!recapApproved ? (
            <div className="sent" style={{ margin: '16px 0' }}><div className="k">This week's recap</div>
              Mom's recap for Nov 2–8 is being checked by her care team. You'll see it here as soon as a nurse approves it.
              <div className="sm" style={{ marginTop: 6 }}>The day-by-day log below is already available.</div></div>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', margin: '16px 0 6px' }}><img className="keep-color" src={bearImg} alt="" style={{ width: 52, imageRendering: 'pixelated' }} /><div className="sent" style={{ margin: 0, flex: 1 }}><div className="k">The week in a sentence</div>{KAMALA_RECAP.sentence}</div></div>
              <div className="prov">✓ Written with AI from {Object.keys(KAMALA_NOTES).length} staff notes, each reviewed by a nurse. Checked by Grace L., charge nurse, before it was sent. Tap any line to see the notes behind it.</div>
              <h3>Mood this week</h3>
              <div className="dots">{KAMALA_WEEK.map((d) => <div key={d.day}><div className={`dot d-${d.mood}`} />{d.day}</div>)}</div>
              <div className="leg"><span>● Bright</span><span style={{ color: '#8a9555' }}>● Okay</span><span>○ Low</span></div>
              <h3>☆ What went well</h3>
              {KAMALA_RECAP.went_well.map((it) => <Cited key={it.title} cls="good" item={it} onFlag={onFlag} toast={toast} />)}
              <h3>♡ Where she needed more support</h3>
              {KAMALA_RECAP.support.map((it) => <Cited key={it.title} cls="sup" item={it} onFlag={onFlag} toast={toast} />)}
            </>
          )}
          <button className="lnk" onClick={() => setLog(!log)}>See the day-by-day log</button>
          {log && (
            <div className="log">
              <div style={{ fontWeight: 700 }}><span /><span>Sleep · Meals (B/L/D eaten) · Fluids · Activities</span></div>
              {KAMALA_WEEK.map((d) => <div key={d.day}><b>{d.day}</b><span>{d.sleep} · {d.meals} · {d.fluids} · {d.activities}</span></div>)}
            </div>
          )}
          <div className="urg">📞 <span>Anything urgent, like a fall or a change in health, we call you right away. It never waits for the recap.</span></div>
          <div className="visit"><div className="k">Your next visit</div><div className="v">{next.when} · {next.place}</div><button onClick={() => setBooking(true)}>Book a visit →</button></div>
        </div>
      )}

      {tab === 'visits' && (
        <div className="fwrap"><h3>Visits</h3>
          {visits.map((v, i) => <div key={i} className="good"><b>{v.when}</b>{v.place}</div>)}
          <div className="visit"><button onClick={() => setBooking(true)}>Book a visit →</button></div>
        </div>
      )}

      {tab === 'notes' && (
        <div className="fwrap"><h3>Notes</h3>
          <p className="sm">Send a short note to Mom's care team. They'll read it at the next shift change.</p>
          <textarea rows={3} value={draft} placeholder="e.g. She loves Lata Mangeshkar songs" onChange={(e) => setDraft(e.target.value)} />
          <div className="foot"><button className="btn pri" onClick={() => { if (!draft.trim()) return; setNotes([...notes, draft.trim()]); setDraft(''); toast('Note sent'); }}>Send note</button></div>
          {notes.map((n, i) => <div key={i} className="good">{n}<div className="sm">Sent · care team will see it at shift change</div></div>)}
        </div>
      )}

      <div className="fnav">
        {([['week', '⌂', 'This week'], ['visits', '▦', 'Visits'], ['notes', '▢', 'Notes']] as const).map(([k, i, l]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{i}<br />{l}</button>
        ))}
      </div>

      {booking && <BookSheet onCancel={() => setBooking(false)} onBook={(v) => { setVisits((vs) => [...vs, v]); setBooking(false); toast('Visit booked — the care team can see it'); }} />}
    </div>
  );
}

/** One recap line plus the nurse-reviewed notes it came from (D8: grounded citations). */
function Cited({ item, cls, onFlag, toast }: { item: RecapItem; cls: string; onFlag: (line: string, note: string) => void; toast: (m: string) => void }) {
  const [open, setOpen] = useState(false);
  const [flagging, setFlagging] = useState(false);
  const [why, setWhy] = useState('');
  return (
    <div className={cls}>
      <b>{item.title}</b>
      {item.detail}
      {item.action && <><b style={{ display: 'inline', fontSize: 14 }}>What we're doing:</b> {item.action}</>}
      <div className="cite-row">
        <button className="cite" onClick={() => setOpen(!open)} aria-expanded={open}>📄 Based on {item.sources.length} staff note{item.sources.length > 1 ? 's' : ''} {open ? '▴' : '▾'}</button>
        <button className="cite" onClick={() => setFlagging(!flagging)}>Something not right?</button>
      </div>
      {open && (
        <div className="cites">
          {item.sources.map((id) => {
            const n = KAMALA_NOTES[id];
            return <div key={id} className="cite-note"><span className="sm">{n.date} · {n.time} · {n.by}, {n.role}</span><br />"{n.text}"<br /><span className="sm">✓ Reviewed by {n.reviewed_by}</span></div>;
          })}
        </div>
      )}
      {flagging && (
        <div className="cites">
          <textarea rows={2} value={why} placeholder="e.g. She told me she didn't go to music on Saturday" onChange={(e) => setWhy(e.target.value)} />
          <div className="foot"><button className="btn pri" onClick={() => { onFlag(item.title, why.trim() || 'No details'); setFlagging(false); setWhy(''); toast('Sent to the care team. A nurse will check the notes and get back to you.'); }}>Send to care team</button></div>
        </div>
      )}
    </div>
  );
}

function BookSheet({ onCancel, onBook }: { onCancel: () => void; onBook: (v: Visit) => void }) {
  const [day, setDay] = useState('Thu Nov 12');
  const [time, setTime] = useState<string | null>(null);
  const [place, setPlace] = useState<string | null>(null);
  const [err, setErr] = useState('');
  return (
    <div className="scrim" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="sheet">
        <h3>Book a visit with Mom</h3><p className="sm">Visits are 1 hour. Staff will have Mom ready.</p>
        <p style={{ margin: '12px 0 4px', fontWeight: 600 }}>Day</p>
        <select value={day} onChange={(e) => setDay(e.target.value)}>{['Thu Nov 12', 'Fri Nov 13', 'Sat Nov 14', 'Sun Nov 15'].map((d) => <option key={d}>{d}</option>)}</select>
        <p style={{ margin: '12px 0 4px', fontWeight: 600 }}>Time</p>
        <div className="chips">{['10:00 am', '11:00 am', '2:00 pm', '3:00 pm', '4:00 pm'].map((t) => <button key={t} className={`chip ${time === t ? 'on' : ''}`} onClick={() => setTime(t)}>{t}</button>)}</div>
        <p style={{ margin: '4px 0 4px', fontWeight: 600 }}>Where</p>
        <div className="chips">{['Her room', 'Garden room', 'Family lounge'].map((t) => <button key={t} className={`chip ${place === t ? 'on' : ''}`} onClick={() => setPlace(t)}>{t}</button>)}</div>
        <p className="sm" style={{ color: 'var(--red)' }}>{err}</p>
        <div className="foot"><button className="btn ghost" onClick={onCancel}>Cancel</button>
          <button className="btn pri" onClick={() => (!time || !place ? setErr('Pick a time and a place.') : onBook({ when: `${day}, ${time}`, place }))}>Confirm visit</button></div>
      </div>
    </div>
  );
}
