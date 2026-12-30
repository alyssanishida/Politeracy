import { useState } from 'react'
import { Page } from '../components/Shell'
import { Sticker } from '../components/Sticker'
import { Button, Card, Notice, PageTitle, Slider, SpectrumBar, Tag, Toggle } from '../components/ui'

const SWATCHES = [
  ['Light', 'bg-ink text-void', 'Text and all candidate markers'],
  ['Panel', 'bg-panel', 'Cards and ballot sheets'],
  ['Raised', 'bg-raised', 'Quiet fills'],
  ['Blue', 'bg-blue text-void', 'Things you can use: buttons, links, scales'],
  ['Red', 'bg-red text-void', 'Deadlines and alerts'],
]

export function Design() {
  const [value, setValue] = useState<number | null>(null)
  const [on, setOn] = useState(true)
  return (
    <Page>
      <PageTitle intro="The parts every screen is built from. Red and blue are for the interface only. They never stand for a party, a candidate, or a side.">Design system</PageTitle>
      <section className="grid border border-line rounded-box overflow-hidden sm:grid-cols-2 lg:grid-cols-5" aria-label="Colors">
        {SWATCHES.map(([name, cls, use]) => (
          <div key={name} className={`flex min-h-44 flex-col justify-between border-line p-4 ${cls}`}>
            <h2 className="text-2xl">{name}</h2><p className="text-base">{use}</p>
          </div>
        ))}
      </section>
      <section className="grid gap-8 lg:grid-cols-2">
        <Card className="space-y-5 p-6">
          <h2 className="text-3xl">Buttons and labels</h2>
          <div className="flex flex-wrap gap-4"><Button>Main action</Button><Button tone="white">Second action</Button><Button tone="red">Delete</Button><Button disabled>Not ready</Button></div>
          <div className="flex flex-wrap gap-2"><Tag>Label</Tag><Tag tone="ink">On your ballot</Tag><Tag tone="red">Deadline</Tag></div>
          <Toggle checked={on} onChange={setOn}>Toggle</Toggle>
        </Card>
        <Card className="space-y-6 p-6">
          <h2 className="text-3xl">Slider and scale</h2>
          <Slider label="Sample slider" value={value} onChange={setValue} low="disagree" high="agree" />
          <SpectrumBar marks={[{ label: 'Candidate', value: 7 }, { label: 'You', value: 3, you: true }]} />
          <p className="font-mono text-sm">Filled = candidate. Outlined = you.</p>
        </Card>
      </section>
      <section>
        <h2 className="text-3xl">Stickers</h2>
        <p className="mt-2 max-w-2xl text-lg">Decoration only. The foil and the glowing shapes always hold red and blue together, so neither one stands alone. Pages about candidates use the silver one.</p>
        <div className="mt-5 flex flex-wrap gap-6">
          <Sticker className="h-32 w-32" symbol="voted" text="EVERY VOTE COUNTS" /><Sticker className="h-32 w-32" symbol="check" text="READY TO VOTE" /><Sticker className="h-32 w-32" symbol="box" text="MAKE A PLAN" /><Sticker className="h-32 w-32" plain symbol="people" text="MEET EVERY CANDIDATE" />
        </div>
      </section>
      <Notice title="Notices look like this">Plain words, strong contrast, and one thin border.</Notice>
    </Page>
  )
}
