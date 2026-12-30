import type { GroupFact } from '../types.ts'
import { SRC } from './sources.ts'

const bands: [string, string, string][] = [
  ['Under $20,000', '76%', '84%'], ['$20,000 to $34,999', '50%', '48%'], ['$35,000 to $49,999', '19%', '29%'],
  ['$50,000 to $74,999', '5%', '12%'], ['$75,000 to $99,999', '1%', '5%'], ['$100,000 or more', 'fewer than 1%', '1%'],
]
export const GROUP_FACTS: GroupFact[] = [
  ...bands.map(([value, rent, own]) => ({ group: 'income' as const, value, title: 'Housing costs', relates_to: 'rent control, property taxes, and small apartment buildings', text: `Among Chicago renters in this income range, ${rent} spend more than half of their income on housing. Among owners, it is ${own}.`, source_url: SRC.housing.url })),
  { group: 'gender', value: 'Woman', title: 'Pay', relates_to: 'taxes and housing costs', text: 'Women who work in Chicago have median pay of $50,781 a year. For men, it is $60,957. Median means half earn more and half earn less.', source_url: SRC.earnings.url },
  { group: 'gender', value: 'Man', title: 'Pay', relates_to: 'taxes and housing costs', text: 'Men who work in Chicago have median pay of $60,957 a year. For women, it is $50,781. Median means half earn more and half earn less.', source_url: SRC.earnings.url },
  { group: 'gender', value: 'Woman', title: 'Turnout', relates_to: 'whose voice is heard', text: 'In 2024, 66.9% of adult women who are U.S. citizens voted, compared with 63.7% of men.', source_url: SRC.turnout.url },
  { group: 'gender', value: 'Man', title: 'Turnout', relates_to: 'whose voice is heard', text: 'In 2024, 63.7% of adult men who are U.S. citizens voted, compared with 66.9% of women.', source_url: SRC.turnout.url },
  ...([['White', '54%', '70.5%'], ['Black or African American', '35%', '59.6%'], ['Hispanic or Latino', '43%', '50.6%']] as const).flatMap(([value, own, voted]) => [
    { group: 'race' as const, value, title: 'Owning a home', relates_to: 'property taxes and rent control', text: `In Chicago, ${own} of households in this group owned their home in 2017. That is older data. Owners pay property tax directly.`, source_url: SRC.owners.url },
    { group: 'race' as const, value, title: 'Turnout', relates_to: 'whose voice is heard', text: `Across the U.S., ${voted} of adult citizens in this group voted in 2024. For all adult citizens, it was 65.3%.`, source_url: SRC.turnoutRace.url },
  ]),
]

/** The ones that are about the whole country, for people outside Chicago. */
export const NATIONAL_FACTS = GROUP_FACTS.filter((f) => f.title === 'Turnout')
